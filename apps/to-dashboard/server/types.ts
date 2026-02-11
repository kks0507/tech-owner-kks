export interface TeamMember {
  name: string;
  agentId: string;
  agentType: string;
}

export interface TeamConfig {
  team_name: string;
  name?: string;
  description?: string;
  members: TeamMember[];
}

export interface InboxMessage {
  id: string;
  from: string;
  to: string;
  content: string;
  timestamp: string;
  color?: string;
  summary?: string;
  isSystem: boolean;
  systemType?: string;
  parsedContent?: Record<string, unknown>;
}

export type AgentStatus = 'active' | 'idle' | 'shutdown' | 'unknown';

export interface AgentState {
  name: string;
  role: string;
  department: string;
  status: AgentStatus;
  lastMessageAt?: string;
  color: string;
}

export type PipelineStage = 'brainstorming' | 'pseudo-logic' | 'full-design' | 'ontology' | 'idle';

export interface PipelineState {
  currentStage: PipelineStage;
  completedStages: PipelineStage[];
  outputs: Record<PipelineStage, string | null>;
}
