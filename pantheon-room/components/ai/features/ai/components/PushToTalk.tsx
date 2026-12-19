import { useLayoutEffect, useRef, useState } from "react";
import { createCapture, speechEngine, type Finish } from "../services/recognition";
import styles from "./PushToTalk.module.css";

type Props = { disabled: boolean; onStart: () => void; onFinish: Finish };

export function PushToTalk({ disabled, onStart, onFinish }: Props) {
  const active = useRef<ReturnType<typeof createCapture> | null>(null);
  const holding = useRef<string | number | null>(null);
  const [phase, setPhase] = useState<"ready" | "held" | "finishing">("ready");

  useLayoutEffect(() => {
    const cancel = () => active.current?.cancel();
    window.addEventListener("blur", cancel);
    return () => {
      window.removeEventListener("blur", cancel);
      active.current?.cancel(true);
      active.current = null;
      holding.current = null;
    };
  }, []);

  function begin(id: string | number) {
    if (disabled || active.current) return;
    const Engine = speechEngine(window);
    if (!Engine) {
      onStart();
      return onFinish("", "Speech recognition unavailable. Type a message or try Chrome.");
    }
    holding.current = id;
    setPhase("held");
    active.current = createCapture(Engine, (text, error) => {
      active.current = null;
      holding.current = null;
      setPhase("ready");
      onFinish(text, error);
    });
    onStart();
    active.current.start();
  }

  function release(id: string | number) {
    if (holding.current !== id) return;
    holding.current = null;
    setPhase("finishing");
    active.current?.release();
  }

  return (
    <button type="button" className={styles.mic} disabled={disabled}
      aria-label="Hold to talk to Ada in English" aria-pressed={phase === "held"}
      title="Hold to talk in English. Release to send. Escape cancels. Your browser may process speech online."
      onContextMenu={e => e.preventDefault()}
      onPointerDown={e => {
        if (!e.isPrimary || e.button !== 0 || active.current) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        begin(e.pointerId);
      }}
      onPointerUp={e => release(e.pointerId)}
      onLostPointerCapture={e => { if (holding.current === e.pointerId) active.current?.cancel(); }}
      onPointerCancel={e => { if (holding.current === e.pointerId) active.current?.cancel(); }}
      onBlur={() => active.current?.cancel()}
      onKeyDown={e => {
        if (e.key === "Escape") active.current?.cancel();
        if (e.key !== " " && e.key !== "Enter") return;
        e.preventDefault();
        if (!e.repeat) begin(e.key);
      }}
      onKeyUp={e => release(e.key)}
    >
      <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="9" y="2" width="6" height="13" rx="3" />
        <path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3M9 22h6" />
      </svg>
      {phase === "held" ? "Release to send" : phase === "finishing" ? "Processing…" : "Hold to talk"}
    </button>
  );
}
