import type { PlaybackStatus } from "../stores/audioStore";
type Mode = "radio" | "dj";
export function transport(mode: Mode, source: Mode | undefined, status: PlaybackStatus, fetching: boolean): "cancel" | "play" | "pause" | "retry";
