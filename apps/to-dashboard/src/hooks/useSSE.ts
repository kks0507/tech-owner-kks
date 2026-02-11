import { useEffect, useRef, useCallback, useState } from 'react';
import type { AppState, InboxMessage } from '../types/index.js';

export function useSSE() {
  const [state, setState] = useState<AppState>({
    teams: [],
    teamData: {},
    agentRoles: {},
    selectedTeam: null,
  });
  const [connected, setConnected] = useState(false);
  const esRef = useRef<EventSource | null>(null);

  const connect = useCallback(() => {
    if (esRef.current) esRef.current.close();

    const es = new EventSource('/sse');
    esRef.current = es;

    es.onopen = () => setConnected(true);

    es.onmessage = (event) => {
      try {
        const { type, payload } = JSON.parse(event.data);

        if (type === 'initial:state') {
          setState((prev) => ({
            ...prev,
            teams: payload.teams,
            teamData: payload.teamData,
            agentRoles: payload.agentRoles ?? {},
            selectedTeam: prev.selectedTeam ?? payload.teams[0] ?? null,
          }));
        }

        if (type === 'messages:new') {
          const { teamName, agentName, messages } = payload as {
            teamName: string;
            agentName: string;
            messages: InboxMessage[];
          };
          setState((prev) => {
            const td = prev.teamData[teamName];
            if (!td) return prev;
            const existing = td.messages[agentName] ?? [];
            return {
              ...prev,
              teamData: {
                ...prev.teamData,
                [teamName]: {
                  ...td,
                  messages: {
                    ...td.messages,
                    [agentName]: [...existing, ...messages],
                  },
                },
              },
            };
          });
        }

        if (type === 'team:discovered') {
          // Refetch full state
          fetch('/api/teams')
            .then((r) => r.json())
            .then(() => {
              // Reconnect to get fresh state
              es.close();
              setTimeout(connect, 500);
            });
        }
      } catch (err) {
        console.error('[sse] Parse error:', err);
      }
    };

    es.onerror = () => {
      setConnected(false);
      es.close();
      setTimeout(connect, 3000);
    };
  }, []);

  useEffect(() => {
    connect();
    return () => { esRef.current?.close(); };
  }, [connect]);

  const selectTeam = useCallback((name: string) => {
    setState((prev) => ({ ...prev, selectedTeam: name }));
  }, []);

  return { state, connected, selectTeam };
}
