export type AgentStatus = 'active' | 'idle' | 'shutdown' | 'unknown';
export type PipelineStage = 'brainstorming' | 'pseudo-logic' | 'full-design' | 'ontology' | 'idle';

export interface AgentState {
  name: string;
  role: string;
  department: string;
  status: AgentStatus;
  lastMessageAt?: string;
  color: string;
}

export interface InboxMessage {
  id: string;
  from: string;
  to: string;
  content: string;
  timestamp: string;
  summary?: string;
  isSystem: boolean;
  systemType?: string;
}

export interface TeamConfig {
  team_name: string;
  description?: string;
  members: { name: string; agentId: string; agentType: string }[];
}

export interface TeamData {
  config: TeamConfig;
  messages: Record<string, InboxMessage[]>;
  agentStates: Record<string, AgentState>;
}

export interface AppState {
  teams: string[];
  teamData: Record<string, TeamData>;
  agentRoles: Record<string, { role: string; department: string; color: string }>;
  selectedTeam: string | null;
}
