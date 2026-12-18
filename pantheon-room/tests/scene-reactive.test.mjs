import test from 'node:test';
import assert from 'node:assert/strict';
import { attachLights } from '../components/scene/effects/reactive.mjs';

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
