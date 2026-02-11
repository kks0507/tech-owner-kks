export function Header({ connected, teamName }: { connected: boolean; teamName: string | null }) {
  return (
    <header className="h-14 border-b border-to-border bg-to-surface/80 backdrop-blur-sm flex items-center justify-between px-6 sticky top-0 z-50">
      <div className="flex items-center gap-3">
        <span className="text-lg">🏛️</span>
        <div>
          <h1 className="text-sm font-semibold text-gray-100">Technical Owner's Office</h1>
          {teamName && (
            <p className="text-[10px] text-to-muted">{teamName}</p>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2">
        <div className={`w-2 h-2 rounded-full ${connected ? 'bg-to-success animate-pulse' : 'bg-to-danger'}`} />
        <span className="text-[10px] text-to-muted">{connected ? 'Live' : 'Disconnected'}</span>
      </div>
    </header>
  );
}
