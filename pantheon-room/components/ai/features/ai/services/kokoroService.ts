// Route only Ada's voice through the analyser. The studio mix stays independent.
async function voicePlayer(url: string) {
  let context: AudioContext | undefined;
  try {
    context = new AudioContext();
    // Give newly created contexts time to start. Autoplay policy may keep
    // resume() pending until a future user gesture, so bound the wait.
    if (context.state === 'suspended') {
      await Promise.race([
        context.resume(),
        new Promise<void>(resolve => setTimeout(resolve, 150)),
      ]);
    }
    // A suspended context can silence an attached media element indefinitely.
    if (context.state === 'running') {
      const audio = new Audio(url);
      const analyser = context.createAnalyser();
      analyser.fftSize = 1024;
      const graph = context;
      const source = graph.createMediaElementSource(audio);
      source.connect(analyser);
      analyser.connect(context.destination);
      return {
        audio, analyser,
        dispose() {
          source.disconnect();
          analyser.disconnect();
          void graph.close().catch(() => {});
        },
      };
    }
  } catch {
    // Web Audio is optional. Use a fresh, unrouted element on graph failure.
  }
  if (context) void context.close().catch(() => {});
  return { audio: new Audio(url), analyser: null, dispose() {} };
}

export async function speak(
  text: string,
  signal: AbortSignal,
  onPlaying: (analyser: AnalyserNode | null) => void,
): Promise<void> {
  const response = await fetch('http://localhost:8001/speak', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, voice: 'af_heart', speed: 1 }), signal,
  });
  if (!response.ok) throw new Error(`Kokoro request failed (${response.status})`);
  const blob = await response.blob();
  signal.throwIfAborted();

  const url = URL.createObjectURL(blob);
  try {
    const { audio, analyser, dispose } = await voicePlayer(url);
    let cancel: (() => void) | undefined;
    try {
      signal.throwIfAborted();
      await new Promise<void>((resolve, reject) => {
        audio.onplaying = () => { if (!signal.aborted) onPlaying(analyser); };
        audio.onended = () => resolve();
        audio.onerror = () => reject(new Error('Audio playback failed'));
        cancel = () => { audio.pause(); reject(signal.reason); };
        signal.addEventListener('abort', cancel, { once: true });
        audio.play().catch(reject);
      });
    } finally {
      if (cancel) signal.removeEventListener('abort', cancel);
      audio.onplaying = audio.onended = audio.onerror = null;
      audio.pause();
      dispose();
    }
  } finally {
    URL.revokeObjectURL(url);
  }
}
