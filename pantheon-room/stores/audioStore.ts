import { create } from "zustand";

export type AudioSource = { kind: "dj" | "radio"; url: string; label: string };
export type PlaybackStatus = "idle" | "loading" | "playing" | "paused" | "error" | "blocked";

type AudioState = {
  source: AudioSource | null;
  status: PlaybackStatus;
  volume: number;
  muted: boolean;
  error: string | null;
  ambientStatus: PlaybackStatus;
  radioLoading: boolean;
  radioError: string | null;
};

export const useAudioStore = create<AudioState>(() => ({
  source: null,
  status: "idle",
  volume: 0.6,
  muted: false,
  error: null,
  ambientStatus: "idle",
  radioLoading: false,
  radioError: null,
}));
