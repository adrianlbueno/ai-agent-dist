import type { Message } from '../types';
export async function chat(messages: Message[], signal: AbortSignal, onText: (text: string) => void): Promise<string> {
  const response = await fetch('http://localhost:11434/api/chat', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: 'llama3.2', messages, stream: true }), signal,
  });
  if (!response.ok || !response.body) throw new Error(`Ollama request failed (${response.status})`);
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let pending = '', answer = '', done = false;
  const consume = (line: string) => {
    if (!line.trim()) return;
    const data = JSON.parse(line);
    if (data.error) throw new Error(data.error);
    answer += data.message?.content ?? '';
    onText(answer);
    done ||= data.done === true;
  };
  try {
    while (true) {
      const chunk = await reader.read();
      if (chunk.done) break;
      pending += decoder.decode(chunk.value, { stream: true });
      const lines = pending.split('\n');
      pending = lines.pop() ?? '';
      lines.forEach(consume);
    }
    consume(pending + decoder.decode());
    if (!done || !answer.trim()) throw new Error('Incomplete Ollama response');
    return answer;
  } finally { await reader.cancel().catch(() => {}); reader.releaseLock(); }
}
