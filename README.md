# WeModAltSinceTheyHaveTimeLimit

A safe, allowlist-first WeMod-style desktop trainer/mod manager for **offline, single-player, or officially moddable games only**.

This project intentionally does **not** include anti-cheat bypassing, stealth injection, process hiding, multiplayer cheating, kernel drivers, or ban-evasion features.

## What it does now

- Tauri + React desktop UI scaffold
- Safe game/profile system
- Profile validation
- Running-process detection by exact executable names
- Safety gate before any action
- Config-edit action design
- Toy demo profile
- Local simulated trainer state so the UI can be tested without touching a real game
- Raw-memory adapter interface stubbed behind safety boundaries

## What it is for

Use this for:

- Your own test games
- Offline/single-player games
- Games with official mod support
- Games where the developer explicitly allows trainers or memory editing

Do **not** use this for online multiplayer cheating or anti-cheat circumvention.

## Prereqs

Tauri needs system dependencies, Rust, and Node.js. The official Tauri docs list OS-specific requirements, including WebView2/C++ Build Tools for Windows, Xcode Command Line Tools for macOS, and WebKitGTK packages for Linux.

## Install

```bash
npm install
```

## Run web UI only

```bash
npm run dev
```

## Run desktop app

```bash
npm run tauri dev
```

## Build desktop app

```bash
npm run tauri build
```

## Repo layout

```text
.
├── docs/                  # architecture, safety policy, profile spec
├── examples/toy-game/      # harmless toy target for local testing
├── profiles/               # JSON game profiles
├── scripts/                # setup helpers
├── src/                    # React frontend
└── src-tauri/              # Rust backend for Tauri
```

## Next feature to add

The next clean step is a per-game plugin system:

```text
profiles/<game>.json -> validates game is allowed -> selects plugin -> plugin performs safe action
```

Raw memory access should only be implemented inside a game-specific plugin after confirming that the target game allows it.
