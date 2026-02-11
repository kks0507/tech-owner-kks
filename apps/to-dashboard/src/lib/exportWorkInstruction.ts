/**
 * 작업지시서 추출 (Developer Handoff Document)
 * 에이전트 산출물을 개발자에게 전달할 수 있는 구조화된 문서로 변환
 */

import type { InboxMessage } from '../types/index.js';

export interface WorkInstruction {
  title: string;
  generatedAt: string;
  sections: {
    overview: string;
    pseudoLogic: string[];
    flowcharts: string[];
    businessRules: string[];
    edgeCases: string[];
    dataSchema: string[];
    apiSpecs: string[];
    constraints: string[];
  };
  markdown: string;
}

export function generateWorkInstruction(
  mission: string,
  messages: Record<string, InboxMessage[]>,
): WorkInstruction {
  const allMessages: InboxMessage[] = [];
  for (const msgs of Object.values(messages)) allMessages.push(...msgs);
  allMessages.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

  const sections = {
    overview: '',
    pseudoLogic: [] as string[],
    flowcharts: [] as string[],
    businessRules: [] as string[],
    edgeCases: [] as string[],
    dataSchema: [] as string[],
    apiSpecs: [] as string[],
    constraints: [] as string[],
  };

  for (const msg of allMessages) {
    if (msg.isSystem) continue;
    const c = msg.content;

    // Pseudo code
    const pseudoRegex = /```(?:pseudo|plaintext)?\n([\s\S]*?)```/g;
    let m;
    while ((m = pseudoRegex.exec(c)) !== null) {
      const text = m[1].trim();
      if (text.includes('IF ') || text.includes('RETURN ') || text.includes('만약') || text.includes('반환')) {
        sections.pseudoLogic.push(text);
      }
    }

    // Mermaid flowcharts
    const mermaidRegex = /```mermaid\n([\s\S]*?)```/g;
    while ((m = mermaidRegex.exec(c)) !== null) {
      sections.flowcharts.push(m[1].trim());
    }

    // Business rules tables
    const tableRegex = /(\|[^\n]*\|\n\|[-| :]+\|\n(?:\|[^\n]*\|\n?)+)/g;
    while ((m = tableRegex.exec(c)) !== null) {
      sections.businessRules.push(m[1].trim());
    }

    // Edge cases
    if (c.includes('EC-')) {
      const ecRegex = /EC-\d+[:\s].*(?:\n(?!\n).*?)*/g;
      while ((m = ecRegex.exec(c)) !== null) {
        sections.edgeCases.push(m[0].trim());
      }
    }

    // Schema / ERD mentions
    if (c.match(/CREATE TABLE|PRIMARY KEY|FOREIGN KEY|work_id|concept_id/i) ||
        c.match(/테이블|스키마|컬럼|인덱스/)) {
      const schemaBlock = c.match(/```(?:sql)?\n([\s\S]*?)```/g);
      if (schemaBlock) {
        for (const block of schemaBlock) {
          sections.dataSchema.push(block.replace(/```(?:sql)?\n?/g, '').trim());
        }
      }
    }

    // API specs
    if (c.match(/(?:GET|POST|PUT|DELETE|PATCH)\s+\/api/i) || c.includes('endpoint')) {
      const apiBlock = c.match(/```(?:yaml|json)?\n([\s\S]*?)```/g);
      if (apiBlock) {
        for (const block of apiBlock) {
          sections.apiSpecs.push(block.replace(/```(?:yaml|json)?\n?/g, '').trim());
        }
      }
    }

    // Constraints
    if (c.includes('Constraint') || c.includes('제약') || c.includes('금지')) {
      const lines = c.split('\n').filter((l) =>
        l.match(/[-*]\s+(?:Constraint|제약|금지|반드시|절대|필수)/i),
      );
      sections.constraints.push(...lines.map((l) => l.replace(/^[-*]\s+/, '').trim()));
    }
  }

  sections.overview = mission;

  // Generate markdown
  const now = new Date().toISOString().split('T')[0];
  let md = `# 작업지시서 (Developer Work Instruction)\n\n`;
  md += `> Generated: ${now}\n`;
  md += `> Source: Technical Owner's Office\n\n`;
  md += `---\n\n`;

  md += `## 1. 개요 (Overview)\n\n${mission}\n\n`;

  if (sections.pseudoLogic.length > 0) {
    md += `## 2. Pseudo Logic\n\n`;
    md += `아래 논리 로직을 기반으로 구현하세요. 로직의 순서와 분기는 반드시 준수해야 합니다.\n\n`;
    for (const pl of sections.pseudoLogic) {
      md += '```\n' + pl + '\n```\n\n';
    }
  }

  if (sections.flowcharts.length > 0) {
    md += `## 3. 플로우차트 (Flowchart)\n\n`;
    for (const fc of sections.flowcharts) {
      md += '```mermaid\n' + fc + '\n```\n\n';
    }
  }

  if (sections.businessRules.length > 0) {
    md += `## 4. 비즈니스 규칙 (Business Rules)\n\n`;
    md += `아래 규칙은 반드시 구현에 반영되어야 합니다.\n\n`;
    for (const br of sections.businessRules) {
      md += br + '\n\n';
    }
  }

  if (sections.edgeCases.length > 0) {
    md += `## 5. Edge Cases\n\n`;
    md += `아래 예외 상황에 대한 처리가 반드시 포함되어야 합니다.\n\n`;
    for (const ec of sections.edgeCases) {
      md += `- ${ec}\n`;
    }
    md += '\n';
  }

  if (sections.dataSchema.length > 0) {
    md += `## 6. 데이터 스키마 (Data Schema)\n\n`;
    for (const ds of sections.dataSchema) {
      md += '```sql\n' + ds + '\n```\n\n';
    }
  }

  if (sections.apiSpecs.length > 0) {
    md += `## 7. API 명세 (API Specification)\n\n`;
    for (const api of sections.apiSpecs) {
      md += '```yaml\n' + api + '\n```\n\n';
    }
  }

  if (sections.constraints.length > 0) {
    md += `## 8. 제약 조건 (Constraints)\n\n`;
    md += `아래 제약 조건은 구현의 자유도 범위를 정의합니다.\n`;
    md += `"Don't break the logic, but make the code beautiful."\n\n`;
    for (const con of sections.constraints) {
      md += `- ${con}\n`;
    }
    md += '\n';
  }

  md += `---\n\n`;
  md += `## 구현 자율성 (Implementation Freedom)\n\n`;
  md += `위 제약 조건과 로직을 준수하는 한, 아래 영역은 개발팀의 자율에 맡깁니다:\n\n`;
  md += `- Tech Stack 선택 (라이브러리, 프레임워크)\n`;
  md += `- 코드 구조 및 패턴\n`;
  md += `- 성능 최적화 방식\n`;
  md += `- CI/CD 파이프라인 구성\n`;
  md += `- 리팩토링 전략\n`;

  return {
    title: mission,
    generatedAt: now,
    sections,
    markdown: md,
  };
}
