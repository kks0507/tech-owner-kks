import { useMemo, useRef, useEffect } from 'react';
import type { InboxMessage } from '../../types/index.js';

const AGENT_COLORS: Record<string, string> = {
  'ontology-architect': '#8b5cf6',
  'db-schema-designer': '#a78bfa',
  'business-logic-analyst': '#3b82f6',
  'edge-case-auditor': '#60a5fa',
  'solutions-architect': '#10b981',
  'api-designer': '#34d399',
};

const AGENT_LABELS: Record<string, string> = {
  'ontology-architect': '온톨로지 아키텍트',
  'db-schema-designer': 'DB 스키마 설계자',
  'business-logic-analyst': '비즈니스 로직 분석가',
  'edge-case-auditor': 'Edge Case 검증관',
  'solutions-architect': '솔루션 아키텍트',
  'api-designer': 'API 설계 전문가',
};

function MessageBubble({ msg }: { msg: InboxMessage }) {
  const color = AGENT_COLORS[msg.from] ?? '#6b7280';
  const label = AGENT_LABELS[msg.from] ?? msg.from;
  const time = new Date(msg.timestamp).toLocaleTimeString('ko-KR', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  if (msg.isSystem) {
    return (
      <div className="flex justify-center my-2">
        <span className="text-[10px] text-to-muted/50 bg-to-border/30 px-3 py-1 rounded-full">
          {msg.summary ?? msg.content.slice(0, 60)}
        </span>
      </div>
    );
  }

  const toLabel = AGENT_LABELS[msg.to] ?? msg.to;
  const truncated = msg.content.length > 300 ? msg.content.slice(0, 300) + '...' : msg.content;

  return (
    <div className="flex gap-3 py-2 group">
      <div
        className="w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center text-[10px] font-bold text-white mt-0.5"
        style={{ backgroundColor: color }}
      >
        {label[0]}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2 mb-1">
          <span className="text-xs font-semibold" style={{ color }}>{label}</span>
          <span className="text-[10px] text-to-muted">→ {toLabel}</span>
          <span className="text-[10px] text-to-muted/50 ml-auto opacity-0 group-hover:opacity-100 transition">{time}</span>
        </div>
        <div className="text-xs text-gray-300 leading-relaxed whitespace-pre-wrap break-words">
          {msg.summary ?? truncated}
        </div>
      </div>
    </div>
  );
}

export function MessageTimeline({ messages }: { messages: Record<string, InboxMessage[]> }) {
  const bottomRef = useRef<HTMLDivElement>(null);

  const sorted = useMemo(() => {
    const all: InboxMessage[] = [];
    for (const msgs of Object.values(messages)) all.push(...msgs);
    all.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
    return all;
  }, [messages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [sorted.length]);

  return (
    <div className="bg-to-surface border border-to-border rounded-xl flex flex-col h-full">
      <div className="px-6 py-4 border-b border-to-border">
        <h2 className="text-sm font-medium text-to-muted uppercase tracking-wider">Messages</h2>
        <span className="text-[10px] text-to-muted/50">{sorted.length}개 메시지</span>
      </div>
      <div className="flex-1 overflow-y-auto px-6 py-2 space-y-1">
        {sorted.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-sm text-to-muted/40">팀이 가동되면 메시지가 여기에 표시됩니다</p>
          </div>
        ) : (
          sorted.map((msg, i) => <MessageBubble key={msg.id ?? i} msg={msg} />)
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
