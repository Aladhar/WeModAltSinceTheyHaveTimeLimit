import { invoke } from '@tauri-apps/api/core';
import type { DetectedProcess } from './types';

const isTauri = '__TAURI_INTERNALS__' in window;

type SimulatedState = Record<string, boolean>;

export async function detectProcesses(exeNames: string[]): Promise<DetectedProcess[]> {
  if (!isTauri) {
    return [];
  }

  return invoke<DetectedProcess[]>('detect_processes', { exeNames });
}

export async function readSimulatedState(gameId: string): Promise<SimulatedState> {
  if (!isTauri) {
    const raw = localStorage.getItem(`sim:${gameId}`);
    return raw ? JSON.parse(raw) : {};
  }

  return invoke<SimulatedState>('read_simulated_state', { gameId });
}

export async function setSimulatedFeature(
  gameId: string,
  featureId: string,
  enabled: boolean,
): Promise<SimulatedState> {
  if (!isTauri) {
    const current = await readSimulatedState(gameId);
    const next = { ...current, [featureId]: enabled };
    localStorage.setItem(`sim:${gameId}`, JSON.stringify(next));
    return next;
  }

  return invoke<SimulatedState>('set_simulated_feature', { gameId, featureId, enabled });
}
