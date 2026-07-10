import { useEffect, useRef } from "react";
import type { ChatMessage } from "../services/socket";

function formatTime(iso: string): string {
  return new Date(iso).toLocaleString([], {
    hour: "2-digit",
    minute: "2-digit",
    month: "short",
    day: "numeric",
  });
}

export function MessageThread({
  messages,
  currentUserUpn,
}: {
  messages: ChatMessage[];
  currentUserUpn?: string;
}) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "end" });
  }, [messages.length]);

  if (messages.length === 0) {
    return <div className="thread-empty">No messages yet. Say hello.</div>;
  }

  return (
    <div className="thread">
      {messages.map((m) => {
        const isMe = currentUserUpn && m.senderUpn === currentUserUpn;
        return (
          <div key={m.id} className={`msg ${isMe ? "me" : "other"}`}>
            {!isMe && <div className="msg-sender">{m.senderName}</div>}
            <div className="msg-text">{m.text}</div>
            <div className="msg-meta">{formatTime(m.createdAt)}</div>
          </div>
        );
      })}
      <div ref={bottomRef} />
    </div>
  );
}
