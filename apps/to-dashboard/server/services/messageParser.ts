import fs from 'fs';
import type { InboxMessage } from '../types.js';

export function parseInboxFile(filePath: string): InboxMessage[] {
  let raw: string;
  try {
    raw = fs.readFileSync(filePath, 'utf-8');
  } catch {
    return [];
  }

  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed as InboxMessage[];
    return [];
  } catch {
    // JSONL format
    return raw
      .split('\n')
      .filter(Boolean)
      .map((line, i) => {
        try {
          const obj = JSON.parse(line);
          return {
            id: obj.id ?? `msg-${i}`,
            from: obj.from ?? 'unknown',
            to: obj.to ?? 'unknown',
            content: obj.content ?? obj.message ?? '',
            timestamp: obj.timestamp ?? new Date().toISOString(),
            summary: obj.summary,
            isSystem: obj.isSystem ?? false,
            systemType: obj.systemType,
            parsedContent: obj.parsedContent,
          } as InboxMessage;
        } catch {
          return null;
        }
      })
      .filter(Boolean) as InboxMessage[];
  }
}
