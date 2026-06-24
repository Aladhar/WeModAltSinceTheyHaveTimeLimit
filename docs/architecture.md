# Architecture

```text
ModBox Alan Wake
├── React/Vite frontend
│   ├── Trainer-style Alan Wake UI
│   ├── Local toggle state
│   ├── Process scan controls
│   ├── Folder scan controls
│   └── Backup controls
│
├── Tauri/Rust backend
│   ├── process.rs       exact process allowlist scanning
│   ├── paths.rs         safe path scanning/opening/backup
│   ├── safety.rs        input validation gates
│   └── simulated_state.rs local state persistence
│
└── profiles
    └── alan-wake.json   portable profile metadata
```

The app is intentionally split so that safe file/process tooling exists now, while actual memory trainer features require a separate version-pinned plugin later.
