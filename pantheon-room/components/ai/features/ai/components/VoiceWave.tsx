import { useEffect, useRef } from 'react';

export function VoiceWave({ analyser }: { analyser: AnalyserNode | null }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const ctx = canvas.current?.getContext('2d');
    if (!analyser || !ctx) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const samples = new Uint8Array(analyser.fftSize);
    const { width, height } = ctx.canvas;
    const gradient = ctx.createLinearGradient(0, 0, width, 0);
    gradient.addColorStop(0, '#78f5ff');
    gradient.addColorStop(1, '#c6a6ff');
    ctx.fillStyle = gradient;

    let frame = 0;
    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      if (reduced.matches) {
        ctx.fillRect(0, height / 2 - 1, width, 2);
        return;
      }
      analyser.getByteTimeDomainData(samples);
      // Display the loudest sample in each of 32 consecutive time slices.
      const stride = samples.length / 32;
      for (let i = 0; i < 32; i++) {
        let peak = 0;
        for (let j = i * stride; j < (i + 1) * stride; j++) {
          peak = Math.max(peak, Math.abs(samples[j] - 128));
        }
        const half = Math.max(1, Math.min(height / 2, peak * 0.4));
        ctx.fillRect(i * width / 32, height / 2 - half, 3, 2 * half);
      }
      frame = requestAnimationFrame(draw);
    };
    const reset = () => { cancelAnimationFrame(frame); draw(); };
    reduced.addEventListener('change', reset);
    draw();
    return () => {
      cancelAnimationFrame(frame);
      reduced.removeEventListener('change', reset);
    };
  }, [analyser]);

  return analyser ? (
    <canvas ref={canvas} width={160} height={44} aria-hidden="true"
      style={{ width: 80, height: 22, flexShrink: 0 }} />
  ) : null;
}
