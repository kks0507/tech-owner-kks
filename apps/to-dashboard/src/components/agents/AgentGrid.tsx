import type { AgentState } from '../../types/index.js';

const STATUS_STYLES: Record<string, { dot: string; bg: string; label: string }> = {
  active: { dot: 'bg-to-success animate-pulse', bg: 'border-to-success/30', label: '활성' },
  idle: { dot: 'bg-to-warning', bg: 'border-to-warning/30', label: '대기' },
  shutdown: { dot: 'bg-to-muted', bg: 'border-to-muted/30', label: '종료' },
  unknown: { dot: 'bg-to-border', bg: 'border-to-border', label: '대기중' },
};

const DEPT_ORDER = ['설계부', '로직부', '아키텍처부'];

function AgentCard({ agent }: { agent: AgentState }) {
  const style = STATUS_STYLES[agent.status] ?? STATUS_STYLES.unknown;
  const timeAgo = agent.lastMessageAt
    ? formatTimeAgo(new Date(agent.lastMessageAt))
    : '-';

  return (
    <div className={`bg-to-surface border ${style.bg} rounded-lg p-4 transition-all hover:bg-to-surface/80`}>
      <div className="flex items-start justify-between mb-3">
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold text-white"
          style={{ backgroundColor: agent.color }}
        >
          {agent.role[0]}
        </div>
        <div className="flex items-center gap-1.5">
          <div className={`w-2 h-2 rounded-full ${style.dot}`} />
          <span className="text-[10px] text-to-muted">{style.label}</span>
        </div>
      </div>
      <h3 className="text-sm font-semibold text-gray-100 mb-0.5">{agent.role}</h3>
      <p className="text-[11px] text-to-muted">{agent.department}</p>
      <p className="text-[10px] text-to-muted/60 mt-2">{timeAgo}</p>
    </div>
  );
}

function formatTimeAgo(date: Date): string {
  const diff = Date.now() - date.getTime();
  const sec = Math.floor(diff / 1000);
  if (sec < 60) return `${sec}초 전`;
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}분 전`;
  return `${Math.floor(min / 60)}시간 전`;
}

export function AgentGrid({ agents }: { agents: Record<string, AgentState> }) {
  const grouped = DEPT_ORDER.map((dept) => ({
    dept,
    members: Object.values(agents).filter((a) => a.department === dept),
  }));

  return (
    <div className="bg-to-surface border border-to-border rounded-xl p-6">
      <h2 className="text-sm font-medium text-to-muted mb-4 uppercase tracking-wider">Team</h2>
      <div className="space-y-4">
        {grouped.map(({ dept, members }) => (
          <div key={dept}>
            <h3 className="text-xs font-semibold text-to-muted/80 mb-2 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: members[0]?.color ?? '#666' }} />
              {dept}
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {members.map((agent) => (
                <AgentCard key={agent.name} agent={agent} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
