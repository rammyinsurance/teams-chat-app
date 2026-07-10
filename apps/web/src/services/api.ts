import type { ChatMessage } from "./socket";

export async function fetchMessageHistory(): Promise<ChatMessage[]> {
  const res = await fetch("/api/messages");
  if (!res.ok) {
    throw new Error(`Failed to load message history: ${res.status}`);
  }
  return res.json();
}
