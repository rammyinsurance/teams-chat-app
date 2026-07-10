import { useEffect } from "react";
import { TeamsProvider, useTeams } from "./contexts/TeamsContext";
import "./App.css";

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
        <p>Signed in as <strong>{displayName}</strong></p>
        <p className="muted">{user?.userPrincipalName}</p>
        <p className="muted">Roster and real-time chat land in the next build phases.</p>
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
