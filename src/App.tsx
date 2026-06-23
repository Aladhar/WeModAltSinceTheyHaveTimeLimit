import { useEffect, useMemo, useState } from 'react';
import { profiles } from './data/profiles';
import { detectProcesses, readSimulatedState, setSimulatedFeature } from './tauri';
import { evaluateSafety } from './safety';
import type { DetectedProcess, GameFeature, GameProfile } from './types';

function StatusPill({ ok, text }: { ok: boolean; text: string }) {
  return <span className={ok ? 'pill ok' : 'pill warn'}>{text}</span>;
}

function FeatureToggle({
  profile,
  feature,
  enabled,
  onToggle,
}: {
  profile: GameProfile;
  feature: GameFeature;
  enabled: boolean;
  onToggle: (feature: GameFeature, enabled: boolean) => void;
}) {
  const safety = evaluateSafety(profile, feature);
  const disabled = !safety.allowed || feature.type === 'memory_adapter';

  return (
    <div className="feature-card">
      <div>
        <h3>{feature.name}</h3>
        <p>{feature.description}</p>
        <div className="row small-row">
          <StatusPill ok={feature.safe} text={feature.safe ? 'safe feature' : 'blocked feature'} />
          <StatusPill ok={feature.type !== 'memory_adapter'} text={feature.type} />
        </div>
        {!safety.allowed && <p className="warning">{safety.reasons.join(' ')}</p>}
      </div>
      <button
        className={enabled ? 'toggle enabled' : 'toggle'}
        disabled={disabled}
        onClick={() => onToggle(feature, !enabled)}
      >
        {enabled ? 'On' : 'Off'}
      </button>
    </div>
  );
}

function ProfilePanel({ profile }: { profile: GameProfile }) {
  const [processes, setProcesses] = useState<DetectedProcess[]>([]);
  const [state, setState] = useState<Record<string, boolean>>({});
  const [message, setMessage] = useState('');

  const safety = useMemo(() => evaluateSafety(profile), [profile]);

  async function refreshProcesses() {
    setMessage('Scanning exact process allowlist...');
    try {
      const detected = await detectProcesses(profile.exeNames);
      setProcesses(detected);
      setMessage(detected.length ? 'Allowed process detected.' : 'No allowed process found yet.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : String(error));
    }
  }

  async function refreshState() {
    const next = await readSimulatedState(profile.gameId);
    setState(next);
  }

  async function toggleFeature(feature: GameFeature, enabled: boolean) {
    const featureSafety = evaluateSafety(profile, feature);
    if (!featureSafety.allowed) {
      setMessage(featureSafety.reasons.join(' '));
      return;
    }

    if (feature.type !== 'simulated_state') {
      setMessage(`${feature.type} is designed but not activated in this MVP.`);
      return;
    }

    const next = await setSimulatedFeature(profile.gameId, feature.id, enabled);
    setState(next);
    setMessage(`${feature.name} ${enabled ? 'enabled' : 'disabled'} for simulated state.`);
  }

  useEffect(() => {
    refreshState().catch((error) => setMessage(String(error)));
  }, [profile.gameId]);

  return (
    <section className="profile-panel">
      <div className="profile-header">
        <div>
          <h2>{profile.name}</h2>
          <p className="muted">{profile.gameId}</p>
        </div>
        <div className="row">
          <StatusPill ok={safety.allowed} text={safety.allowed ? 'safety passed' : 'blocked'} />
          <StatusPill ok={!profile.antiCheatProtected} text={profile.mode} />
        </div>
      </div>

      <div className="box">
        <h3>Executable allowlist</h3>
        <p>{profile.exeNames.join(', ')}</p>
        <button onClick={refreshProcesses}>Scan running processes</button>
        {processes.length > 0 && (
          <ul>
            {processes.map((process) => (
              <li key={`${process.pid}-${process.name}`}>
                PID {process.pid}: {process.name}
              </li>
            ))}
          </ul>
        )}
      </div>

      {!safety.allowed && (
        <div className="box danger">
          <h3>Blocked by safety gate</h3>
          <ul>
            {safety.reasons.map((reason) => (
              <li key={reason}>{reason}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="features">
        {profile.features.map((feature) => (
          <FeatureToggle
            key={feature.id}
            profile={profile}
            feature={feature}
            enabled={Boolean(state[feature.id])}
            onToggle={toggleFeature}
          />
        ))}
      </div>

      {message && <div className="message">{message}</div>}
    </section>
  );
}

export default function App() {
  const [selectedGameId, setSelectedGameId] = useState(profiles[0]?.gameId ?? '');
  const selected = profiles.find((profile) => profile.gameId === selectedGameId) ?? profiles[0];

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <h1>ModBox</h1>
        <p className="muted">Safe WeMod-style trainer manager</p>
        <div className="nav-list">
          {profiles.map((profile) => (
            <button
              key={profile.gameId}
              className={profile.gameId === selectedGameId ? 'nav active' : 'nav'}
              onClick={() => setSelectedGameId(profile.gameId)}
            >
              {profile.name}
            </button>
          ))}
        </div>
        <div className="policy-note">
          Offline, single-player, and officially moddable games only. No anti-cheat bypass.
        </div>
      </aside>
      <ProfilePanel profile={selected} />
    </main>
  );
}
