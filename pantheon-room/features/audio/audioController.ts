import { AudioContext as ThreeAudioContext } from "three";
import { useAudioStore, type AudioSource } from "../../stores/audioStore";
import { fetchRadioStations, type RadioStation } from "../../services/radio";

type AmbientAdapter = { play: () => void | Promise<void>; stop: () => void; setVolume: (volume: number) => void };

// Browser audio objects stay here, never in the serializable Zustand state.
export class AudioController {
  private audio: HTMLAudioElement | null = null;
  private djAudio: HTMLAudioElement | null = null;
  private djSource: MediaElementAudioSourceNode | null = null;
  private djGain: GainNode | null = null;
  private output: AudioNode | null = null;
  private listeners = new Set<(node: AudioNode | null) => void>();
  private cancelPlaybackWait: (() => void) | null = null;
  private nativeDj = false;

  getOutput() { return this.output; }
  subscribeOutput(listener: (node: AudioNode | null) => void) {
    this.listeners.add(listener);
    listener(this.output);
    return () => { this.listeners.delete(listener); };
  }
  private setOutput(node: AudioNode | null) {
    if (this.output === node) return;
    this.output = node;
    this.listeners.forEach((listener) => listener(node));
  }
  private ambient: AmbientAdapter | null = null;
  private generation = 0;
  private intent = 0;
  private radioRequest: AbortController | null = null;
  private stations: RadioStation[] = [];

  beginIntent() {
    this.radioRequest?.abort();
    this.radioRequest = null;
    useAudioStore.setState({ radioLoading: false, radioError: null });
    return ++this.intent;
  }
  isCurrentIntent(intent: number) { return intent === this.intent; }
  cancelIntent(intent: number) { if (this.isCurrentIntent(intent)) this.beginIntent(); }
  cancelRadioSelection() { if (this.radioRequest) this.beginIntent(); }

  async selectRadio(direction: -1 | 0 | 1) {
    const intent = this.beginIntent();
    let list = this.stations;
    if (!list.length) {
      const request = new AbortController();
      this.radioRequest = request;
      useAudioStore.setState({ radioLoading: true });
      const timeout = setTimeout(() => request.abort(), 10000);
      try {
        list = await fetchRadioStations(request.signal);
        if (!this.isCurrentIntent(intent)) return;
        if (request.signal.aborted) throw new Error("Radio request timed out.");
        if (!list.length) {
          useAudioStore.setState({ radioError: "No stations found." });
          return;
        }
        this.stations = list;
      } catch {
        if (this.isCurrentIntent(intent)) useAudioStore.setState({ radioError: "Radio unavailable. Try again." });
        return;
      } finally {
        clearTimeout(timeout);
        if (this.radioRequest === request) {
          this.radioRequest = null;
          useAudioStore.setState({ radioLoading: false });
        }
      }
    }
    if (!this.isCurrentIntent(intent)) return;
    const source = useAudioStore.getState().source;
    const current = source?.kind === "radio" ? list.findIndex((station) => station.url_resolved === source.url) : -1;
    const index = current < 0 ? (direction === -1 ? list.length - 1 : 0) : (current + direction + list.length) % list.length;
    await this.playRadio(list[index].url_resolved, list[index].name);
  }

  private createAudio() {
    const audio = new Audio();
    audio.addEventListener("error", this.onError);
    audio.addEventListener("ended", this.onEnded);
    return audio;
  }

  private releaseAudio(audio: HTMLAudioElement) {
    audio.removeEventListener("error", this.onError);
    audio.removeEventListener("ended", this.onEnded);
    try { audio.pause(); } catch { /* Continue tearing down a broken player. */ }
    audio.removeAttribute("src");
    try { audio.load(); } catch { /* The element is being discarded. */ }
  }

  private releaseDj() {
    this.setOutput(null);
    try { this.djSource?.disconnect(); } catch { /* Already disconnected. */ }
    try { this.djGain?.disconnect(); } catch { /* Already disconnected. */ }
    this.djSource = null;
    this.djGain = null;
    if (this.djAudio) this.releaseAudio(this.djAudio);
    if (this.audio === this.djAudio) this.audio = null;
    this.djAudio = null;
  }

  private pauseActive() {
    this.cancelPlaybackWait?.();
    this.setOutput(null);
    if (!this.audio) return;
    try { this.audio.pause(); } catch {
      const failed = this.audio;
      if (failed === this.djAudio) this.releaseDj();
      else { this.releaseAudio(failed); this.audio = null; }
    }
  }

  private onError = (event: Event) => {
    if (event.currentTarget !== this.audio) return;
    this.cancelPlaybackWait?.();
    ++this.generation;
    this.setOutput(null);
    if (useAudioStore.getState().status !== "idle")
      useAudioStore.setState({ status: "error", error: "Audio could not be played." });
  };

  private onEnded = (event: Event) => {
    if (event.currentTarget !== this.audio) return;
    this.cancelPlaybackWait?.();
    ++this.generation;
    this.setOutput(null);
    useAudioStore.setState({ status: "paused" });
  };

  async play(source: AudioSource) {
    this.beginIntent();
    const generation = ++this.generation;
    this.pauseActive();
    const state = useAudioStore.getState();
    let audio: HTMLAudioElement;
    let resume: Promise<boolean> | undefined;
    if (source.kind === "dj") {
      if (!this.djAudio) this.djAudio = this.createAudio();
      audio = this.djAudio;
      if (!this.djGain && !this.nativeDj) {
        try {
          const context = ThreeAudioContext.getContext() as unknown as AudioContext;
          if (context.state !== "running") resume = context.resume().then(() => true, () => false);
          const mediaSource = this.djSource = context.createMediaElementSource(audio);
          const gain = this.djGain = context.createGain();
          mediaSource.connect(gain);
          gain.connect(context.destination);
        } catch {
          // A media element bound to a failed graph cannot play natively again.
          this.releaseDj();
          resume = undefined;
          audio = this.djAudio = this.createAudio();
        }
      } else if (this.djGain) {
        try {
          const context = this.djGain.context;
          if (context.state !== "running") resume = (context as AudioContext).resume().then(() => true, () => false);
        } catch {
          this.releaseDj();
          audio = this.djAudio = this.createAudio();
        }
      }
    } else {
      // Radio streams may not permit Web Audio access due to CORS.
      if (this.audio && this.audio !== this.djAudio) audio = this.audio;
      else audio = this.createAudio();
    }
    if (this.audio && this.audio !== audio && this.audio !== this.djAudio) this.releaseAudio(this.audio);
    this.audio = audio;
    if (state.source?.url !== source.url || audio.src === "") {
      audio.src = source.url;
      audio.load();
    }
    audio.loop = source.kind === "dj";
    audio.volume = this.djGain && audio === this.djAudio ? 1 : state.volume;
    if (this.djGain) this.djGain.gain.value = state.volume;
    audio.muted = state.muted;
    useAudioStore.setState({ source, status: "loading", error: null });
    try {
      // Start both operations in the gesture; awaiting resume first can lose activation.
      const playing = audio.play();
      let timeout: ReturnType<typeof setTimeout>;
      let resumeTimeout: ReturnType<typeof setTimeout> | undefined;
      let cancel!: () => void;
      const interrupted = new Promise<"cancelled" | "timeout">((resolve) => {
        cancel = () => resolve("cancelled");
        timeout = setTimeout(() => resolve("timeout"), 10000);
      });
      this.cancelPlaybackWait = cancel;
      const resumed = resume && Promise.race([
        resume.then((ok) => {
          if (!ok) throw new Error("Audio context could not resume");
        }),
        new Promise<never>((_, reject) => {
          resumeTimeout = setTimeout(() => reject(new Error("Audio context could not resume")), 2000);
        }),
      ]).finally(() => clearTimeout(resumeTimeout));
      let result: "playing" | "cancelled" | "timeout";
      try {
        result = await Promise.race([Promise.all([playing, resumed]).then(() => "playing" as const), interrupted]);
      } finally {
        clearTimeout(timeout!);
        clearTimeout(resumeTimeout);
        if (this.cancelPlaybackWait === cancel) this.cancelPlaybackWait = null;
      }
      if (generation !== this.generation || result === "cancelled") return;
      if (result === "timeout") throw new Error("Playback timed out");
      if (generation === this.generation) {
        useAudioStore.setState({ status: "playing" });
        if (audio === this.djAudio && this.djGain) this.setOutput(this.djGain);
      }
    } catch (error) {
      if (generation !== this.generation) return;
      this.pauseActive();
      if (source.kind === "dj" && this.djGain && error instanceof Error && error.message === "Audio context could not resume") {
        this.releaseDj();
        this.nativeDj = true;
        useAudioStore.setState({ status: "blocked", error: "Audio could not start. Press play to retry." });
        return;
      }
      const blocked = error instanceof Error && error.name === "NotAllowedError";
      const timedOut = error instanceof Error && error.message === "Playback timed out";
      useAudioStore.setState({ status: blocked || timedOut ? "blocked" : "error", error: blocked || timedOut ? "Playback was blocked. Press play to try again." : "Audio could not be played." });
    }
  }

  playDj() { return this.play({ kind: "dj", url: "/pocman-mixtape.mp3", label: "LIVE DJ MIX" }); }
  playRadio(url: string, label: string) { return this.play({ kind: "radio", url, label }); }
  pause() {
    this.beginIntent();
    ++this.generation;
    this.pauseActive();
    useAudioStore.setState({ status: "paused", error: null });
  }
  stopDj() {
    if (useAudioStore.getState().source?.kind !== "dj") { this.beginIntent(); return; }
    this.pause();
    if (this.audio) this.audio.currentTime = 0;
  }
  setVolume(volume: number) {
    const value = Number.isFinite(volume) ? Math.min(1, Math.max(0, volume)) : 0;
    useAudioStore.setState({ volume: value });
    if (this.djGain) this.djGain.gain.value = value;
    if (this.audio && (this.audio !== this.djAudio || !this.djGain)) this.audio.volume = value;
  }
  setMuted(muted: boolean) {
    useAudioStore.setState({ muted });
    if (this.audio) this.audio.muted = muted;
    if (this.djAudio) this.djAudio.muted = muted;
    this.ambient?.setVolume(muted ? 0 : 1);
  }
  registerAmbient(adapter: AmbientAdapter) {
    this.ambient = adapter;
    adapter.setVolume(useAudioStore.getState().muted ? 0 : 1);
    return () => { if (this.ambient === adapter) { adapter.stop(); this.ambient = null; } };
  }
  async playAmbient() {
    const ambient = this.ambient;
    if (!ambient) return;
    try {
      await ambient.play();
      if (this.ambient === ambient) useAudioStore.setState({ ambientStatus: "playing" });
    } catch (error) {
      if (this.ambient === ambient) useAudioStore.setState({ ambientStatus: error instanceof Error && error.name === "NotAllowedError" ? "blocked" : "error" });
    }
  }
  dispose() {
    this.beginIntent();
    ++this.generation;
    this.cancelPlaybackWait?.();
    this.ambient?.stop();
    this.ambient = null;
    if (this.audio && this.audio !== this.djAudio) this.releaseAudio(this.audio);
    this.releaseDj();
    this.nativeDj = false;
    this.audio = null;
    useAudioStore.setState({ source: null, status: "idle", ambientStatus: "idle", error: null });
  }
}

export const audioController = new AudioController();
