'use client';
import { useState } from 'react';
import type { useAssistant } from '../hooks/useAssistant';
type Props = { assistant: ReturnType<typeof useAssistant>; onClose: () => void };
export function AssistantPanel({ assistant, onClose }: Props) {
  const [input, setInput] = useState('');
  const busy = assistant.state === 'thinking' || assistant.state === 'speaking';
  return <section aria-label="Ada conversation" style={{ position: 'absolute', right: 16, bottom: 80, zIndex: 30, width: 'min(360px, calc(100% - 32px))', padding: 16, background: '#151329', color: '#fff', border: '1px solid #78689a', borderRadius: 16 }}>
    <header style={{ display: 'flex', justifyContent: 'space-between' }}><strong>Ada · {assistant.state}</strong><button onClick={onClose}>Close</button></header>
    <div role="log" aria-live="polite" style={{ maxHeight: '35vh', overflowY: 'auto', margin: '12px 0' }}>
      {assistant.messages.map((m, i) => <p key={i} style={{ marginBottom: 8, whiteSpace: 'pre-wrap' }}><strong>{m.role === 'user' ? 'You' : 'Ada'}: </strong>{m.content}</p>)}
      {assistant.draft && <p>Ada: {assistant.draft}</p>}
    </div>
    {assistant.error && <p role="alert">{assistant.error}</p>}
    <form onSubmit={e => { e.preventDefault(); if (!busy && input.trim()) { void assistant.send(input); setInput(''); } }} style={{ display: 'flex', gap: 8 }}>
      <input aria-label="Message Ada" value={input} onChange={e => setInput(e.target.value)} placeholder="Talk to Ada…" style={{ flex: 1, minWidth: 0, background: '#29253e', padding: 8, borderRadius: 6 }} />
      <button disabled={busy || !input.trim()} type="submit">Send</button>
    </form>
    <label><input type="checkbox" checked={assistant.autoSpeak} onChange={e => assistant.setAutoSpeak(e.target.checked)} /> Voice</label>{' '}
    <button disabled={!busy} onClick={assistant.stop}>Stop</button>
  </section>;
}
