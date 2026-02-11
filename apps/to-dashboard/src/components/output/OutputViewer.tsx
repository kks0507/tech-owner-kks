import { useMemo, useEffect, useRef, useState } from 'react';
import type { InboxMessage } from '../../types/index.js';
import { pseudoToMermaid } from '../../lib/pseudoToMermaid.js';

interface OutputBlock {
  type: 'mermaid' | 'pseudocode' | 'table' | 'edgecase' | 'text';
  title: string;
  content: string;
  agent: string;
  timestamp: string;
  /** Auto-generated mermaid from pseudocode */
  generatedMermaid?: string;
}

function extractOutputs(messages: InboxMessage[]): OutputBlock[] {
  const blocks: OutputBlock[] = [];

  for (const msg of messages) {
    if (msg.isSystem) continue;
    const content = msg.content;

    // Mermaid diagrams
    const mermaidRegex = /```mermaid\n([\s\S]*?)```/g;
    let match;
    while ((match = mermaidRegex.exec(content)) !== null) {
      blocks.push({
        type: 'mermaid',
        title: 'Diagram',
        content: match[1].trim(),
        agent: msg.from,
        timestamp: msg.timestamp,
      });
    }

    // Pseudo code blocks
    const pseudoRegex = /```(?:pseudo|plaintext)?\n([\s\S]*?)```/g;
    while ((match = pseudoRegex.exec(content)) !== null) {
      if (!match[1].includes('mermaid')) {
        const text = match[1].trim();
        if (
          text.includes('IF ') || text.includes('RETURN ') ||
          text.includes('→') || text.includes('_처리') ||
          text.includes('만약') || text.includes('반환')
        ) {
          let generatedMermaid: string | undefined;
          try {
            generatedMermaid = pseudoToMermaid(text);
          } catch {
            // conversion failed — show text only
          }
          blocks.push({
            type: 'pseudocode',
            title: 'Pseudo Code',
            content: text,
            agent: msg.from,
            timestamp: msg.timestamp,
            generatedMermaid,
          });
        }
      }
    }

    // Edge Case reports
    if (content.includes('EC-') && (content.includes('심각도') || content.includes('Critical') || content.includes('방어 방법'))) {
      blocks.push({
        type: 'edgecase',
        title: 'Edge Case Report',
        content: content.slice(0, 2000),
        agent: msg.from,
        timestamp: msg.timestamp,
      });
    }

    // Markdown tables
    const tableRegex = /(\|[^\n]+\|\n\|[-| :]+\|\n(?:\|[^\n]+\|\n?)+)/g;
    while ((match = tableRegex.exec(content)) !== null) {
      blocks.push({
        type: 'table',
        title: 'Table',
        content: match[1].trim(),
        agent: msg.from,
        timestamp: msg.timestamp,
      });
    }
  }

  return blocks;
}

function MermaidRenderer({ chart }: { chart: string }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    import('mermaid').then((mod) => {
      if (cancelled || !containerRef.current) return;
      mod.default.initialize({ startOnLoad: false, theme: 'dark' });
      const id = `mermaid-${Math.random().toString(36).slice(2)}`;
      mod.default.render(id, chart).then(({ svg }) => {
        if (!cancelled && containerRef.current) {
          containerRef.current.innerHTML = svg;
        }
      }).catch(() => {
        if (containerRef.current) {
          containerRef.current.innerHTML = `<pre class="text-xs text-to-muted">${chart}</pre>`;
        }
      });
    });
    return () => { cancelled = true; };
  }, [chart]);

  return <div ref={containerRef} className="mermaid bg-to-bg/50 rounded-lg p-4 overflow-x-auto" />;
}

function PseudoCodeCard({ block }: { block: OutputBlock }) {
  const [showFlowchart, setShowFlowchart] = useState(!!block.generatedMermaid);

  return (
    <div className="p-4 space-y-3">
      {block.generatedMermaid && (
        <div className="flex items-center gap-2 mb-2">
          <button
            onClick={() => setShowFlowchart(false)}
            className={`text-[10px] px-2 py-1 rounded ${!showFlowchart ? 'bg-blue-500/30 text-blue-200' : 'bg-to-border/30 text-to-muted'}`}
          >
            Code
          </button>
          <button
            onClick={() => setShowFlowchart(true)}
            className={`text-[10px] px-2 py-1 rounded ${showFlowchart ? 'bg-purple-500/30 text-purple-200' : 'bg-to-border/30 text-to-muted'}`}
          >
            Flowchart
          </button>
        </div>
      )}
      {showFlowchart && block.generatedMermaid ? (
        <MermaidRenderer chart={block.generatedMermaid} />
      ) : (
        <pre className="text-xs text-gray-300 leading-relaxed whitespace-pre-wrap overflow-x-auto font-mono">
          {block.content}
        </pre>
      )}
    </div>
  );
}

function OutputCard({ block }: { block: OutputBlock }) {
  const typeStyles: Record<string, { badge: string; icon: string }> = {
    mermaid: { badge: 'bg-purple-500/20 text-purple-300', icon: '📊' },
    pseudocode: { badge: 'bg-blue-500/20 text-blue-300', icon: '📝' },
    edgecase: { badge: 'bg-red-500/20 text-red-300', icon: '⚠️' },
    table: { badge: 'bg-green-500/20 text-green-300', icon: '📋' },
    text: { badge: 'bg-gray-500/20 text-gray-300', icon: '📄' },
  };
  const style = typeStyles[block.type] ?? typeStyles.text;

  return (
    <div className="bg-to-bg/50 border border-to-border/50 rounded-lg overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-2 border-b border-to-border/50">
        <span>{style.icon}</span>
        <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${style.badge}`}>
          {block.type}
        </span>
        {block.generatedMermaid && (
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-500/10 text-purple-400">
            auto-visualized
          </span>
        )}
        <span className="text-[10px] text-to-muted ml-auto">{block.agent}</span>
      </div>
      {block.type === 'pseudocode' ? (
        <PseudoCodeCard block={block} />
      ) : block.type === 'mermaid' ? (
        <div className="p-4">
          <MermaidRenderer chart={block.content} />
        </div>
      ) : (
        <div className="p-4">
          <pre className="text-xs text-gray-300 leading-relaxed whitespace-pre-wrap overflow-x-auto font-mono">
            {block.content}
          </pre>
        </div>
      )}
    </div>
  );
}

export function OutputViewer({ messages }: { messages: Record<string, InboxMessage[]> }) {
  const allMessages = useMemo(() => {
    const all: InboxMessage[] = [];
    for (const msgs of Object.values(messages)) all.push(...msgs);
    all.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
    return all;
  }, [messages]);

  const outputs = useMemo(() => extractOutputs(allMessages), [allMessages]);

  return (
    <div className="bg-to-surface border border-to-border rounded-xl flex flex-col h-full">
      <div className="px-6 py-4 border-b border-to-border">
        <h2 className="text-sm font-medium text-to-muted uppercase tracking-wider">Outputs</h2>
        <span className="text-[10px] text-to-muted/50">{outputs.length}개 산출물</span>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {outputs.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-sm text-to-muted/40">산출물이 생성되면 여기에 렌더링됩니다</p>
          </div>
        ) : (
          outputs.map((block, i) => <OutputCard key={i} block={block} />)
        )}
      </div>
    </div>
  );
}
