'use client';
import { useState } from 'react';
import type { useAssistant } from '../hooks/useAssistant';
import styles from './AssistantPanel.module.css';

type Props = { assistant: ReturnType<typeof useAssistant>; onClose: () => void };

export function AssistantPanel({ assistant, onClose }: Props) {
  const [input, setInput] = useState('');
  const busy = assistant.state === 'thinking' || assistant.state === 'speaking';
  return <section aria-label="Ada conversation" className={styles.panel} data-state={assistant.state}>
    <header className={styles.header}>
      <div>
        <small>AI ASSISTANT / {assistant.state}</small>
        <strong>Ada</strong>
      </div>
      <button type="button" className={styles.iconButton} onClick={onClose}>Close</button>
    </header>
    <div role="log" aria-live="polite" aria-busy={busy} className={styles.messages}>
      {assistant.messages.length === 0 && !assistant.draft && <p className={styles.empty}>Ask Ada about the room, music, or anything else.</p>}
      {assistant.messages.map((m, i) => <p key={i} className={`${styles.message} ${m.role === 'user' ? styles.userMessage : styles.assistantMessage}`}>
        <span className={styles.author}>{m.role === 'user' ? 'You' : 'Ada'}</span>
        <span className={styles.content}>{m.content}</span>
      </p>)}
      {assistant.draft && <p className={`${styles.message} ${styles.assistantMessage}`}>
        <span className={styles.author}>Ada</span>
        <span className={styles.content}>{assistant.draft}<span className={styles.cursor} aria-hidden="true" /></span>
      </p>}
    </div>
    {assistant.error && <p role="alert" className={styles.error}>{assistant.error}</p>}
    <form className={styles.composer} onSubmit={e => { e.preventDefault(); if (!busy && input.trim()) { void assistant.send(input); setInput(''); } }}>
      <input aria-label="Message Ada" value={input} onChange={e => setInput(e.target.value)} placeholder="Talk to Ada…" />
      <button disabled={busy || !input.trim()} type="submit">Send</button>
    </form>
    <footer className={styles.footer}>
      <label className={styles.voice}><input type="checkbox" checked={assistant.autoSpeak} onChange={e => assistant.setAutoSpeak(e.target.checked)} /> Voice</label>
      <button type="button" className={styles.stop} disabled={!busy} onClick={assistant.stop}>Stop</button>
    </footer>
  </section>;
}
