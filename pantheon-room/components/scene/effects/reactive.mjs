// Attach a meter in parallel without changing the audible output.
export function attachLights(output, lights) {
  const meter = output.context.createAnalyser();
  meter.fftSize = 4096;
  meter.smoothingTimeConstant = 0;
  meter.minDecibels = -75;
  meter.maxDecibels = -15;
  const bins = new Uint8Array(meter.frequencyBinCount);
  const edges = [40, 250, 2000, 12000].map((hz) =>
    Math.min(bins.length, Math.ceil(hz * meter.fftSize / output.context.sampleRate)));
  const levels = [0, 0, 0];
  const base = lights.map((light) => light.intensity);
  const scale = [0.35, 0.22, 0.14];
  let closed = false;
  function reset() {
    levels.fill(0);
    for (let i = 0; i < 3; i++) lights[i].intensity = base[i];
  }
  output.connect(meter);
  return {
    levels,
    update(dt, enabled = true) {
      if (closed) return;
      if (!enabled || output.context.state !== 'running') return reset();
      meter.getByteFrequencyData(bins);
      for (let i = 0; i < 3; i++) {
        let peak = 0;
        for (let j = edges[i]; j < edges[i + 1]; j++) peak = Math.max(peak, bins[j]);
        const target = (peak / 255) ** 2;
        const tau = target > levels[i] ? 0.095 : 0.36;
        levels[i] += (target - levels[i]) * (1 - Math.exp(-Math.min(0.1, Math.max(0, dt)) / tau));
        lights[i].intensity = base[i] * (1 + levels[i] * scale[i]);
      }
    },
    dispose() {
      if (closed) return;
      closed = true;
      reset();
      output.disconnect(meter);
    },
  };
}
