export type Role = "user" | "assistant";

export interface Message {
  role: Role;
  content: string;
}

export const INITIAL_MESSAGE: Message = {
  role: "assistant",
  content:
    "Olá! Sou a 21, assistente da 21 Robots. Vi que você chegou aqui — o que te trouxe?",
};

export const MAX_HISTORY_MESSAGES = 20;

export function trimHistory(messages: Message[]): Message[] {
  if (messages.length <= MAX_HISTORY_MESSAGES) return messages;
  // Always keep the first message (context) + most recent ones
  return messages.slice(messages.length - MAX_HISTORY_MESSAGES);
}
