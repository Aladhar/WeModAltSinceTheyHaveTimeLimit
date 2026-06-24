export type ProfileMode = 'offline-only' | 'single-player' | 'official-mods';

export type FeatureType =
  | 'local_toggle'
  | 'config_edit'
  | 'official_mod_install'
  | 'memory_plugin_placeholder'
  | 'process_scan'
  | 'open_folder'
  | 'save_backup';

export type ResourceKind = 'save' | 'config' | 'install' | 'bottle' | 'notes';

export interface GameFeature {
  id: string;
  name: string;
  description: string;
  type: FeatureType;
  safe: boolean;
  defaultEnabled: boolean;
  hotkey?: string;
  locked?: boolean;
  lockedReason?: string;
}

export interface ResourceLocation {
  id: string;
  label: string;
  kind: ResourceKind;
  path: string;
  description: string;
  /** Install folders can be scanned/opened, but should not be copied during backup. */
  backupEligible?: boolean;
  /** Set false for paths that should only be shown, not opened from the app. */
  openAllowed?: boolean;
}

export interface LocationMatch {
  path: string;
  exists: boolean;
  isDir: boolean;
}

export interface LocationStatus extends ResourceLocation {
  matches: LocationMatch[];
  found: boolean;
}

export interface GameProfile {
  gameId: string;
  name: string;
  subtitle: string;
  coverTone: string;
  exeNames: string[];
  mode: ProfileMode;
  allowedModding: boolean;
  antiCheatProtected: boolean;
  notes: string[];
  resourceLocations: ResourceLocation[];
  features: GameFeature[];
}

export interface DetectedProcess {
  pid: number;
  name: string;
  path?: string | null;
}

export interface SafetyDecision {
  allowed: boolean;
  reasons: string[];
}
