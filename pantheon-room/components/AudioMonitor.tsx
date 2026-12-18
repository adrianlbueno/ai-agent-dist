import { useEffect, useMemo, useState } from "react";
import { useAudioStore } from "../stores/audioStore";
import { readLevels } from "./scene/effects/reactive.mjs";
import styles from "./AudioMonitor.module.css";

type Props = { output: AudioNode | null; enabled: boolean };

const bands = [
  ["Bass", "#38efac"],
  ["Mid", "#b698ff"],
  ["High", "#ff76db"],
] as const;

export function AudioMonitor(props: Props) {
  const [open, setOpen] = useState(false);
  return (
    <aside aria-label="Audio diagnostics" className={styles.monitor}>
      <button
        type="button"
        aria-expanded={open}
        className={styles.toggle}
        onClick={() => setOpen(!open)}
      >
        Audio monitor <span aria-hidden="true">{open ? "−" : "+"}</span>
      </button>
      {open && <Readout {...props} />}
    </aside>
  );
}

function Readout({ output, enabled }: Props) {
  const source = useAudioStore((s) => s.source);
  const status = useAudioStore((s) => s.status);
  const generation = useMemo(() => ({ output, enabled, status }), [output, enabled, status]);
  const [sample, setSample] = useState<{
    generation: object;
    state: string;
    values: number[] | null;
  } | null>(null);

  useEffect(() => {
    if (!output) return;
    const timer = window.setInterval(() => {
      const levels = enabled ? readLevels(output) : null;
      setSample({
        generation,
        state: output.context.state,
        values: levels?.map((value) => Math.round(value * 100)) ?? null,
      });
    }, 100);
    return () => window.clearInterval(timer);
  }, [output, enabled, generation]);

  const current = sample?.generation === generation ? sample : null;
  const values = enabled && status === "playing" && current?.state === "running" ? current.values : null;
  let hint = "";
  if (source?.kind === "radio") hint = "Radio bypasses the DJ analyzer.";
  else if (status === "loading") hint = "Starting DJ mix…";
  else if (status !== "playing") hint = "Open DJ and press Play mix to test.";
  else if (!output) hint = "Native playback has no analyzer.";
  else if (!enabled) hint = "Turn on reactive lights to analyze.";
  else if (current && !values) hint = "DJ analysis unavailable.";

  return (
    <div className={styles.readout}>
      <div className={styles.header}>
        <span className={styles.source}>{source?.label || "No source"}</span>
        <span className={styles.status}>{status}</span>
      </div>
      {bands.map(([label, color], i) => (
        <div key={label} className={styles.band}>
          <span>{label}</span>
          <div className={styles.track} aria-hidden="true">
            <div className={styles.level} style={{ backgroundColor: color, width: (values?.[i] ?? 0) + "%" }} />
          </div>
          <span className={styles.value}>{values ? values[i] + "%" : "—"}</span>
        </div>
      ))}
      {hint && <p className={styles.hint}>{hint}</p>}
      <dl className={styles.details}>
        <dt>DJ context</dt><dd>{current?.state ?? "—"}</dd>
        <dt>Sample rate</dt><dd>{output ? output.context.sampleRate + " Hz" : "—"}</dd>
        <dt>Reactive lights</dt><dd>{enabled ? "On" : "Off"}</dd>
      </dl>
    </div>
  );
}
