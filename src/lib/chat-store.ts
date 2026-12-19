import { useSyncExternalStore } from "react";

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  parts: { type: "text"; text: string }[];
};

// The conversation is deliberately never saved: it lives in memory for this visit
// only, so it survives moving between tools but is gone on reload.
const none: ChatMessage[] = [];
let messages: ChatMessage[] = none;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useChatMessages(): ChatMessage[] {
  return useSyncExternalStore(
    subscribe,
    () => messages,
    () => none,
  );
}

export function getChatMessages(): ChatMessage[] {
  return messages;
}

export function setChatMessages(next: ChatMessage[]) {
  messages = next;
  listeners.forEach((listener) => listener());
}

export function messageText(message: ChatMessage): string {
  return message.parts.map((part) => part.text).join("");
}

export function newMessage(role: ChatMessage["role"], text: string): ChatMessage {
  return { id: crypto.randomUUID(), role, parts: [{ type: "text", text }] };
}
