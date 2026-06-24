import type { GameFeature, GameProfile, SafetyDecision } from './types';

const allowedModes = new Set(['offline-only', 'single-player', 'official-mods']);

export function evaluateSafety(profile: GameProfile, feature?: GameFeature): SafetyDecision {
  const reasons: string[] = [];

  if (!profile.allowedModding) {
    reasons.push('Profile is not marked as modding-allowed.');
  }

  if (!allowedModes.has(profile.mode)) {
    reasons.push(`Unsupported mode: ${profile.mode}`);
  }

  if (profile.antiCheatProtected) {
    reasons.push('Profile is marked anti-cheat protected, so trainer actions are blocked.');
  }

  if (!profile.exeNames.length) {
    reasons.push('Profile has no executable allowlist.');
  }

  if (feature && !feature.safe) {
    reasons.push(`${feature.name} is not marked safe.`);
  }

  if (feature?.type === 'memory_plugin_placeholder') {
    reasons.push('Memory plugins are locked until a version-pinned offline plugin is added.');
  }

  return {
    allowed: reasons.length === 0,
    reasons,
  };
}
