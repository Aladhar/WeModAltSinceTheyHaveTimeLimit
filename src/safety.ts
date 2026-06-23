import type { GameFeature, GameProfile, SafetyDecision } from './types';

const allowedModes = new Set(['toy-demo', 'offline-only', 'single-player', 'official-mods']);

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
    reasons.push(`Feature ${feature.name} is not marked safe.`);
  }

  if (feature?.type === 'memory_adapter') {
    reasons.push(
      'Raw memory adapter features require a game-specific plugin and are disabled in the MVP.',
    );
  }

  return {
    allowed: reasons.length === 0,
    reasons,
  };
}
