import { useEffect, useRef } from "react";
import { audioController as player } from "../features/audio/audioController";
import { useAudioStore } from "../stores/audioStore";
import { transport } from "./transport.mjs";
import css from "./PlaybackDock.module.css";

export type Mode = "radio" | "dj";
type Props = { mode: Mode | null; select: (mode: Mode | null) => void };

const paths = {
  radio: "M3 9h18v12H3z M3 9l15-6 M6 13h5 M6 17h3 M18 15a2 2 0 1 1-4 0 2 2 0 1 1 4 0",
  dj: "M3 7h4m4 0h10 M3 17h10m4 0h4 M9 4v6 M15 14v6",
  close: "M6 6l12 12M6 18L18 6",
  prev: "M6 5v14M19 5L9 12l10 7z",
  next: "M18 5v14M5 5l10 7-10 7z",
  play: "M7 4l13 8-13 8z", pause: "M6 5h4v14H6zM14 5h4v14h-4z",
  stop: "M5 5h14v14H5z", cancel: "M5 5h14v14H5z",
  retry: "M4 10a8 8 0 1 1 2 8M4 4v6h6",
  sound: "M3 9h4l5-4v14l-5-4H3zM16 9q3 3 0 6M19 6q6 6 0 12",
  mute: "M3 9h4l5-4v14l-5-4H3zM16 10l5 5m0-5-5 5",
};

function Icon({ name }: { name: keyof typeof paths }) {
  return <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
    <path d={paths[name]} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"
      strokeLinejoin="round" fill={["play","pause","cancel","stop"].includes(name) ? "currentColor" : "none"} />
  </svg>;
}

export function PlaybackDock({ mode, select }: Props) {
  const { source, status, volume, muted, radioLoading, radioError, error } = useAudioStore();
  const radioButton = useRef<HTMLButtonElement>(null);
  const djButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!mode) return;
    function escape(event: KeyboardEvent) {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      select(null);
      (mode === "radio" ? radioButton : djButton).current?.focus();
    }
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [mode, select]);

  const radio = mode === "radio";
  const active = source?.kind === mode;
  const fetching = radio && radioLoading;
  const action = transport(mode ?? "radio", source?.kind, status, radioLoading);
  const message = (radio && radioError) || (active && error);
  const percent = Math.round(volume * 100);
  const title = active && source ? source.label : radio ? "Ecuador Radio" : "Live DJ Mix";
  const state = fetching ? "Finding stations" : active ? status : "Ready";
  const handlePlay = () => {
    if (fetching) return player.cancelRadioSelection();
    if (action === "pause" || action === "cancel") return player.pause();
    if (!radio) return void player.playDj();
    if (source?.kind === "radio") return void player.play(source);
    void player.selectRadio(0);
  };

  return (
    <section className={css.dock} aria-label="Studio audio" data-mode={mode}>
      <div className={css.switches}>
        {(["radio","dj"] as const).map((id) => (
          <button key={id} type="button" ref={id === "radio" ? radioButton : djButton}
            aria-expanded={mode === id} onClick={() => select(mode === id ? null : id)}>
            <Icon name={id} />{id === "radio" ? "Radio" : "DJ"}
            {source?.kind === id && status === "playing" && <span className={css.dot} aria-label="Playing" role="img" />}
          </button>
        ))}
      </div>
      {mode && <div className={css.panel}>
        <header>
          <div role="status">
            <small>{radio ? "EC · Radio" : "Pocman · DJ"} / {state}</small>
            <strong title={title}>{title}</strong>
          </div>
          <button type="button" aria-label="Close controls" onClick={() => {
            select(null);
            (radio ? radioButton : djButton).current?.focus();
          }}><Icon name="close" /></button>
        </header>
        {message && <p role="alert">{message}</p>}
        <div className={css.transport}>
          {radio && <button type="button" aria-label="Previous station" disabled={fetching}
            onClick={() => void player.selectRadio(-1)}><Icon name="prev" /></button>}
          <button type="button" className={css.main} onClick={handlePlay}>
            <Icon name={action} />{action === "play" && !radio ? "Play mix" : action[0].toUpperCase() + action.slice(1)}
          </button>
          {radio ? <button type="button" aria-label="Next station" disabled={fetching}
            onClick={() => void player.selectRadio(1)}><Icon name="next" /></button>
            : <button type="button" disabled={!active || status === "loading"} onClick={() => player.stopDj()}>
              <Icon name="stop" />Stop</button>}
        </div>
        <div className={css.volume}>
          <button type="button" aria-label={muted ? "Unmute" : "Mute"} onClick={() => player.setMuted(!muted)}>
            <Icon name={muted || !percent ? "mute" : "sound"} />
          </button>
          <input style={{ backgroundSize: percent + "% 4px" }} type="range" min="0" max="100" value={percent} aria-label="DJ and radio volume"
            aria-valuetext={percent + "%"} onChange={(event) => player.setVolume(event.target.valueAsNumber / 100)} />
          <span>{muted ? "Muted" : percent + "%"}</span>
        </div>
      </div>}
    </section>
  );
}
