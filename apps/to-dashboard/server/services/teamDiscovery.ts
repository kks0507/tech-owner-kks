import fs from 'fs';
import path from 'path';
import os from 'os';
import type { TeamConfig } from '../types.js';

export function getTeamsDir(): string {
  return path.join(os.homedir(), '.claude', 'teams');
}

export function discoverTeams(): [string, TeamConfig][] {
  const teamsDir = getTeamsDir();
  const results: [string, TeamConfig][] = [];

  let dirs: string[];
  try {
    dirs = fs.readdirSync(teamsDir);
  } catch {
    return results;
  }

  for (const dir of dirs) {
    if (!dir.startsWith('to-office-')) continue;
    const config = getTeamConfig(dir);
    if (config) results.push([dir, config]);
  }

  return results;
}

export function getTeamConfig(teamDirName: string): TeamConfig | null {
  const configPath = path.join(getTeamsDir(), teamDirName, 'config.json');
  try {
    const raw = fs.readFileSync(configPath, 'utf-8');
    return JSON.parse(raw) as TeamConfig;
  } catch {
    return null;
  }
}
