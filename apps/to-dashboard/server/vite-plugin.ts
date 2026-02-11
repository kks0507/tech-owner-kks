import type { Plugin } from 'vite';
import type { ServerResponse } from 'http';
import { FileWatcher } from './watcher.js';
import { handleTeamsApi, getFullState } from './api.js';

export function dashboardApiPlugin(): Plugin {
  let watcher: FileWatcher;
  const sseClients = new Set<ServerResponse>();

  function broadcast(event: { type: string; payload: unknown }): void {
    const data = `data: ${JSON.stringify(event)}\n\n`;
    for (const client of sseClients) {
      try { client.write(data); } catch { sseClients.delete(client); }
    }
  }

  return {
    name: 'to-dashboard-api',
    configureServer(server) {
      watcher = new FileWatcher();

      // SSE endpoint
      server.middlewares.use((req, res, next) => {
        if (req.url !== '/sse') { next(); return; }
        res.writeHead(200, {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          Connection: 'keep-alive',
        });
        sseClients.add(res);
        try {
          const state = getFullState();
          res.write(`data: ${JSON.stringify({ type: 'initial:state', payload: state })}\n\n`);
        } catch (err) {
          console.error('[sse] Initial state error:', err);
        }
        req.on('close', () => { sseClients.delete(res); });
      });

      server.middlewares.use('/api', handleTeamsApi);

      watcher.on('messages:new', (data) => {
        broadcast({ type: 'messages:new', payload: data });
      });
      watcher.on('team:discovered', (data) => {
        broadcast({ type: 'team:discovered', payload: data });
      });
      watcher.on('team:removed', (data) => {
        broadcast({ type: 'team:removed', payload: data });
      });

      watcher.start();
      console.log('[to-dashboard] SSE + API + file watcher started');

      server.httpServer?.on('close', () => {
        watcher.stop();
        for (const c of sseClients) { try { c.end(); } catch {} }
        sseClients.clear();
      });
    },
  };
}
