// Choosing a panel only previews a source. Play explicitly switches playback.
export function transport(mode, source, status, fetching) {
  if (mode === "radio" && fetching) return "cancel";
  if (source !== mode) return "play";
  if (status === "loading") return "cancel";
  if (status === "playing") return "pause";
  if (status === "blocked" || status === "error") return "retry";
  return "play";
}
