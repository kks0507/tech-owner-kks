import chokidar from 'chokidar';
import path from 'path';
import { EventEmitter } from 'events';
import { getTeamsDir } from './services/teamDiscovery.js';
import { parseInboxFile } from './services/messageParser.js';
import type { InboxMessage } from './types.js';

export class FileWatcher extends EventEmitter {
  private watcher: chokidar.FSWatcher | null = null;
  private messageCountCache = new Map<string, number>();
  private knownTeams = new Set<string>();
  private debounceTimers = new Map<string, ReturnType<typeof setTimeout>>();
  private teamsDir: string;

  constructor() {
    super();
    this.teamsDir = getTeamsDir();
  }

  start(): void {
    this.watcher = chokidar.watch(this.teamsDir, {
      ignoreInitial: false,
      persistent: true,
      depth: 3,
      awaitWriteFinish: { stabilityThreshold: 100, pollInterval: 50 },
    });

    this.watcher.on('add', (fp: string) => {
      if (this.isInboxFile(fp)) this.handleInboxChange(fp);
      if (this.isConfigFile(fp)) {
        const team = this.extractTeamDirName(fp);
        if (team && !this.knownTeams.has(team)) {
          this.knownTeams.add(team);
          this.emit('team:discovered', { teamDirName: team });
        }
      }
    });

    this.watcher.on('change', (fp: string) => {
      if (this.isInboxFile(fp)) this.handleInboxChange(fp);
    });

    this.watcher.on('unlink', (fp: string) => {
      if (this.isConfigFile(fp)) {
        const team = this.extractTeamDirName(fp);
        if (team && this.knownTeams.has(team)) {
          this.knownTeams.delete(team);
          this.emit('team:removed', { teamDirName: team });
        }
      }
    });
  }

  async stop(): Promise<void> {
    for (const timer of this.debounceTimers.values()) clearTimeout(timer);
    this.debounceTimers.clear();
    if (this.watcher) { await this.watcher.close(); this.watcher = null; }
  }

  private isInboxFile(fp: string): boolean {
    const rel = path.relative(this.teamsDir, fp);
    const segs = rel.split(path.sep);
    return segs.length === 3 && segs[1] === 'inboxes' && segs[2].endsWith('.json');
  }

  private isConfigFile(fp: string): boolean {
    const rel = path.relative(this.teamsDir, fp);
    const segs = rel.split(path.sep);
    return segs.length === 2 && segs[1] === 'config.json';
  }

  private handleInboxChange(fp: string): void {
    const existing = this.debounceTimers.get(fp);
    if (existing) clearTimeout(existing);
    this.debounceTimers.set(fp, setTimeout(() => {
      this.debounceTimers.delete(fp);
      this.processInboxChange(fp);
    }, 100));
  }

  private processInboxChange(fp: string): void {
    const team = this.extractTeamDirName(fp);
    const agent = this.extractAgentName(fp);
    if (!team || !agent) return;

    const msgs = parseInboxFile(fp);
    const prev = this.messageCountCache.get(fp) ?? 0;

    if (msgs.length > prev) {
      this.messageCountCache.set(fp, msgs.length);
      this.emit('messages:new', { teamName: team, agentName: agent, messages: msgs.slice(prev) });
    } else {
      this.messageCountCache.set(fp, msgs.length);
    }
  }

  private extractTeamDirName(fp: string): string | null {
    const segs = path.relative(this.teamsDir, fp).split(path.sep);
    return segs.length >= 1 ? segs[0] : null;
  }

  private extractAgentName(fp: string): string | null {
    const name = path.basename(fp, '.json');
    return name === 'config' ? null : name;
  }
}
