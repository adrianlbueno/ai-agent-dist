import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createRequire } from "node:module";
import ts from "typescript";
const load = createRequire(import.meta.url);

// Run the project's TypeScript directly without introducing another test dependency.
load.extensions[".ts"] = (module, filename) => {
  const source = fs.readFileSync(filename, "utf8");
  module._compile(ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText, filename);
};
const { AudioController } = load("../features/audio/audioController.ts");
const { useAudioStore } = load("../stores/audioStore.ts");

class FakeAudio extends EventTarget {
  constructor() { super(); this.src = ""; this.paused = true; this.currentTime = 0; this.volume = 1; this.muted = false; }
  play() { this.paused = false; return Promise.resolve(); }
  pause() { this.paused = true; }
  load() {}
  removeAttribute(name) { if (name === "src") this.src = ""; }
}
global.Audio = FakeAudio;

test("switching DJ to radio uses separate players and does not stop ambient", async () => {
  const controller = new AudioController();
  let ambientStopped = false;
  controller.registerAmbient({ play() {}, stop() { ambientStopped = true; }, setVolume() {} });
  await controller.playDj();
  assert.equal(useAudioStore.getState().source.kind, "dj");
  const player = controller.audio;
  await controller.playRadio("https://example.com/stream", "Station");
  assert.notEqual(controller.audio, player);
  assert.equal(controller.audio.src, "https://example.com/stream");
  assert.equal(controller.audio.loop, false);
  assert.equal(useAudioStore.getState().status, "playing");
  assert.equal(ambientStopped, false);
  controller.stopDj();
  assert.equal(useAudioStore.getState().status, "playing");
  controller.dispose();
  assert.equal(ambientStopped, true);
});

test("volume, mute, pause and rejected playback are reflected in state", async () => {
  const controller = new AudioController();
  controller.setVolume(0.35);
  controller.setMuted(true);
  await controller.playDj();
  assert.equal(controller.audio.volume, 0.35);
  assert.equal(controller.audio.muted, true);
  controller.pause();
  assert.equal(useAudioStore.getState().status, "paused");
  await controller.playRadio("https://example.com/radio", "Radio");
  controller.audio.play = () => Promise.reject(Object.assign(new Error("blocked"), { name: "NotAllowedError" }));
  await controller.playRadio("https://example.com/radio", "Radio");
  assert.equal(useAudioStore.getState().status, "blocked");
  controller.setMuted(false);
  controller.dispose();
});

test("a pending play cannot restore playing state after pause", async () => {
  const controller = new AudioController();
  const pending = new FakeAudio();
  let resolve;
  pending.play = () => new Promise((done) => { resolve = done; });
  controller.audio = pending;
  const playing = controller.playRadio("https://example.com/radio", "Radio");
  controller.pause();
  resolve();
  await playing;
  assert.equal(useAudioStore.getState().status, "paused");
  controller.dispose();
});

test("later playback actions and disposal invalidate pending radio intents", async () => {
  const controller = new AudioController();
  for (const action of [() => controller.playDj(), () => controller.pause(), () => controller.stopDj(), () => controller.dispose()]) {
    const intent = controller.beginIntent();
    await action();
    assert.equal(controller.isCurrentIntent(intent), false);
  }
  controller.dispose();
});

test("speaker intents share ordering and unmount only cancels its own intent", () => {
  const controller = new AudioController();
  const firstSpeaker = controller.beginIntent();
  const secondSpeaker = controller.beginIntent();
  controller.cancelIntent(firstSpeaker);
  assert.equal(controller.isCurrentIntent(firstSpeaker), false);
  assert.equal(controller.isCurrentIntent(secondSpeaker), true);
  controller.cancelIntent(secondSpeaker);
  assert.equal(controller.isCurrentIntent(secondSpeaker), false);
  controller.dispose();
});

test("pending station selection is shared, cancellable, and cannot start late playback", async () => {
  const controller = new AudioController();
  const originalFetch = global.fetch;
  let resolveFetch;
  let signal;
  global.fetch = (_url, options) => {
    signal = options.signal;
    return new Promise((resolve) => { resolveFetch = resolve; });
  };
  try {
    await controller.playDj();
    const selection = controller.selectRadio(0);
    assert.equal(useAudioStore.getState().radioLoading, true);
    controller.cancelRadioSelection(); // A second speaker uses the same controller.
    assert.equal(signal.aborted, true);
    assert.equal(useAudioStore.getState().radioLoading, false);
    assert.equal(useAudioStore.getState().status, "playing");
    resolveFetch({ ok: true, json: async () => [{ name: "Late", url_resolved: "https://example.com/late" }] });
    await selection;
    assert.notEqual(useAudioStore.getState().source?.label, "Late");
    assert.equal(useAudioStore.getState().radioError, null);
  } finally { global.fetch = originalFetch; controller.dispose(); }
});

test("radio navigation follows the shared active source and later playback clears errors", async () => {
  const controller = new AudioController();
  const originalFetch = global.fetch;
  global.fetch = async () => ({ ok: true, json: async () => [
    { name: "One", url_resolved: "https://example.com/one" },
    { name: "Two", url_resolved: "https://example.com/two" },
    { name: "Three", url_resolved: "https://example.com/three" },
  ] });
  try {
    await controller.selectRadio(0);
    await controller.selectRadio(1);
    assert.equal(useAudioStore.getState().source.label, "Two");
    await controller.selectRadio(-1);
    assert.equal(useAudioStore.getState().source.label, "One");
    useAudioStore.setState({ radioError: "Radio unavailable. Try again." });
    await controller.playDj();
    assert.equal(useAudioStore.getState().radioError, null);
    assert.equal(useAudioStore.getState().source.kind, "dj");
  } finally { global.fetch = originalFetch; controller.dispose(); }
});

test("a superseded station request cannot clear the newer request or report an error", async () => {
  const controller = new AudioController();
  const originalFetch = global.fetch;
  const requests = [];
  global.fetch = (_url, { signal }) => new Promise((resolve, reject) => {
    requests.push({ signal, resolve, reject });
  });
  try {
    const first = controller.selectRadio(0);
    const second = controller.selectRadio(1);
    assert.equal(requests[0].signal.aborted, true);
    requests[0].reject(new Error("aborted"));
    await first;
    assert.equal(useAudioStore.getState().radioLoading, true);
    assert.equal(useAudioStore.getState().radioError, null);
    requests[1].resolve({ ok: true, json: async () => [{ name: "New", url_resolved: "https://example.com/new" }] });
    await second;
    assert.equal(useAudioStore.getState().source.label, "New");
    assert.equal(useAudioStore.getState().radioLoading, false);
  } finally { global.fetch = originalFetch; controller.dispose(); }
});

test("DJ graph is stable with one gain and radio stays outside Web Audio", async () => {
  const THREE = load("three");
  const connections = [];
  const context = {
    state: "running", destination: {},
    createMediaElementSource(element) { connections.push(["source", element]); return { connect(node) { connections.push(["source-connect", node]); }, disconnect() {} }; },
    createGain() { return { context, gain: { value: 1 }, connect(node) { connections.push(["gain-connect", node]); }, disconnect() {} }; },
  };
  THREE.AudioContext.setContext(context);
  const controller = new AudioController();
  const outputs = [];
  const unsubscribe = controller.subscribeOutput((node) => outputs.push(node));
  try {
    controller.setVolume(0.4);
    await controller.playDj();
    const dj = controller.audio;
    const output = controller.getOutput();
    assert.ok(output);
    assert.equal(output.gain.value, 0.4);
    assert.equal(dj.volume, 1);
    await controller.playRadio("https://example.com/radio", "Radio");
    assert.notEqual(controller.audio, dj);
    assert.equal(controller.getOutput(), null);
    await controller.playDj();
    assert.equal(controller.audio, dj);
    assert.equal(controller.getOutput(), output);
    assert.equal(connections.filter(([kind]) => kind === "source").length, 1);
    assert.equal(connections.filter(([kind]) => kind === "gain-connect").length, 1);
    controller.pause();
    assert.deepEqual(outputs, [null, output, null, output, null]);
  } finally { unsubscribe(); controller.dispose(); }
});

test("failed graph setup falls back to a fresh native player", async () => {
  const THREE = load("three");
  let bound;
  THREE.AudioContext.setContext({ state: "running", createMediaElementSource(audio) { bound = audio; throw new Error("unsupported"); } });
  const controller = new AudioController();
  try {
    await controller.playDj();
    assert.notEqual(controller.audio, bound);
    assert.equal(controller.getOutput(), null);
    assert.equal(useAudioStore.getState().status, "playing");
  } finally { controller.dispose(); }
});

test("a player that cannot pause is discarded before switching sources", async () => {
  const controller = new AudioController();
  try {
    await controller.playDj();
    const broken = controller.audio;
    broken.pause = () => { throw new Error("broken"); };
    await controller.playRadio("https://example.com/radio", "Radio");
    assert.notEqual(controller.audio, broken);
    assert.equal(broken.src, "");
    assert.equal(useAudioStore.getState().status, "playing");
  } finally { controller.dispose(); }
});

test("a rejected context resume requests a gesture and retries natively", async () => {
  const THREE = load("three");
  const context = {
    state: "suspended", destination: {}, resume: () => Promise.reject(new Error("unavailable")),
    createMediaElementSource() { return { connect() {}, disconnect() {} }; },
    createGain() { return { context, gain: { value: 1 }, connect() {}, disconnect() {} }; },
  };
  THREE.AudioContext.setContext(context);
  const controller = new AudioController();
  try {
    await controller.playDj();
    assert.equal(controller.getOutput(), null);
    assert.equal(useAudioStore.getState().status, "blocked");
    assert.match(useAudioStore.getState().error, /Press play/);
    await controller.playDj();
    assert.equal(controller.audio.volume, useAudioStore.getState().volume);
    assert.equal(useAudioStore.getState().status, "playing");
  } finally { controller.dispose(); }
});

test("a stalled context resume times out and retries from a new gesture", async () => {
  const THREE = load("three");
  const context = {
    state: "suspended", destination: {}, resume: () => new Promise(() => {}),
    createMediaElementSource() { return { connect() {}, disconnect() {} }; },
    createGain() { return { context, gain: { value: 1 }, connect() {}, disconnect() {} }; },
  };
  THREE.AudioContext.setContext(context);
  const controller = new AudioController();
  try {
    await controller.playDj();
    assert.equal(useAudioStore.getState().status, "blocked");
    assert.equal(controller.getOutput(), null);
    await controller.playDj();
    assert.equal(useAudioStore.getState().status, "playing");
  } finally { controller.dispose(); }
});

test("switching sources cancels a pending resume without late playback", async () => {
  const THREE = load("three");
  let resolveResume;
  const context = {
    state: "suspended", destination: {}, resume: () => new Promise((resolve) => { resolveResume = resolve; }),
    createMediaElementSource() { return { connect() {}, disconnect() {} }; },
    createGain() { return { context, gain: { value: 1 }, connect() {}, disconnect() {} }; },
  };
  THREE.AudioContext.setContext(context);
  const controller = new AudioController();
  try {
    const pending = controller.playDj();
    const dj = controller.audio;
    await controller.playRadio("https://example.com/radio", "Radio");
    await pending;
    assert.equal(dj.paused, true);
    resolveResume();
    await Promise.resolve();
    assert.equal(useAudioStore.getState().source.kind, "radio");
    assert.equal(useAudioStore.getState().status, "playing");
    assert.equal(controller.getOutput(), null);
  } finally { controller.dispose(); }
});

test("autoplay rejection after fetching radio retains the station for a gesture retry", async () => {
  const controller = new AudioController();
  const originalFetch = global.fetch;
  const originalPlay = FakeAudio.prototype.play;
  let calls = 0;
  global.fetch = async () => ({ ok: true, json: async () => [{ name: "Station", url_resolved: "https://example.com/radio" }] });
  FakeAudio.prototype.play = function () {
    if (++calls === 1) return Promise.reject(Object.assign(new Error("blocked"), { name: "NotAllowedError" }));
    return originalPlay.call(this);
  };
  try {
    await controller.selectRadio(0);
    assert.equal(useAudioStore.getState().status, "blocked");
    assert.equal(useAudioStore.getState().source.label, "Station");
    await controller.play(useAudioStore.getState().source);
    assert.equal(useAudioStore.getState().status, "playing");
    assert.equal(calls, 2);
  } finally { global.fetch = originalFetch; FakeAudio.prototype.play = originalPlay; controller.dispose(); }
});

test("slow DJ media does not trigger native fallback after context resumes", async () => {
  const THREE = load("three");
  const context = {
    state: "suspended", destination: {}, resume: () => Promise.resolve(),
    createMediaElementSource() { return { connect() {}, disconnect() {} }; },
    createGain() { return { context, gain: { value: 1 }, connect() {}, disconnect() {} }; },
  };
  THREE.AudioContext.setContext(context);
  const originalPlay = FakeAudio.prototype.play;
  let finishPlay;
  FakeAudio.prototype.play = function () { this.paused = false; return new Promise((resolve) => { finishPlay = resolve; }); };
  const controller = new AudioController();
  try {
    const pending = controller.playDj();
    const player = controller.audio;
    await new Promise((resolve) => setTimeout(resolve, 2100));
    assert.equal(useAudioStore.getState().status, "loading");
    assert.equal(controller.audio, player);
    finishPlay();
    await pending;
    assert.equal(useAudioStore.getState().status, "playing");
    assert.ok(controller.getOutput());
  } finally { FakeAudio.prototype.play = originalPlay; controller.dispose(); }
});

test("pausing during slow media cancels the wait and ignores late rejection", async () => {
  const THREE = load("three");
  const context = {
    state: "suspended", destination: {}, resume: () => Promise.resolve(),
    createMediaElementSource() { return { connect() {}, disconnect() {} }; },
    createGain() { return { context, gain: { value: 1 }, connect() {}, disconnect() {} }; },
  };
  THREE.AudioContext.setContext(context);
  const originalPlay = FakeAudio.prototype.play;
  let rejectPlay;
  FakeAudio.prototype.play = function () { this.paused = false; return new Promise((_, reject) => { rejectPlay = reject; }); };
  const controller = new AudioController();
  try {
    const pending = controller.playDj();
    await Promise.resolve();
    controller.pause();
    await pending;
    rejectPlay(new Error("late rejection"));
    await new Promise((resolve) => setImmediate(resolve));
    assert.equal(useAudioStore.getState().status, "paused");
    assert.equal(controller.getOutput(), null);
    assert.equal(controller.nativeDj, false);
  } finally { FakeAudio.prototype.play = originalPlay; controller.dispose(); }
});
