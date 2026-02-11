/**
 * Pseudo code → Mermaid flowchart 자동 변환기
 * 한국어/영어 의사코드를 파싱하여 Mermaid flowchart 문법으로 변환
 */

interface FlowNode {
  id: string;
  label: string;
  type: 'process' | 'decision' | 'terminal' | 'io';
}

interface FlowEdge {
  from: string;
  to: string;
  label?: string;
}

// 한국어/영어 키워드 매핑
const KEYWORDS = {
  if: [/^IF\s+/i, /^만약\s+/, /^조건:\s*/],
  elseif: [/^ELSE\s*IF\s+/i, /^아니면\s+만약\s+/],
  else: [/^ELSE\s*$/i, /^ELSE:/i, /^아니면\s*[:：]?\s*$/],
  return: [/^RETURN\s+/i, /^반환\s+/, /^리턴\s+/],
  end: [/^END\s*$/i, /^종료\s*$/],
  assign: [/\s*[=←]\s*/],
  function: [/^(\w+)\s*\(/, /^([가-힣_]+)\s*\(/],
};

function detectLine(line: string): { type: string; content: string } {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith('//') || trimmed.startsWith('#')) {
    return { type: 'comment', content: trimmed };
  }
  for (const pat of KEYWORDS.if) {
    if (pat.test(trimmed)) return { type: 'if', content: trimmed.replace(pat, '').replace(/:$/, '') };
  }
  for (const pat of KEYWORDS.elseif) {
    if (pat.test(trimmed)) return { type: 'elseif', content: trimmed.replace(pat, '').replace(/:$/, '') };
  }
  for (const pat of KEYWORDS.else) {
    if (pat.test(trimmed)) return { type: 'else', content: '' };
  }
  for (const pat of KEYWORDS.return) {
    if (pat.test(trimmed)) return { type: 'return', content: trimmed.replace(pat, '') };
  }
  for (const pat of KEYWORDS.function) {
    const m = trimmed.match(pat);
    if (m && line.indexOf('(') < 30) return { type: 'function', content: trimmed };
  }
  return { type: 'process', content: trimmed };
}

let nodeCounter = 0;

function newId(): string {
  return `N${nodeCounter++}`;
}

export function pseudoToMermaid(pseudoCode: string): string {
  nodeCounter = 0;
  const lines = pseudoCode.split('\n').filter((l) => l.trim());
  const nodes: FlowNode[] = [];
  const edges: FlowEdge[] = [];

  const startId = newId();
  nodes.push({ id: startId, label: 'Start', type: 'terminal' });
  let prevId = startId;

  for (let i = 0; i < lines.length; i++) {
    const indent = lines[i].search(/\S/);
    const { type, content } = detectLine(lines[i]);

    if (type === 'comment') continue;

    if (type === 'function') {
      const id = newId();
      nodes.push({ id, label: content, type: 'io' });
      edges.push({ from: prevId, to: id });
      prevId = id;
      continue;
    }

    if (type === 'if') {
      const decId = newId();
      nodes.push({ id: decId, label: content, type: 'decision' });
      edges.push({ from: prevId, to: decId });

      // True branch - scan forward for indented lines
      const trueId = newId();
      let trueLabel = '';
      let j = i + 1;
      while (j < lines.length) {
        const nextIndent = lines[j].search(/\S/);
        const nextDetect = detectLine(lines[j]);
        if (nextIndent <= indent && nextDetect.type !== 'comment') break;
        if (nextDetect.type !== 'comment') {
          trueLabel += (trueLabel ? '\\n' : '') + lines[j].trim();
        }
        j++;
      }
      if (trueLabel) {
        nodes.push({ id: trueId, label: trueLabel.slice(0, 80), type: 'process' });
        edges.push({ from: decId, to: trueId, label: 'Yes' });
      }

      // False branch placeholder
      const falseId = newId();
      nodes.push({ id: falseId, label: '(continue)', type: 'process' });
      edges.push({ from: decId, to: falseId, label: 'No' });

      // Merge
      const mergeId = newId();
      nodes.push({ id: mergeId, label: '...', type: 'process' });
      if (trueLabel) edges.push({ from: trueId, to: mergeId });
      edges.push({ from: falseId, to: mergeId });

      prevId = mergeId;
      i = j - 1; // skip consumed lines
      continue;
    }

    if (type === 'return') {
      const id = newId();
      nodes.push({ id, label: `Return: ${content}`, type: 'terminal' });
      edges.push({ from: prevId, to: id });
      prevId = id;
      continue;
    }

    if (type === 'process') {
      const id = newId();
      nodes.push({ id, label: content.slice(0, 60), type: 'process' });
      edges.push({ from: prevId, to: id });
      prevId = id;
    }
  }

  // End node
  const endId = newId();
  nodes.push({ id: endId, label: 'End', type: 'terminal' });
  edges.push({ from: prevId, to: endId });

  // Generate Mermaid
  let mermaid = 'flowchart TD\n';
  for (const node of nodes) {
    const safeLabel = node.label.replace(/"/g, "'");
    switch (node.type) {
      case 'terminal':
        mermaid += `    ${node.id}([${safeLabel}])\n`;
        break;
      case 'decision':
        mermaid += `    ${node.id}{${safeLabel}}\n`;
        break;
      case 'io':
        mermaid += `    ${node.id}[/"${safeLabel}"\\]\n`;
        break;
      default:
        mermaid += `    ${node.id}["${safeLabel}"]\n`;
    }
  }
  for (const edge of edges) {
    if (edge.label) {
      mermaid += `    ${edge.from} -->|${edge.label}| ${edge.to}\n`;
    } else {
      mermaid += `    ${edge.from} --> ${edge.to}\n`;
    }
  }

  return mermaid;
}
