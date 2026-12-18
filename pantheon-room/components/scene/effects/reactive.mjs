// Share the lighting driver's smoothed values without adding another audio tap.
const activeLevels = new WeakMap();

export function readLevels(output) {
  const levels = activeLevels.get(output);
  return levels && output.context.state === 'running' ? levels.slice() : null;
}

// Attach a meter in parallel without changing the audible output.
export function attachLights(output, lights) {
  let meter, bins, edges;
  try {
    meter = output.context.createAnalyser();
    meter.fftSize = 4096;
    meter.smoothingTimeConstant = 0;
    meter.minDecibels = -75;
    meter.maxDecibels = -15;
    bins = new Uint8Array(meter.frequencyBinCount);
    edges = [40, 250, 2000, 12000].map((hz) =>
      Math.min(bins.length, Math.ceil(hz * meter.fftSize / output.context.sampleRate)));
    output.connect(meter);
  } catch (error) {
    // connect() may throw after creating the connection. Never disconnect
    // the output wholesale, as it may also feed the audible destination.
    if (meter) {
      try { output.disconnect(meter); } catch { /* No connection was made. */ }
    }
    throw error;
  }
  const levels = [0, 0, 0];
  const base = lights.map((light) => light.intensity);
  const scale = [0.35, 0.22, 0.14];
  activeLevels.set(output, levels);
  let closed = false;
  function reset() {
    levels.fill(0);
    for (let i = 0; i < 3; i++) lights[i].intensity = base[i];
  }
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
      if (activeLevels.get(output) === levels) activeLevels.delete(output);
      reset();
      try { output.disconnect(meter); } catch { /* Already disconnected. */ }
    },
  };
}
