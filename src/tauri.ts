import { invoke } from '@tauri-apps/api/core';
import type { DetectedProcess, LocationStatus, ResourceLocation } from './types';

const isTauri = '__TAURI_INTERNALS__' in window;

type LocalState = Record<string, boolean>;

export async function detectProcesses(exeNames: string[]): Promise<DetectedProcess[]> {
  if (!isTauri) {
    return [];
  }

  return invoke<DetectedProcess[]>('detect_processes', { exeNames });
}

export async function readLocalState(gameId: string): Promise<LocalState> {
  if (!isTauri) {
    const raw = localStorage.getItem(`modbox:${gameId}`);
    return raw ? JSON.parse(raw) : {};
  }

  return invoke<LocalState>('read_simulated_state', { gameId });
}

export async function setLocalFeature(
  gameId: string,
  featureId: string,
  enabled: boolean,
): Promise<LocalState> {
  if (!isTauri) {
    const current = await readLocalState(gameId);
    const next = { ...current, [featureId]: enabled };
    localStorage.setItem(`modbox:${gameId}`, JSON.stringify(next));
    return next;
  }

  return invoke<LocalState>('set_simulated_feature', { gameId, featureId, enabled });
}

export async function inspectLocations(locations: ResourceLocation[]): Promise<LocationStatus[]> {
  if (!isTauri) {
    return locations.map((location) => ({ ...location, matches: [], found: false }));
  }

  return invoke<LocationStatus[]>('inspect_locations', { locations });
}

export async function openPath(path: string): Promise<void> {
  if (!isTauri) {
    throw new Error('Opening folders works in the desktop app only. Run npm run tauri:dev.');
  }

  await invoke('open_path', { path });
}

export async function backupLocations(
  gameId: string,
  locations: ResourceLocation[],
): Promise<string> {
  if (!isTauri) {
    throw new Error('Backups work in the desktop app only. Run npm run tauri:dev.');
  }

  return invoke<string>('backup_locations', { gameId, locations });
}
