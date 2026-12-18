export type Message = { role: 'user' | 'assistant' | 'system'; content: string };
export type AssistantState = 'idle' | 'thinking' | 'speaking' | 'error';
