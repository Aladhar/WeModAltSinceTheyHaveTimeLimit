# Architecture

```text
ModBox Safe Trainer
├── Frontend: React + TypeScript
│   ├── Profile cards
│   ├── Safety status
│   ├── Running process detection
│   └── Feature toggles
│
├── Backend: Tauri/Rust
│   ├── Process detection
│   ├── Safety gate validation
│   ├── Simulated trainer state
│   └── Memory adapter interface
│
├── Profiles: JSON
│   ├── Game identity
│   ├── Executable allowlist
│   ├── Modding policy
│   └── Features
│
└── Future Plugins
    ├── Config editor
    ├── Save editor
    ├── Official mod installer
    └── Per-game memory adapter
```

## Why this is split this way

The frontend should never directly perform system-level actions. It asks the Rust backend to perform a named, validated action from an allowlisted profile.

The backend should never accept arbitrary process IDs, arbitrary process names, or arbitrary memory addresses from the UI. It should only execute actions that already exist inside trusted local game profiles.

## Memory design

Raw memory tools are intentionally not implemented as a generic free-for-all. The safe design is:

```text
User toggles feature
→ frontend sends gameId + featureId
→ backend loads local profile
→ safety gate validates profile/action
→ backend selects the exact plugin for that game
→ plugin performs only that specific allowed action
```

No generic arbitrary-address editor should be exposed in the UI.
