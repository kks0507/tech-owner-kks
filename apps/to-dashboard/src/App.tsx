import { useSSE } from './hooks/useSSE.js';
import { Header } from './components/layout/Header.js';
import { PipelineTracker } from './components/pipeline/PipelineTracker.js';
import { AgentGrid } from './components/agents/AgentGrid.js';
import { MessageTimeline } from './components/agents/MessageTimeline.js';
import { OutputViewer } from './components/output/OutputViewer.js';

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

export default function App() {
  const { state, connected } = useSSE();
  const { selectedTeam, teamData } = state;
  const team = selectedTeam ? teamData[selectedTeam] : null;

  return (
    <div className="min-h-screen bg-to-bg">
      <Header connected={connected} teamName={team?.config.description ?? selectedTeam} />

      {!team ? (
        <EmptyState />
      ) : (
        <div className="p-4 space-y-4">
          {/* Pipeline Tracker */}
          <PipelineTracker messages={team.messages} />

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
