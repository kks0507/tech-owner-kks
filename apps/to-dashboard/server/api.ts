import type { IncomingMessage, ServerResponse } from 'http';
import fs from 'fs';
import path from 'path';
import { discoverTeams, getTeamConfig, getTeamsDir } from './services/teamDiscovery.js';
import { parseInboxFile } from './services/messageParser.js';
import type { InboxMessage, AgentState, AgentStatus, TeamConfig } from './types.js';

const AGENT_ROLES: Record<string, { role: string; department: string; color: string }> = {
  'ontology-architect':      { role: '온톨로지 아키텍트',    department: '설계부', color: '#8b5cf6' },
  'db-schema-designer':      { role: 'DB 스키마 설계자',     department: '설계부', color: '#a78bfa' },
  'business-logic-analyst':  { role: '비즈니스 로직 분석가',  department: '로직부', color: '#3b82f6' },
  'edge-case-auditor':       { role: 'Edge Case 검증관',    department: '로직부', color: '#60a5fa' },
  'solutions-architect':     { role: '솔루션 아키텍트',      department: '아키텍처부', color: '#10b981' },
  'api-designer':            { role: 'API 설계 전문가',     department: '아키텍처부', color: '#34d399' },
};

function readTeamInboxes(teamDirName: string): Record<string, InboxMessage[]> {
  const inboxDir = path.join(getTeamsDir(), teamDirName, 'inboxes');
  const result: Record<string, InboxMessage[]> = {};
  let files: string[];
  try { files = fs.readdirSync(inboxDir); } catch { return result; }
  for (const file of files) {
    if (!file.endsWith('.json')) continue;
    result[path.basename(file, '.json')] = parseInboxFile(path.join(inboxDir, file));
  }
  return result;
}

function inferAgentState(name: string, messagesMap: Record<string, InboxMessage[]>): AgentState {
  const meta = AGENT_ROLES[name] ?? { role: name, department: 'unknown', color: '#6b7280' };
  let status: AgentStatus = 'unknown';
  let lastMessageAt: string | undefined;

  const all: InboxMessage[] = [];
  for (const msgs of Object.values(messagesMap)) {
    for (const m of msgs) {
      if (m.from === name || m.to === name) all.push(m);
    }
  }
  all.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  if (all.length > 0) {
    lastMessageAt = all[0].timestamp;
    for (const msg of all) {
      if (!msg.isSystem) { status = 'active'; break; }
      if (msg.systemType === 'idle_notification' && msg.from === name) { status = 'idle'; break; }
      if (msg.systemType === 'shutdown_response' && msg.from === name) {
        status = msg.parsedContent?.approve ? 'shutdown' : 'active'; break;
      }
      status = 'active'; break;
    }
  }

  return { name, role: meta.role, department: meta.department, status, lastMessageAt, color: meta.color };
}

export function getFullState() {
  const teams = discoverTeams();
  const teamNames: string[] = [];
  const teamData: Record<string, {
    config: TeamConfig;
    messages: Record<string, InboxMessage[]>;
    agentStates: Record<string, AgentState>;
  }> = {};

  for (const [dirName, config] of teams) {
    teamNames.push(dirName);
    const messages = readTeamInboxes(dirName);
    const agentStates: Record<string, AgentState> = {};
    for (const member of config.members) {
      agentStates[member.name] = inferAgentState(member.name, messages);
    }
    teamData[dirName] = { config, messages, agentStates };
  }

  return { teams: teamNames, teamData, agentRoles: AGENT_ROLES };
}

function sendJson(res: ServerResponse, status: number, data: unknown): void {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
}

export function handleTeamsApi(req: IncomingMessage, res: ServerResponse, next: () => void): void {
  if (req.method !== 'GET') { next(); return; }
  const segments = (req.url ?? '').split('?')[0].replace(/^\/api\/?/, '').split('/').filter(Boolean);

  try {
    if (segments[0] === 'health') {
      sendJson(res, 200, { status: 'ok', timestamp: new Date().toISOString() });
      return;
    }
    if (segments[0] === 'teams' && segments.length === 1) {
      const teams = discoverTeams();
      sendJson(res, 200, { teams: teams.map(([name, config]) => ({ name, config })) });
      return;
    }
    if (segments[0] === 'teams' && segments.length === 2) {
      const config = getTeamConfig(segments[1]);
      if (!config) { sendJson(res, 404, { error: 'Team not found' }); return; }
      const messages = readTeamInboxes(segments[1]);
      const agentStates: Record<string, AgentState> = {};
      for (const m of config.members) agentStates[m.name] = inferAgentState(m.name, messages);
      sendJson(res, 200, { name: segments[1], config, messages, agentStates });
      return;
    }
    next();
  } catch (err) {
    console.error('[api] Error:', err);
    sendJson(res, 500, { error: 'Internal server error' });
  }
}
