import test from 'node:test';
import assert from 'node:assert/strict';
import { attachLights, readLevels } from '../components/scene/effects/reactive.mjs';

test('failed analyser creation preserves baseline and audible connections', () => {
  const lights = [1, 2, 3].map(intensity => ({ intensity }));
  const failure = new Error('analyser unavailable');
  const output = {
    context: { createAnalyser() { throw failure; } },
    disconnect() { assert.fail('nothing was connected'); },
  };
  assert.throws(() => attachLights(output, lights), error => error === failure);
  assert.deepEqual(lights.map(light => light.intensity), [1, 2, 3]);
});

test('failed connection removes only the analyser and preserves baseline', () => {
  const lights = [1, 2, 3].map(intensity => ({ intensity }));
  const meter = { frequencyBinCount: 2048 };
  const audible = {};
  const connections = new Set([audible]);
  const failure = new Error('connection failed');
  const output = {
    context: { sampleRate: 48000, createAnalyser: () => meter },
    connect(node) { connections.add(node); throw failure; },
    disconnect(node) { assert.equal(node, meter); connections.delete(node); },
  };
  assert.throws(() => attachLights(output, lights), error => error === failure);
  assert.deepEqual([...connections], [audible]);
  assert.deepEqual(lights.map(light => light.intensity), [1, 2, 3]);
});

for (const sampleRate of [44100, 48000]) {
  for (const [index, hz] of [100, 900, 6000].entries()) {
    test(`reactive lights ${sampleRate} / ${hz} Hz`, () => {
      let disconnects = 0;
      const meter = { frequencyBinCount: 2048, getByteFrequencyData(data) {
        data.fill(0);
        data[Math.round(hz * 4096 / sampleRate)] = 255;
      } };
      const context = { state: 'running', sampleRate, createAnalyser: () => meter };
      const output = { context, connect(node) { assert.equal(node, meter); }, disconnect(node) { assert.equal(node, meter); disconnects++; } };
      const lights = [1, 2, 3].map(intensity => ({ intensity }));
      const fx = attachLights(output, lights);
      fx.update(0.1);
      lights.forEach((light, i) => assert.equal(light.intensity > i + 1, i === index));
      fx.update(0.1, false);
      assert.deepEqual(lights.map(light => light.intensity), [1, 2, 3]);
      fx.update(0.1);
      context.state = 'suspended';
      fx.update(0.1);
      assert.deepEqual(lights.map(light => light.intensity), [1, 2, 3]);
      context.state = 'running';
      fx.update(0.1);
      fx.dispose();
      fx.dispose();
      assert.equal(disconnects, 1);
      assert.deepEqual(lights.map(light => light.intensity), [1, 2, 3]);
    });
  }
}

test('monitor follows the current analyser and releases stale readings', () => {
  const context = {
    state: 'running', sampleRate: 48000,
    createAnalyser: () => ({ frequencyBinCount: 2048, getByteFrequencyData(data) { data[9] = 255; } }),
  };
  const output = { context, connect() {}, disconnect() {} };
  const attach = () => attachLights(output, [1, 2, 3].map(intensity => ({ intensity })));
  assert.equal(readLevels(output), null);
  const old = attach();
  old.update(0.1);
  const sample = readLevels(output);
  assert.ok(sample[0] > 0);
  assert.deepEqual(sample, old.levels);
  assert.notEqual(sample, old.levels);
  context.state = 'suspended';
  assert.equal(readLevels(output), null);
  context.state = 'running';
  const next = attach();
  old.dispose();
  assert.deepEqual(readLevels(output), [0, 0, 0]);
  next.dispose();
  assert.equal(readLevels(output), null);
});

test('bass accent decays on sustained notes and resets when disabled', () => {
  const meter = { frequencyBinCount: 2048, getByteFrequencyData(data) { data[9] = 255; } };
  const output = { context: { state: 'running', sampleRate: 48000, createAnalyser: () => meter },
    connect() {}, disconnect() {} };
  const lights = [1, 2, 3].map(intensity => ({ intensity }));
  const fx = attachLights(output, lights);
  const accent = () => lights[0].intensity - 1 - fx.levels[0] * 0.85;
  fx.update(1 / 60);
  assert.ok(accent() > 0.1);
  for (let frame = 0; frame < 120; frame++) fx.update(1 / 60);
  assert.ok(accent() < 0.001);
  assert.deepEqual(lights.slice(1).map(l => l.intensity), [2, 3]);
  fx.update(0, false);
  assert.equal(lights[0].intensity, 1);
  fx.dispose();
});
