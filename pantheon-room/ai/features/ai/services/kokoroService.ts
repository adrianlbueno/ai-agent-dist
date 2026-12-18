export async function speak(text: string, signal: AbortSignal): Promise<void> {
  const response = await fetch('http://localhost:8001/speak', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, voice: 'af_heart', speed: 1 }), signal,
  });
  if (!response.ok) throw new Error(`Kokoro request failed (${response.status})`);
  const blob = await response.blob();
  signal.throwIfAborted();
  const url = URL.createObjectURL(blob);
  const audio = new Audio(url);
  try {
    await new Promise<void>((resolve, reject) => {
      const cleanup = () => { signal.removeEventListener('abort', abort); audio.onended = null; audio.onerror = null; };
      const abort = () => { audio.pause(); cleanup(); reject(new DOMException('Cancelled', 'AbortError')); };
      audio.onended = () => { cleanup(); resolve(); };
      audio.onerror = () => { cleanup(); reject(new Error('Audio playback failed')); };
      signal.addEventListener('abort', abort, { once: true });
      if (signal.aborted) { abort(); return; }
      audio.play().catch(error => { cleanup(); reject(error); });
    });
  } finally { audio.pause(); URL.revokeObjectURL(url); }
}
