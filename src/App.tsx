import { useEffect, useMemo, useState } from 'react';
import { profiles } from './data/profiles';
import {
  backupLocations,
  detectProcesses,
  inspectLocations,
  openPath,
  readLocalState,
  setLocalFeature,
} from './tauri';
import { evaluateSafety } from './safety';
import type { DetectedProcess, GameFeature, GameProfile, LocationStatus } from './types';

function Pill({ tone = 'neutral', children }: { tone?: 'green' | 'yellow' | 'red' | 'blue' | 'neutral'; children: React.ReactNode }) {
  return <span className={`pill ${tone}`}>{children}</span>;
}

function PowerSwitch({ enabled, disabled, onClick }: { enabled: boolean; disabled?: boolean; onClick: () => void }) {
  return (
    <button className={`power-switch ${enabled ? 'enabled' : ''}`} disabled={disabled} onClick={onClick} aria-pressed={enabled}>
      <span />
    </button>
  );
}

function TrainerRow({
  profile,
  feature,
  enabled,
  onRun,
}: {
  profile: GameProfile;
  feature: GameFeature;
  enabled: boolean;
  onRun: (feature: GameFeature, enabled: boolean) => void;
}) {
  const safety = evaluateSafety(profile, feature);
  const locked = feature.locked || !safety.allowed || feature.type === 'memory_plugin_placeholder';
  const isAction = feature.type === 'process_scan' || feature.type === 'open_folder' || feature.type === 'save_backup';
  const label = locked ? 'Locked' : isAction ? 'Run' : enabled ? 'On' : 'Off';

  return (
    <article className={`trainer-row ${enabled ? 'row-on' : ''} ${locked ? 'row-locked' : ''}`}>
      <div className="hotkey">{feature.hotkey ?? '--'}</div>
      <div className="trainer-copy">
        <div className="trainer-title-line">
          <h3>{feature.name}</h3>
          {locked ? <Pill tone="yellow">locked</Pill> : <Pill tone="green">ready</Pill>}
        </div>
        <p>{feature.description}</p>
        {feature.lockedReason ? <p className="tiny-warning">{feature.lockedReason}</p> : null}
        {!safety.allowed && <p className="tiny-warning">{safety.reasons.join(' ')}</p>}
      </div>
      {isAction || locked ? (
        <button className="row-action" disabled={locked} onClick={() => onRun(feature, true)}>
          {label}
        </button>
      ) : (
        <PowerSwitch enabled={enabled} onClick={() => onRun(feature, !enabled)} />
      )}
    </article>
  );
}

function FolderPanel({
  locations,
  onScan,
  onOpen,
  onBackup,
}: {
  locations: LocationStatus[];
  onScan: () => void;
  onOpen: (path: string) => void;
  onBackup: () => void;
}) {
  const foundMatches = locations.flatMap((status) => status.matches.filter((match) => match.exists));

  return (
    <section className="glass-card folder-card">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Tools</p>
          <h2>Save / Config Finder</h2>
        </div>
        <div className="action-group">
          <button className="secondary" onClick={onScan}>Scan folders</button>
          <button className="secondary" disabled={!foundMatches.length} onClick={onBackup}>Backup found</button>
        </div>
      </div>

      {locations.length === 0 ? (
        <div className="empty-state">
          Run the desktop app, then scan to find Alan Wake folders on Windows Documents, AppData, Steam, Epic, and GOG paths.
        </div>
      ) : (
        <div className="folder-list">
          {locations.map((status) => (
            <div className="folder-item" key={status.id}>
              <div className="folder-main">
                <div>
                  <div className="folder-title">
                    <strong>{status.label}</strong>
                    <Pill tone={status.found ? 'green' : 'neutral'}>{status.found ? 'found' : status.kind}</Pill>
                  </div>
                  <p>{status.description}</p>
                  <code>{status.path}</code>
                </div>
              </div>
              {status.matches.length > 0 ? (
                <div className="match-list">
                  {status.matches.map((match) => (
                    <div className="match-row" key={match.path}>
                      <span>{match.path}</span>
                      <button className="mini" disabled={!match.exists} onClick={() => onOpen(match.path)}>Open</button>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function GamePage({ profile }: { profile: GameProfile }) {
  const [processes, setProcesses] = useState<DetectedProcess[]>([]);
  const [state, setState] = useState<Record<string, boolean>>({});
  const [locations, setLocations] = useState<LocationStatus[]>([]);
  const [message, setMessage] = useState('Ready. Launch Alan Wake, then scan for the running process.');

  const safety = useMemo(() => evaluateSafety(profile), [profile]);
  const activeCount = profile.features.filter((feature) => state[feature.id]).length;
  const foundCount = locations.flatMap((status) => status.matches).filter((match) => match.exists).length;

  async function refreshState() {
    setState(await readLocalState(profile.gameId));
  }

  async function scanProcesses() {
    setMessage('Scanning exact executable allowlist...');
    try {
      const next = await detectProcesses(profile.exeNames);
      setProcesses(next);
      setMessage(next.length ? `Detected ${next.length} allowed Alan Wake process(es).` : 'No Alan Wake process found yet. Launch the game first.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : String(error));
    }
  }

  async function scanLocations() {
    setMessage('Scanning known Alan Wake folders...');
    try {
      const next = await inspectLocations(profile.resourceLocations);
      setLocations(next);
      const found = next.flatMap((status) => status.matches).filter((match) => match.exists).length;
      setMessage(found ? `Found ${found} folder/path candidate(s).` : 'No known Alan Wake folders found yet.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : String(error));
    }
  }

  async function backupFoundLocations() {
    setMessage('Creating backup from found Alan Wake folders...');
    try {
      const backupRoot = await backupLocations(profile.gameId, profile.resourceLocations);
      setMessage(`Backup complete: ${backupRoot}`);
      await scanLocations();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : String(error));
    }
  }

  async function openFoundPath(path: string) {
    try {
      await openPath(path);
      setMessage(`Opened: ${path}`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : String(error));
    }
  }

  async function runFeature(feature: GameFeature, enabled: boolean) {
    const decision = evaluateSafety(profile, feature);
    if (!decision.allowed) {
      setMessage(decision.reasons.join(' '));
      return;
    }

    if (feature.type === 'process_scan') {
      await scanProcesses();
      return;
    }

    if (feature.type === 'open_folder') {
      await scanLocations();
      return;
    }

    if (feature.type === 'save_backup') {
      await backupFoundLocations();
      return;
    }

    if (feature.type !== 'local_toggle') {
      setMessage(`${feature.name} is a locked connector slot, not an active patch.`);
      return;
    }

    const next = await setLocalFeature(profile.gameId, feature.id, enabled);
    setState(next);
    setMessage(`${feature.name} ${enabled ? 'enabled' : 'disabled'} in local trainer UI state.`);
  }

  useEffect(() => {
    setLocations([]);
    setProcesses([]);
    refreshState().catch((error) => setMessage(String(error)));
  }, [profile.gameId]);

  return (
    <main className="screen">
      <aside className="rail">
        <div className="brand-mark">MB</div>
        <button className="rail-icon active" title="Library">⌂</button>
        <button className="rail-icon" title="Trainers">⚡</button>
        <button className="rail-icon" title="Settings">⚙</button>
      </aside>

      <aside className="library-pane">
        <div>
          <p className="eyebrow">Library</p>
          <h1>ModBox</h1>
          <p className="muted">Windows trainer-style manager for offline games.</p>
        </div>
        <button className="game-tile active">
          <div className="tile-art">AW</div>
          <div>
            <strong>{profile.name}</strong>
            <span>{profile.subtitle}</span>
          </div>
        </button>
        <div className="safety-box">
          <strong>Offline only</strong>
          <p>No copied trainer assets/branding, no anti-cheat bypass, no multiplayer cheating.</p>
        </div>
      </aside>

      <section className="content-pane">
        <section className="hero-card">
          <div className="hero-glow" />
          <div className="hero-content">
            <p className="eyebrow">{profile.coverTone}</p>
            <h1>{profile.name}</h1>
            <p>{profile.subtitle}</p>
            <div className="hero-pills">
              <Pill tone={safety.allowed ? 'green' : 'red'}>{safety.allowed ? 'safety passed' : 'blocked'}</Pill>
              <Pill tone="blue">{profile.mode}</Pill>
              <Pill tone={processes.length ? 'green' : 'yellow'}>{processes.length ? 'game detected' : 'not detected'}</Pill>
            </div>
            <div className="hero-actions">
              <button className="primary" onClick={scanProcesses}>Scan Game</button>
              <button className="secondary" onClick={scanLocations}>Find Folders</button>
            </div>
          </div>
        </section>

        <div className="stats-grid">
          <div className="stat-card"><span>Active slots</span><strong>{activeCount}</strong></div>
          <div className="stat-card"><span>Found folders</span><strong>{foundCount}</strong></div>
          <div className="stat-card"><span>Processes</span><strong>{processes.length}</strong></div>
        </div>

        <section className="glass-card">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Trainer</p>
              <h2>Alan Wake Windows Controls</h2>
            </div>
            <Pill tone="yellow">memory locked</Pill>
          </div>
          <div className="trainer-list">
            {profile.features.map((feature) => (
              <TrainerRow
                key={feature.id}
                profile={profile}
                feature={feature}
                enabled={Boolean(state[feature.id])}
                onRun={runFeature}
              />
            ))}
          </div>
        </section>

        <FolderPanel locations={locations} onScan={scanLocations} onOpen={openFoundPath} onBackup={backupFoundLocations} />

        <section className="glass-card notes-card">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Profile notes</p>
              <h2>Safety / Setup</h2>
            </div>
          </div>
          <ul>
            {profile.notes.map((note) => <li key={note}>{note}</li>)}
          </ul>
        </section>

        {processes.length ? (
          <section className="glass-card process-card">
            <div className="section-heading">
              <div>
                <p className="eyebrow">Detected</p>
                <h2>Running processes</h2>
              </div>
            </div>
            {processes.map((process) => (
              <div className="process-row" key={`${process.pid}-${process.name}`}>
                <span>{process.name}</span>
                <code>PID {process.pid}</code>
                {process.path ? <small>{process.path}</small> : null}
              </div>
            ))}
          </section>
        ) : null}
      </section>

      <footer className="toast">{message}</footer>
    </main>
  );
}

export default function App() {
  return <GamePage profile={profiles[0]} />;
}
