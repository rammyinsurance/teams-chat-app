import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { app } from "@microsoft/teams-js";

interface TeamsState {
  status: "initializing" | "ready" | "error";
  context: app.Context | null;
  theme: string;
  error: string | null;
}

const TeamsStateContext = createContext<TeamsState>({
  status: "initializing",
  context: null,
  theme: "default",
  error: null,
});

export function TeamsProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<TeamsState>({
    status: "initializing",
    context: null,
    theme: "default",
    error: null,
  });

  useEffect(() => {
    let cancelled = false;

    app.initialize()
      .then(() => app.getContext())
      .then((context) => {
        if (cancelled) return;
        setState({
          status: "ready",
          context,
          theme: context.app.theme ?? "default",
          error: null,
        });
        app.registerOnThemeChangeHandler((theme) => {
          setState((prev) => ({ ...prev, theme }));
        });
      })
      .catch((err) => {
        if (cancelled) return;
        setState({
          status: "error",
          context: null,
          theme: "default",
          error: err instanceof Error ? err.message : String(err),
        });
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <TeamsStateContext.Provider value={state}>
      {children}
    </TeamsStateContext.Provider>
  );
}

export function useTeams() {
  return useContext(TeamsStateContext);
}
