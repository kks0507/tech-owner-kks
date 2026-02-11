/**
 * Sprint Development Schedule & QA Execution Plan Generator
 *
 * 에이전트 산출물을 1주(5일) 또는 2주(10일) 스프린트 개발 일정 +
 * QA 실행 계획서로 변환한다.
 *
 * 템플릿 기반: Emax System Mall 2-Week Sprint Development Schedule & QA Execution Plan
 */

import type { InboxMessage } from '../types/index.js';

export type SprintDuration = '1week' | '2week';

export interface SprintPlan {
  title: string;
  generatedAt: string;
  duration: SprintDuration;
  totalDays: number;
  markdown: string;
}

/* ------------------------------------------------------------------ */
/*  Section extractors (reused patterns from exportWorkInstruction)    */
/* ------------------------------------------------------------------ */

interface ExtractedSections {
  overview: string;
  pseudoLogic: string[];
  flowcharts: string[];
  businessRules: string[];
  edgeCases: string[];
  dataSchema: string[];
  apiSpecs: string[];
  constraints: string[];
  apiEndpoints: string[];
}

function extractSections(
  mission: string,
  messages: Record<string, InboxMessage[]>,
): ExtractedSections {
  const all: InboxMessage[] = [];
  for (const msgs of Object.values(messages)) all.push(...msgs);
  all.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

  const s: ExtractedSections = {
    overview: mission,
    pseudoLogic: [],
    flowcharts: [],
    businessRules: [],
    edgeCases: [],
    dataSchema: [],
    apiSpecs: [],
    constraints: [],
    apiEndpoints: [],
  };

  for (const msg of all) {
    if (msg.isSystem) continue;
    const c = msg.content;
    let m;

    // Pseudo code
    const pseudoRe = /```(?:pseudo|plaintext)?\n([\s\S]*?)```/g;
    while ((m = pseudoRe.exec(c)) !== null) {
      const t = m[1].trim();
      if (t.includes('IF ') || t.includes('RETURN ') || t.includes('만약') || t.includes('반환')) {
        s.pseudoLogic.push(t);
      }
    }

    // Mermaid
    const mermaidRe = /```mermaid\n([\s\S]*?)```/g;
    while ((m = mermaidRe.exec(c)) !== null) s.flowcharts.push(m[1].trim());

    // Tables → business rules
    const tableRe = /(\|[^\n]*\|\n\|[-| :]+\|\n(?:\|[^\n]*\|\n?)+)/g;
    while ((m = tableRe.exec(c)) !== null) s.businessRules.push(m[1].trim());

    // Edge cases
    if (c.includes('EC-')) {
      const ecRe = /EC-\d+[:\s].*(?:\n(?!\n).*?)*/g;
      while ((m = ecRe.exec(c)) !== null) s.edgeCases.push(m[0].trim());
    }

    // Schema
    if (
      c.match(/CREATE TABLE|PRIMARY KEY|FOREIGN KEY|work_id|concept_id/i) ||
      c.match(/테이블|스키마|컬럼|인덱스/)
    ) {
      const blocks = c.match(/```(?:sql)?\n([\s\S]*?)```/g);
      if (blocks) {
        for (const b of blocks) s.dataSchema.push(b.replace(/```(?:sql)?\n?/g, '').trim());
      }
    }

    // API specs
    if (c.match(/(?:GET|POST|PUT|DELETE|PATCH)\s+\/api/i) || c.includes('endpoint')) {
      const blocks = c.match(/```(?:yaml|json)?\n([\s\S]*?)```/g);
      if (blocks) {
        for (const b of blocks) s.apiSpecs.push(b.replace(/```(?:yaml|json)?\n?/g, '').trim());
      }
    }

    // Individual API endpoint lines
    const epRe = /(?:GET|POST|PUT|DELETE|PATCH)\s+\/api\/[^\s]*/gi;
    while ((m = epRe.exec(c)) !== null) {
      const ep = m[0].trim();
      if (!s.apiEndpoints.includes(ep)) s.apiEndpoints.push(ep);
    }

    // Constraints
    if (c.includes('Constraint') || c.includes('제약') || c.includes('금지')) {
      const lines = c
        .split('\n')
        .filter((l) => l.match(/[-*]\s+(?:Constraint|제약|금지|반드시|절대|필수)/i));
      s.constraints.push(...lines.map((l) => l.replace(/^[-*]\s+/, '').trim()));
    }
  }

  return s;
}

/* ------------------------------------------------------------------ */
/*  Day schedule builder                                               */
/* ------------------------------------------------------------------ */

interface DayPlan {
  day: number;
  title: string;
  goal: string;
  tasks: string[];
  qaCheckpoint: string;
}

function buildDayPlans(sec: ExtractedSections, totalDays: number): DayPlan[] {
  const days: DayPlan[] = [];

  // Day 1: always kickoff
  days.push({
    day: 1,
    title: 'Kickoff / Contract Decisions / Environment Freeze',
    goal: 'Lock decisions that are expensive to change later.',
    tasks: [
      'Resolve any data model inconsistencies identified in the contract baseline',
      'Finalize server-side business rule enforcement strategy',
      'Unify authentication token storage policy',
      'Define seed data strategy for QA (accounts, test data, environments)',
      ...(sec.dataSchema.length > 0
        ? ['Review and confirm DB schema contract (see Section 3.1)']
        : []),
      ...(sec.apiEndpoints.length > 0
        ? ['Review and confirm API contract (see Section 3.2)']
        : []),
    ],
    qaCheckpoint:
      'Deliverable: A one-page "Contract Decisions" note covering data model, business rules, auth strategy, and caching/revalidation policy.',
  });

  // Last day: always regression
  const lastDay: DayPlan = {
    day: totalDays,
    title: 'Full Regression / Bug Fixing / Release Candidate',
    goal: 'All P0 scenarios pass. Release candidate ready.',
    tasks: [
      'Execute full regression focusing on P0 scenarios (see Section 6)',
      'Fix all P0 defects; close or formally defer P2/P3',
      'Release candidate build + release notes + final validation',
      'Produce P0 checklist results with evidence (screenshots/videos/logs)',
      'Document where each critical business rule is enforced',
    ],
    qaCheckpoint:
      'Full regression pass. All P0 = green. Release candidate tagged.',
  };

  // Distribute work across middle days (Day 2 ~ Day N-1)
  const middleDays = totalDays - 2;
  if (middleDays <= 0) {
    days.push(lastDay);
    return days;
  }

  // Collect work items to distribute
  const workItems: { category: string; label: string; detail: string }[] = [];

  // From pseudo logic — each pseudo block becomes a feature slice
  for (let i = 0; i < sec.pseudoLogic.length; i++) {
    const firstLine = sec.pseudoLogic[i].split('\n')[0].trim();
    workItems.push({
      category: 'feature',
      label: `Implement logic: ${firstLine.slice(0, 60)}`,
      detail: sec.pseudoLogic[i],
    });
  }

  // From API endpoints — group into CRUD sets
  const apiGroups = new Map<string, string[]>();
  for (const ep of sec.apiEndpoints) {
    const parts = ep.replace(/^(?:GET|POST|PUT|DELETE|PATCH)\s+/i, '').split('/');
    const resource = parts.slice(0, 4).join('/');
    if (!apiGroups.has(resource)) apiGroups.set(resource, []);
    apiGroups.get(resource)!.push(ep);
  }
  for (const [resource, endpoints] of apiGroups) {
    workItems.push({
      category: 'api',
      label: `Integrate API: ${resource}`,
      detail: endpoints.join('\n'),
    });
  }

  // From data schema — each CREATE TABLE is a setup task
  for (const schema of sec.dataSchema) {
    const tableMatch = schema.match(/CREATE TABLE\s+(\w+)/i);
    const name = tableMatch ? tableMatch[1] : 'schema';
    workItems.push({
      category: 'data',
      label: `Set up data layer: ${name}`,
      detail: schema,
    });
  }

  // If no specific work items extracted, create generic vertical slices
  if (workItems.length === 0) {
    const sliceLabels =
      totalDays <= 5
        ? [
            'Core data model + authentication setup',
            'Primary feature CRUD implementation',
            'Business rule enforcement + edge case handling',
          ]
        : [
            'Core data model + authentication setup',
            'Primary entity CRUD (Backend)',
            'Primary entity CRUD (Frontend integration)',
            'Secondary entity CRUD + relationships',
            'Business rule enforcement layer',
            'Edge case handling + validation',
            'User-facing flow: end-to-end vertical slice',
            'Admin operations + management features',
          ];
    for (const label of sliceLabels) {
      workItems.push({ category: 'generic', label, detail: '' });
    }
  }

  // Distribute work items across middle days
  const itemsPerDay = Math.max(1, Math.ceil(workItems.length / middleDays));

  for (let d = 0; d < middleDays; d++) {
    const dayNum = d + 2;
    const start = d * itemsPerDay;
    const chunk = workItems.slice(start, start + itemsPerDay);

    if (chunk.length === 0) {
      // Extra day — use for integration / QA
      days.push({
        day: dayNum,
        title: `Integration Testing & Bug Fixes`,
        goal: 'Stabilize features built so far.',
        tasks: [
          'Run integration tests on all completed features',
          'Fix defects found in previous days',
          'Ensure Admin changes propagate correctly to User-facing side',
        ],
        qaCheckpoint: `Smoke test all completed features. Verify end-to-end data flow.`,
      });
      continue;
    }

    const categories = [...new Set(chunk.map((c) => c.category))];
    const titleParts = chunk.map((c) => c.label.replace(/^(Implement logic|Integrate API|Set up data layer): /, ''));
    const title = titleParts.length <= 2
      ? titleParts.join(' + ')
      : `${titleParts[0]} + ${titleParts.length - 1} more items`;

    days.push({
      day: dayNum,
      title: title.slice(0, 80),
      goal: `Complete vertical slice: ${categories.join(', ')} layer.`,
      tasks: chunk.map((c) => c.label),
      qaCheckpoint: `Smoke test: verify ${chunk.length} feature(s) end-to-end.`,
    });
  }

  days.push(lastDay);
  return days;
}

/* ------------------------------------------------------------------ */
/*  P0 test scenario builder                                           */
/* ------------------------------------------------------------------ */

function buildP0Scenarios(sec: ExtractedSections): string[] {
  const scenarios: string[] = [];

  // From business rules
  if (sec.businessRules.length > 0) {
    scenarios.push(
      'Business Rule Enforcement: Verify all business rules from Section 2 are correctly applied end-to-end (UI + API + DB level)',
    );
  }

  // From edge cases
  for (const ec of sec.edgeCases) {
    const firstLine = ec.split('\n')[0].trim();
    scenarios.push(`Edge Case: ${firstLine}`);
  }

  // From constraints
  for (const con of sec.constraints) {
    scenarios.push(`Constraint Verification: ${con}`);
  }

  // Generic P0s
  scenarios.push('Data Integrity: All records store correct context and reference data');
  scenarios.push('Authentication: Auth flow works end-to-end; unauthorized access is blocked');

  if (sec.apiEndpoints.length > 0) {
    scenarios.push(
      'API Contract Compliance: All endpoints return correct response envelope and status codes',
    );
  }

  return scenarios;
}

/* ------------------------------------------------------------------ */
/*  Markdown renderer                                                  */
/* ------------------------------------------------------------------ */

export function generateSprintPlan(
  mission: string,
  messages: Record<string, InboxMessage[]>,
  duration: SprintDuration = '2week',
): SprintPlan {
  const totalDays = duration === '1week' ? 5 : 10;
  const sec = extractSections(mission, messages);
  const dayPlans = buildDayPlans(sec, totalDays);
  const p0Scenarios = buildP0Scenarios(sec);
  const now = new Date().toISOString().split('T')[0];
  const durationLabel = duration === '1week' ? '1-Week (5 Business Days)' : '2-Week (10 Business Days)';

  let md = '';

  // ── Title ──
  md += `# ${mission} — ${durationLabel} Sprint Development Schedule & QA Execution Plan\n\n`;
  md += `> Generated: ${now}\n`;
  md += `> Source: Technical Owner's Office\n`;
  md += `> Sprint Duration: ${durationLabel}\n\n`;

  // ── 1. Purpose and Sprint Objectives ──
  md += `---\n\n`;
  md += `## 1) Purpose and Sprint Objectives\n\n`;
  md += `### Purpose\n\n`;
  md += `This document defines a ${durationLabel.toLowerCase()} delivery plan for:\n\n`;
  md += `${sec.overview}\n\n`;
  md += `### Sprint Outcome Targets (Definition of Done)\n\n`;
  md += `- All P0 scenarios pass (see Section 6)\n`;
  md += `- Core business logic implemented and verified against pseudo logic specification\n`;
  md += `- All critical business rules enforced at server level\n`;
  md += `- End-to-end flow completes without breaks\n`;
  if (sec.apiEndpoints.length > 0)
    md += `- API contract compliance verified (${sec.apiEndpoints.length} endpoints)\n`;
  if (sec.dataSchema.length > 0)
    md += `- Database schema deployed and seed data loaded (${sec.dataSchema.length} tables)\n`;
  md += `\n`;

  // ── 2. Critical Business Rules ──
  md += `---\n\n`;
  md += `## 2) Critical Business Rules (Must Not Be Broken)\n\n`;

  if (sec.businessRules.length > 0) {
    for (const br of sec.businessRules) {
      md += br + '\n\n';
    }
  }

  if (sec.constraints.length > 0) {
    md += `### Constraints\n\n`;
    for (const con of sec.constraints) {
      md += `- ${con}\n`;
    }
    md += '\n';
  }

  if (sec.edgeCases.length > 0) {
    md += `### Edge Cases That Must Be Handled\n\n`;
    for (const ec of sec.edgeCases) {
      md += `- ${ec}\n`;
    }
    md += '\n';
  }

  if (sec.businessRules.length === 0 && sec.constraints.length === 0 && sec.edgeCases.length === 0) {
    md += `_No specific business rules extracted. The development team should confirm critical rules with the Technical Owner before Day 1 kickoff._\n\n`;
  }

  // ── 3. Contract Baseline ──
  md += `---\n\n`;
  md += `## 3) Contract Baseline: DB / API / Frontend Integration\n\n`;

  if (sec.dataSchema.length > 0) {
    md += `### 3.1 Database Contract\n\n`;
    md += `Key entities and fields:\n\n`;
    for (const ds of sec.dataSchema) {
      md += '```sql\n' + ds + '\n```\n\n';
    }
    md += `**Day-1 mandatory alignment:** Resolve any data type mismatches, missing foreign keys, or naming inconsistencies before development begins.\n\n`;
  }

  if (sec.apiSpecs.length > 0 || sec.apiEndpoints.length > 0) {
    md += `### 3.2 API Contract\n\n`;
    if (sec.apiSpecs.length > 0) {
      for (const api of sec.apiSpecs) {
        md += '```yaml\n' + api + '\n```\n\n';
      }
    }
    if (sec.apiEndpoints.length > 0) {
      md += `**Identified Endpoints (${sec.apiEndpoints.length}):**\n\n`;
      for (const ep of sec.apiEndpoints) {
        md += `- \`${ep}\`\n`;
      }
      md += '\n';
    }
  }

  md += `### 3.3 Frontend Integration Standard\n\n`;
  md += `- Use a centralized API client that attaches authentication headers\n`;
  md += `- Implement consistent response unwrapping and error handling\n`;
  md += `- Standardize loading/error states across all pages\n\n`;

  // ── 4. Day-by-Day Schedule ──
  md += `---\n\n`;
  md += `## 4) ${durationLabel} Development Schedule\n\n`;
  md += `**Execution principle:** Build in vertical slices (end-to-end functional increments), deploy daily to staging, and run smoke tests every day.\n\n`;

  for (const day of dayPlans) {
    md += `### Day ${day.day} — ${day.title}\n\n`;
    md += `**Goal:** ${day.goal}\n\n`;
    for (const task of day.tasks) {
      md += `- ${task}\n`;
    }
    md += `\n**QA Checkpoint:** ${day.qaCheckpoint}\n\n`;
  }

  // ── 5. QA Execution Plan ──
  md += `---\n\n`;
  md += `## 5) QA Execution Plan\n\n`;
  md += `### 5.1 QA Principles\n\n`;
  md += `- **Shift-left QA:** Daily smoke tests starting mid-sprint, not only at the end\n`;
  md += `- **Contract-based validation:** Response envelope and auth headers must follow the spec\n`;
  md += `- **P0 scenario prioritization:** Critical business rules and core flows are always P0\n`;
  md += `- **Bug triage:**\n`;
  md += `  - P0: Fix same day\n`;
  md += `  - P1: Fix next day\n`;
  md += `  - P2: Within sprint if capacity allows\n`;
  md += `  - P3: Backlog\n\n`;

  md += `### 5.2 Test Environments and Seed Data\n\n`;
  md += `Minimum seed data required for consistent QA:\n\n`;
  md += `- Test accounts: at least 1 per role/permission level\n`;
  md += `- Representative data: enough records to validate pagination, filtering, and sorting\n`;
  md += `- Edge case data: records that trigger boundary conditions identified in Section 2\n\n`;

  md += `### 5.3 QA Phases Within the Sprint\n\n`;
  if (totalDays === 5) {
    md += `- Days 1–2: Core setup + contract validation\n`;
    md += `- Days 3–4: Feature QA (end-to-end vertical slices)\n`;
    md += `- Day 5: Full regression + release candidate\n\n`;
  } else {
    md += `- Days 1–3: Contract validation + core CRUD smoke tests\n`;
    md += `- Days 4–6: Feature-level QA (business rules + edge cases)\n`;
    md += `- Days 7–8: Integration QA (cross-feature flows)\n`;
    md += `- Days 9–10: Full regression + release candidate\n\n`;
  }

  // ── 6. P0 Test Scenarios ──
  md += `---\n\n`;
  md += `## 6) P0 Test Scenarios (Must All Pass)\n\n`;
  for (let i = 0; i < p0Scenarios.length; i++) {
    const letter = String.fromCharCode(65 + i); // A, B, C, ...
    md += `**${letter}. ${p0Scenarios[i]}**\n\n`;
  }

  // ── 7. Exit Criteria ──
  md += `---\n\n`;
  md += `## 7) Exit Criteria (Release Candidate Conditions)\n\n`;
  md += `- 100% P0 scenarios pass\n`;
  md += `- P1 defects = 0 (or documented workaround + formal approval)\n`;
  md += `- Data integrity: all records store correct references and context\n`;
  md += `- Authentication and API contract compliance validated\n`;
  md += `- Minimal observability: logs and traceability for critical failures\n\n`;

  // ── 8. Team Operating Checklist ──
  md += `---\n\n`;
  md += `## 8) Team Operating Checklist (Execution Rules)\n\n`;
  md += `### Branching and Deployments\n\n`;
  md += `- \`main\` (production), \`develop\` (staging), \`feature/*\`\n`;
  md += `- Every day EOD: merge to \`develop\`, deploy to staging, perform smoke tests\n\n`;
  md += `### Communication\n\n`;
  md += `- Daily standup (async or sync): blockers, progress, plan for today\n`;
  md += `- Immediate escalation for P0 defects\n`;
  md += `- All contract-level decisions documented and shared before implementation\n\n`;
  md += `### API Client Standardization\n\n`;
  md += `- Centralize API calls with consistent data unwrapping and error handling\n`;
  md += `- Ensure authentication token strategy is unified across all entry points\n\n`;

  // ── 9. Final Sprint Deliverables ──
  md += `---\n\n`;
  md += `## 9) Final Sprint Deliverables\n\n`;
  md += `At sprint end, the team must produce:\n\n`;
  md += `- [ ] Environment & seed-data guide for QA reproduction\n`;
  md += `- [ ] P0 checklist results (with evidence: screenshots/videos/log references)\n`;
  md += `- [ ] Implementation note documenting where each critical rule is enforced\n`;
  md += `- [ ] API documentation (auto-generated or manual) matching the contract\n`;
  md += `- [ ] Release candidate build deployed to staging\n\n`;

  md += `---\n\n`;
  md += `> Generated by Technical Owner's Office\n`;
  md += `> "Don't break the logic, but make the code beautiful."\n`;

  return {
    title: mission,
    generatedAt: now,
    duration,
    totalDays,
    markdown: md,
  };
}
