import { useMemo } from 'react';
import type { InboxMessage } from '../../types/index.js';

interface Stage {
  id: string;
  label: string;
  icon: string;
  description: string;
}

const STAGES: Stage[] = [
  { id: 'brainstorming', label: '브레인스토밍', icon: '💡', description: '아이디어 탐색' },
  { id: 'pseudo-logic', label: 'Pseudo 로직', icon: '🔀', description: '논리 흐름 설계' },
  { id: 'full-design', label: '전체 설계', icon: '🏗️', description: 'DB/API/시스템' },
  { id: 'complete', label: '완료', icon: '✅', description: '산출물 확정' },
];

function detectStage(allMessages: InboxMessage[]): string {
  const contents = allMessages.map((m) => m.content.toLowerCase()).join(' ');
  if (contents.includes('erd') || contents.includes('api spec') || contents.includes('스키마'))
    return 'full-design';
  if (contents.includes('pseudo') || contents.includes('플로우') || contents.includes('의사코드') || contents.includes('상태 전이'))
    return 'pseudo-logic';
  if (contents.includes('브레인') || contents.includes('아이디어') || contents.includes('방향'))
    return 'brainstorming';
  if (allMessages.length > 0) return 'brainstorming';
  return 'idle';
}

export function PipelineTracker({ messages }: { messages: Record<string, InboxMessage[]> }) {
  const allMessages = useMemo(() => {
    const all: InboxMessage[] = [];
    for (const msgs of Object.values(messages)) all.push(...msgs);
    all.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
    return all;
  }, [messages]);

  const currentStage = detectStage(allMessages);
  const stageIdx = STAGES.findIndex((s) => s.id === currentStage);

  return (
    <div className="bg-to-surface border border-to-border rounded-xl p-6">
      <h2 className="text-sm font-medium text-to-muted mb-5 uppercase tracking-wider">Pipeline</h2>
      <div className="flex items-center gap-2">
        {STAGES.map((stage, i) => {
          const isActive = stage.id === currentStage;
          const isComplete = i < stageIdx;
          return (
            <div key={stage.id} className="flex items-center gap-2 flex-1">
              <div className="flex flex-col items-center flex-1">
                <div
                  className={`
                    w-12 h-12 rounded-full flex items-center justify-center text-xl
                    transition-all duration-500
                    ${isActive ? 'bg-to-accent ring-2 ring-to-accent/40 ring-offset-2 ring-offset-to-surface scale-110' : ''}
                    ${isComplete ? 'bg-to-success/20' : ''}
                    ${!isActive && !isComplete ? 'bg-to-border/50' : ''}
                  `}
                >
                  {stage.icon}
                </div>
                <span className={`text-xs mt-2 font-medium ${isActive ? 'text-to-accent' : isComplete ? 'text-to-success' : 'text-to-muted'}`}>
                  {stage.label}
                </span>
                <span className="text-[10px] text-to-muted/60">{stage.description}</span>
              </div>
              {i < STAGES.length - 1 && (
                <div className={`h-0.5 flex-1 min-w-[20px] rounded transition-colors ${isComplete ? 'bg-to-success' : 'bg-to-border'}`} />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
