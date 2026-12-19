'use client';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { Movement } from '@/features/navigation/movement.mjs';
import type { AssistantState, Message } from '../types';
import { chat } from '../services/ollamaService';
import { speak } from '../services/kokoroService';

export function useAssistant(getSystemPrompt: () => string, movement: Movement) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [state, setState] = useState<AssistantState>('idle');
  const [draft, setDraft] = useState('');
  const [caption, setCaption] = useState('');
  const [error, setError] = useState('');
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null);
  const [micKey, setMicKey] = useState(0);
  const listening = useRef(false);
  // A held microphone may span changes to the room or voice preferences.
  const latest = useRef({ getSystemPrompt, autoSpeak });
  useLayoutEffect(() => { latest.current = { getSystemPrompt, autoSpeak }; }, [getSystemPrompt, autoSpeak]);
  const history = useRef<Message[]>([]);
  const active = useRef<AbortController | null>(null);

  useEffect(() => () => {
    listening.current = false;
    active.current?.abort();
    active.current = null;
  }, []);

  useEffect(() => {
    if (!caption || state === 'speaking' || state === 'thinking') return;
    const timer = window.setTimeout(() => setCaption(''), 8000);
    return () => window.clearTimeout(timer);
  }, [caption, state]);

  function stop() {
    if (listening.current) setMicKey(key => key + 1);
    listening.current = false;
    active.current?.abort();
    active.current = null;
    setAnalyser(null);
    setCaption('');
    setDraft('');
    setError('');
    setState('idle');
  }

  function startListening() {
    if (active.current || listening.current) return;
    listening.current = true;
    setCaption('');
    setError('');
    setState('listening');
  }

  function finishListening(text: string, reason?: string) {
    if (!listening.current) return;
    listening.current = false;
    if (reason) {
      setError(reason);
      setState('error');
    } else if (text.trim()) {
      void send(text);
    } else {
      setState('idle');
    }
  }

  async function send(text: string) {
    if (!text.trim() || active.current || listening.current) return;
    const controller = new AbortController();
    active.current = controller;
    const { signal } = controller;
    const current = () => active.current === controller && !signal.aborted;
    const next: Message[] = [...history.current, { role: 'user', content: text.trim() }];
    try {
      const systemPrompt = latest.current.getSystemPrompt();
      history.current = next;
      setMessages(next);
      setCaption('');
      setDraft('');
      setError('');
      setState('thinking');
      // Only direct, allowlisted user commands bypass the language model.
      const response = movement.command(text);
      const answer = response ?? await chat([{ role: 'system', content: systemPrompt }, ...next.slice(-12)], signal,
        value => { if (current()) setDraft(value); });
      if (!current()) return;
      history.current = [...next, { role: 'assistant', content: answer }];
      setMessages(history.current);
      setDraft('');
      setCaption(answer);
      if (latest.current.autoSpeak) {
        await speak(answer, signal, node => {
          if (!current()) return;
          setAnalyser(node);
          setState('speaking');
        });
      }
      if (current()) setState('idle');
    } catch (e) {
      if (current()) {
        setError(e instanceof Error ? e.message : String(e));
        setState('error');
        setDraft('');
      }
    } finally {
      if (active.current === controller) {
        active.current = null;
        setAnalyser(null);
      }
    }
  }

  function halt() {
    movement.stop();
    stop();
  }

  return { messages, state, draft, caption: draft || caption, error, autoSpeak, setAutoSpeak,
    send, stop, halt, analyser, micKey, startListening, finishListening };
}
