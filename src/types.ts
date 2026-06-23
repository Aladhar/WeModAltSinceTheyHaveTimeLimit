export type ProfileMode = 'toy-demo' | 'offline-only' | 'single-player' | 'official-mods';

export type FeatureType =
  | 'simulated_state'
  | 'config_edit'
  | 'official_mod_install'
  | 'memory_adapter';

export interface GameFeature {
  id: string;
  name: string;
  description: string;
  type: FeatureType;
  safe: boolean;
  defaultEnabled: boolean;
}

export interface GameProfile {
  gameId: string;
  name: string;
  exeNames: string[];
  mode: ProfileMode;
  allowedModding: boolean;
  antiCheatProtected: boolean;
  features: GameFeature[];
}

export interface DetectedProcess {
  pid: number;
  name: string;
}

export interface SafetyDecision {
  allowed: boolean;
  reasons: string[];
}
