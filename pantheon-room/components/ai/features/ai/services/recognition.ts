interface Recognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: { results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

type Engine = new () => Recognition;
type SpeechWindow = Window & { SpeechRecognition?: Engine; webkitSpeechRecognition?: Engine };
export function speechEngine(browser: SpeechWindow) {
  return browser.SpeechRecognition ?? browser.webkitSpeechRecognition;
}

export type Finish = (text: string, error?: string) => void;

export function createCapture(Engine: Engine, finish: Finish) {
  let mic: Recognition | undefined;
  let transcript = "";
  let ended = false;
  let released = false;
  let closed = false;
  let timeout: ReturnType<typeof setTimeout> | undefined;

  function close() {
    closed = true;
    clearTimeout(timeout);
    if (!mic) return;
    mic.onresult = mic.onerror = mic.onend = null;
    if (!ended) {
      try { mic.abort(); } catch { // Some engines throw when start() failed.
      }
    }
  }
  function fail(message: string) {
    if (closed) return;
    close();
    finish("", message);
  }
  function submit() {
    if (closed || !released || !ended) return;
    close();
    finish(transcript, transcript ? undefined : "No speech detected. Hold to try again.");
  }

  return {
    start() {
      if (closed || mic) return;
      try {
        mic = new Engine();
        mic.lang = "en-US";
        mic.continuous = true;
        mic.interimResults = false;
        mic.onresult = ({ results }) => {
          // Results contain all segments for this session, including earlier finals.
          transcript = Array.from(results).filter(r => r.isFinal)
            .map(r => r[0].transcript.trim()).join(" ").trim();
        };
        mic.onerror = ({ error }) => fail(
          error === "not-allowed" || error === "service-not-allowed"
            ? "Allow microphone access or type a message."
            : "Speech recognition failed. Try again or type a message."
        );
        mic.onend = () => { ended = true; submit(); };
        timeout = setTimeout(() => fail("Microphone timed out. Please try again."), 60000);
        mic.start();
      } catch {
        fail("Could not start the microphone. Type a message instead.");
      }
    },
    release() {
      if (closed || released) return;
      released = true;
      if (ended) return submit();
      clearTimeout(timeout);
      timeout = setTimeout(() => fail("Speech recognition timed out."), 8000);
      // stop() can deliver one last result before onend.
      try { mic?.stop(); } catch { fail("Could not finish speech recognition."); }
    },
    cancel(silent = false) {
      if (closed) return;
      close();
      if (!silent) finish("");
    },
  };
}
