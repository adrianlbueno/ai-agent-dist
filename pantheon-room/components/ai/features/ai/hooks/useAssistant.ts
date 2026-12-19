'use client';
import { useEffect, useRef, useState } from 'react';
import type { AssistantState, Message } from '../types';
import { chat } from '../services/ollamaService';
import { speak } from '../services/kokoroService';
export function useAssistant(getSystemPrompt: () => string) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [state, setState] = useState<AssistantState>('idle');
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');
  const [autoSpeak, setAutoSpeak] = useState(true);
  const history = useRef<Message[]>([]);
  const active = useRef<AbortController | null>(null);
  useEffect(() => () => { active.current?.abort(); active.current = null; }, []);
  function stop() { active.current?.abort(); active.current = null; setDraft(''); setState('idle'); }
  async function send(text: string) {
    if (!text.trim() || active.current) return;
    const controller = new AbortController(); active.current = controller;
    const { signal } = controller;
    const current = () => active.current === controller && !signal.aborted;
    const next: Message[] = [...history.current, { role: 'user', content: text.trim() }];
    try {
      const systemPrompt = getSystemPrompt();
      history.current = next; setMessages(next); setDraft(''); setError(''); setState('thinking');
      const answer = await chat([{ role: 'system', content: systemPrompt }, ...next.slice(-12)], signal, value => { if (current()) setDraft(value); });
      if (!current()) return;
      history.current = [...next, { role: 'assistant', content: answer }];
      setMessages(history.current); setDraft('');
      if (autoSpeak) { setState('speaking'); await speak(answer, signal); }
      if (current()) setState('idle');
    } catch (e) {
      if (current()) { setError(e instanceof Error ? e.message : String(e)); setState('error'); setDraft(''); }
    } finally { if (active.current === controller) active.current = null; }
  }
  return { messages, state, draft, error, autoSpeak, setAutoSpeak, send, stop };
}
