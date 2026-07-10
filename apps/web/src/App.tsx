import { useEffect, useState } from "react";
import { TeamsProvider, useTeams } from "./contexts/TeamsContext";
import { MessageThread } from "./components/MessageThread";
import { Composer } from "./components/Composer";
import { fetchMessageHistory } from "./services/api";
import { getSocket, type ChatMessage } from "./services/socket";
import "./App.css";

function ChatShell({ displayName, upn }: { displayName: string; upn?: string }) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    fetchMessageHistory()
      .then((history) => {
        if (!cancelled) setMessages(history);
      })
      .catch((err) => {
        if (!cancelled) setLoadError(err instanceof Error ? err.message : String(err));
      });

    const socket = getSocket();
    const onNewMessage = (message: ChatMessage) => {
      setMessages((prev) => [...prev, message]);
    };
    socket.on("message:new", onNewMessage);

    return () => {
      cancelled = true;
      socket.off("message:new", onNewMessage);
    };
  }, []);

  function handleSend(text: string) {
    getSocket().emit("message:send", { senderName: displayName, senderUpn: upn, text });
  }

  return (
    <div className="chat">
      {loadError && <div className="thread-error">Couldn't load history: {loadError}</div>}
      <MessageThread messages={messages} currentUserUpn={upn} />
      <Composer onSend={handleSend} />
    </div>
  );
}

function Shell() {
  const { status, context, theme, error } = useTeams();

  useEffect(() => {
    document.body.dataset.theme = theme;
  }, [theme]);

  if (status === "initializing") {
    return <div className="centered">Loading Teams context...</div>;
  }

  if (status === "error") {
    return (
      <div className="centered error">
        Failed to initialize Teams SDK: {error}
        <br />
        <small>If you're viewing this outside Microsoft Teams, that's expected.</small>
      </div>
    );
  }

  const user = context?.user;
  const displayName = user?.displayName || user?.userPrincipalName || "Unknown user";

  return (
    <div className="app">
      <header className="app-header">
        <span className="app-title">Team Chat</span>
        <span className="app-user">{displayName}</span>
      </header>
      <main className="app-main">
        <ChatShell displayName={displayName} upn={user?.userPrincipalName} />
      </main>
    </div>
  );
}

function App() {
  return (
    <TeamsProvider>
      <Shell />
    </TeamsProvider>
  );
}

export default App;
