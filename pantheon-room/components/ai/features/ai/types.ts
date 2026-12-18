export type Message = { role: 'user' | 'assistant' | 'system'; content: string };
export type AssistantState =
  | "idle"
  | "listening"
  | "thinking"
  | "speaking"
  | "error";

