import { useCallback, useState, useRef, useEffect } from 'react';
import { useSSE } from './hooks/useSSE.js';
import { Header } from './components/layout/Header.js';
import { PipelineTracker } from './components/pipeline/PipelineTracker.js';
import { AgentGrid } from './components/agents/AgentGrid.js';
import { MessageTimeline } from './components/agents/MessageTimeline.js';
import { OutputViewer } from './components/output/OutputViewer.js';
import { generateWorkInstruction } from './lib/exportWorkInstruction.js';
import { generateSprintPlan, type SprintDuration } from './lib/exportSprintPlan.js';

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center h-[70vh] text-center px-4">
      <div className="text-6xl mb-6">🏛️</div>
      <h2 className="text-xl font-semibold text-gray-200 mb-2">Technical Owner's Office</h2>
      <p className="text-sm text-to-muted max-w-md mb-8">
        팀이 아직 가동되지 않았습니다.<br />
        Claude Code에서 <code className="bg-to-border/50 px-1.5 py-0.5 rounded text-to-accent text-xs">/to</code> 커맨드를 실행하면
        이 대시보드에 실시간으로 반영됩니다.
      </p>
      <div className="bg-to-surface border border-to-border rounded-lg p-4 text-left max-w-sm w-full">
        <p className="text-[10px] text-to-muted uppercase tracking-wider mb-3">사용 예시</p>
        <div className="space-y-2 text-xs text-gray-400 font-mono">
          <p><span className="text-to-accent">/to</span> 정산 시스템 기획해줘</p>
          <p><span className="text-to-accent">/to</span> 주문 취소 로직 정리해줘</p>
          <p><span className="text-to-accent">/to</span> 결제 시스템 설계해줘</p>
        </div>
      </div>
    </div>
  );
}

function ExportDropdown({
  onExportInstruction,
  onExportSprint,
}: {
  onExportInstruction: () => void;
  onExportSprint: (d: SprintDuration) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div ref={ref} className="relative shrink-0 mt-2">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 px-4 py-2 bg-to-accent/20 hover:bg-to-accent/30 text-to-accent border border-to-accent/30 rounded-lg text-sm transition-colors"
      >
        <span>📋</span>
        <span>문서 추출</span>
        <span className="text-[10px] ml-1">{open ? '▲' : '▼'}</span>
      </button>
      {open && (
        <div className="absolute right-0 top-full mt-1 w-64 bg-to-surface border border-to-border rounded-lg shadow-xl z-50 overflow-hidden">
          <button
            onClick={() => { onExportInstruction(); setOpen(false); }}
            className="w-full text-left px-4 py-3 hover:bg-to-border/30 transition-colors border-b border-to-border/50"
          >
            <div className="text-sm text-gray-200">작업지시서</div>
            <div className="text-[10px] text-to-muted">Work Instruction (기본)</div>
          </button>
          <button
            onClick={() => { onExportSprint('1week'); setOpen(false); }}
            className="w-full text-left px-4 py-3 hover:bg-to-border/30 transition-colors border-b border-to-border/50"
          >
            <div className="text-sm text-gray-200">1주 스프린트 지시서</div>
            <div className="text-[10px] text-to-muted">5-Day Sprint Schedule + QA Plan</div>
          </button>
          <button
            onClick={() => { onExportSprint('2week'); setOpen(false); }}
            className="w-full text-left px-4 py-3 hover:bg-to-border/30 transition-colors"
          >
            <div className="text-sm text-gray-200">2주 스프린트 지시서</div>
            <div className="text-[10px] text-to-muted">10-Day Sprint Schedule + QA Plan</div>
          </button>
        </div>
      )}
    </div>
  );
}

export default function App() {
  const { state, connected } = useSSE();
  const { selectedTeam, teamData } = state;
  const team = selectedTeam ? teamData[selectedTeam] : null;

  const downloadMd = useCallback((filename: string, content: string) => {
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }, []);

  const handleExportInstruction = useCallback(() => {
    if (!team) return;
    const mission = team.config.description ?? selectedTeam ?? 'Untitled';
    const instruction = generateWorkInstruction(mission, team.messages);
    downloadMd(`work-instruction-${instruction.generatedAt}.md`, instruction.markdown);
  }, [team, selectedTeam, downloadMd]);

  const handleExportSprint = useCallback(
    (duration: SprintDuration) => {
      if (!team) return;
      const mission = team.config.description ?? selectedTeam ?? 'Untitled';
      const plan = generateSprintPlan(mission, team.messages, duration);
      downloadMd(`sprint-plan-${duration}-${plan.generatedAt}.md`, plan.markdown);
    },
    [team, selectedTeam, downloadMd],
  );

  return (
    <div className="min-h-screen bg-to-bg">
      <Header connected={connected} teamName={team?.config.description ?? selectedTeam} />

      {!team ? (
        <EmptyState />
      ) : (
        <div className="p-4 space-y-4">
          {/* Pipeline Tracker + Export Button */}
          <div className="flex items-start gap-4">
            <div className="flex-1">
              <PipelineTracker messages={team.messages} />
            </div>
            <ExportDropdown
              onExportInstruction={handleExportInstruction}
              onExportSprint={handleExportSprint}
            />
          </div>

          {/* Main 3-column layout */}
          <div className="grid grid-cols-12 gap-4" style={{ height: 'calc(100vh - 220px)' }}>
            {/* Left: Agent Grid */}
            <div className="col-span-3 overflow-y-auto">
              <AgentGrid agents={team.agentStates} />
            </div>

            {/* Center: Message Timeline */}
            <div className="col-span-5">
              <MessageTimeline messages={team.messages} />
            </div>

            {/* Right: Output Viewer */}
            <div className="col-span-4">
              <OutputViewer messages={team.messages} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
