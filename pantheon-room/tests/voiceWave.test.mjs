import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const file = new URL('../components/ai/features/ai/services/kokoroService.ts', import.meta.url);
async function loadService() {
  if (process.features.typescript) return import(file.href);
  const { default: ts } = await import('typescript');
  const { outputText } = ts.transpileModule(readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2020 },
  });
  return import('data:text/javascript,' + encodeURIComponent(outputText));
}
const { speak } = await loadService();

function setup(t, webAudio = true) {
  const events = [];
  const node = { connect: target => events.push(target), disconnect: () => events.push('disconnect') };
  let audio;
  const restore = { fetch, Audio: globalThis.Audio, AudioContext: globalThis.AudioContext };
  t.after(() => Object.assign(globalThis, restore));
  globalThis.fetch = async () => ({ ok: true, blob: async () => new Blob(['audio']) });
  globalThis.Audio = class {
    play() { audio = this; return Promise.resolve(); }
    pause() { events.push('pause'); }
  };
  globalThis.AudioContext = webAudio ? class {
    state = 'running';
    destination = 'speakers';
    createAnalyser() { return node; }
    createMediaElementSource(element) { events.push(element); return node; }
    async close() { events.push('close'); }
  } : undefined;
  const controller = new AbortController();
  const playing = [];
  const done = speak('Hello', controller.signal, analyser => playing.push(analyser));
  return { done, controller, playing, events, node, audio: () => audio };
}

test('voice waveform uses the playing element and releases its audio graph', async t => {
  const { done, playing, events, node, audio } = setup(t);
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(playing, []);
  assert.deepEqual(events, [audio(), node, 'speakers']);
  audio().onplaying();
  assert.deepEqual(playing, [node]);
  audio().onended();
  await done;
  assert.deepEqual(events.slice(-3), ['disconnect', 'disconnect', 'close']);
  assert.equal(audio().onplaying, null);
});

test('native playback still works without Web Audio and abort settles playback', async t => {
  const { done, playing, controller, events, audio } = setup(t, false);
  await new Promise(resolve => setImmediate(resolve));
  audio().onplaying();
  assert.deepEqual(playing, [null]);
  controller.abort();
  await assert.rejects(done, { name: 'AbortError' });
  assert.ok(events.includes('pause'));
  assert.equal(audio().onended, null);
});
