'use client';
import { useLayoutEffect, useRef, useState } from 'react';
import type { useAssistant } from '../hooks/useAssistant';
import { places } from '@/features/navigation/movement.mjs';
import { PushToTalk } from './PushToTalk';
import { VoiceWave } from './VoiceWave';
import styles from './AssistantPanel.module.css';

type Props = {
  assistant: ReturnType<typeof useAssistant>;
  minimized: boolean;
  onToggle: () => void;
  onClose: () => void;
};

export function AssistantPanel({ assistant, minimized, onToggle, onClose }: Props) {
  const [input, setInput] = useState('');
  const log = useRef<HTMLDivElement>(null);
  const follow = useRef(true);
  const { messages, draft, state, error, analyser } = assistant;
  const replying = state === 'thinking' || state === 'speaking';
  const busy = replying || state === 'listening';

  // Follow streamed tokens only while the reader is at the bottom.
  useLayoutEffect(() => {
    const node = log.current;
    if (node && !minimized && follow.current) node.scrollTop = node.scrollHeight;
  }, [messages, draft, minimized, error]);

  function submit() {
    if (busy || !input.trim()) return;
    follow.current = true;
    void assistant.send(input);
    setInput('');
  }

  return (
    <section aria-label="Ada conversation" className={styles.panel}
      data-state={state} data-mini={minimized}>
      <header className={styles.header}>
        <div className={styles.heading}>
          <strong>Ada</strong>
          <small role="status">{state === 'thinking' && assistant.caption && !draft
            ? 'Preparing voice' : state}</small>
        </div>
        <VoiceWave analyser={analyser} />
        {minimized && <button type="button" className={styles.stop}
          onClick={assistant.halt}>Stop</button>}
        <button type="button" className={styles.iconButton} aria-expanded={!minimized}
          aria-label={minimized ? 'Expand chat' : 'Minimize chat'}
          disabled={state === 'listening'} onClick={onToggle}>
          {minimized ? 'Open' : '−'}
        </button>
        <button type="button" className={styles.iconButton} aria-label="Close chat"
          onClick={onClose}>×</button>
      </header>
      <div hidden={minimized} className={styles.body}>
        <div ref={log} role="log" tabIndex={0} aria-label="Conversation history"
          aria-live="polite" aria-busy={!!draft} className={styles.messages}
          onScroll={({ currentTarget: node }) => {
            follow.current = node.scrollHeight - node.clientHeight - node.scrollTop < 24;
          }}>
          {!messages.length && <p className={styles.empty}>Ask Ada about the room, music, or anything else.</p>}
          {messages.map((m, i) => (
            <p key={i} className={styles.message + ' ' +
              (m.role === 'user' ? styles.userMessage : styles.assistantMessage)}>
              <span className={styles.author}>{m.role === 'user' ? 'You' : 'Ada'}</span>
              <span className={styles.content}>{m.content}</span>
            </p>
          ))}
          {draft && <p className={styles.message + ' ' + styles.assistantMessage} aria-hidden="true">
            <span className={styles.author}>Ada</span>
            <span className={styles.content}>{draft}<span className={styles.cursor} /></span>
          </p>}
        </div>
        {error && <p role="alert" className={styles.error}>{error}</p>}
        <div className={styles.composer}>
          <select aria-label="Move Ada" disabled={busy} value=""
            style={{ width: '100%', color: '#b8ede9', background: '#11182a', padding: 8, borderRadius: 9 }}
            onChange={event => {
              if (!event.target.value) return;
              follow.current = true;
              void assistant.send(event.target.value);
            }}>
            <option value="" disabled>Move Ada…</option>
            <option value="Explore the studio">Explore until stopped</option>
            <option value="Sit on the couch">Sit on the couch</option>
            <option value="Stand up">Stand up</option>
            {Object.keys(places).map(place =>
              <option key={place} value={'Go to the ' + place}>Go to the {place}</option>)}
          </select>
        </div>
        <form className={styles.composer} onSubmit={event => { event.preventDefault(); submit(); }}>
          <input aria-label="Message Ada" value={input} onChange={event => setInput(event.target.value)}
            placeholder={state === 'listening' ? 'Listening…' : 'Talk to Ada…'} />
          <button disabled={busy || !input.trim()} type="submit">Send</button>
        </form>
        <footer className={styles.footer}>
          <label className={styles.voice}>
            <input type="checkbox" checked={assistant.autoSpeak}
              onChange={event => assistant.setAutoSpeak(event.target.checked)} /> Voice
          </label>
          <PushToTalk key={assistant.micKey} disabled={replying} onStart={assistant.startListening}
            onFinish={(text, reason) => {
              if (text) follow.current = true;
              assistant.finishListening(text, reason);
            }} />
          <button type="button" className={styles.stop} title="Stop movement, microphone and speech" onClick={assistant.halt}>Stop</button>
        </footer>
      </div>
    </section>
  );
}
