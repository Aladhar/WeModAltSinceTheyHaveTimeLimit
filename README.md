# ModBox Alan Wake Windows

A Windows-first, offline-only Alan Wake trainer-style manager.

This is **not WeMod**, does not use WeMod branding/assets, and is not a 1:1 clone. The UI is a polished dark trainer-style layout for an offline/single-player mod manager.

## What works now

- Alan Wake-only profile; toy demo removed.
- Windows dark trainer-style UI with library rail, hero panel, trainer rows, hotkey labels, process card, folder scanner, and status toast.
- Detects a running Alan Wake process from an exact executable allowlist in the Tauri desktop app.
- Uses Windows process scanning through PowerShell `Get-CimInstance Win32_Process`, with `tasklist` fallback.
- Scans common Windows save/config/install folders for Alan Wake classic and Remastered.
- Opens found folders from the app when they are under safe Windows roots.
- Backs up found save/config folders to `Documents\ModBox Backups\alan-wake\<timestamp>\`.
- Install folders are excluded from backup to avoid copying huge game directories.
- Local UI-state trainer slots for future exact-version offline plugins.
- NSIS Windows installer target included in Tauri config.

## What is intentionally not included

- No anti-cheat bypass.
- No online/multiplayer cheating.
- No stealth injection.
- No kernel driver.
- No generic arbitrary memory writer exposed through the UI.
- No copied WeMod assets, logos, names, or exact UI replication.

## Windows setup

See [README_WINDOWS.md](README_WINDOWS.md) for the full Windows guide.

Fast path in PowerShell:

```powershell
Set-ExecutionPolicy -Scope Process Bypass
.\scripts\windows-setup.ps1
npm run tauri:dev
```

Build installer:

```powershell
.\scripts\windows-build.ps1
```

## Dev-only web UI

```powershell
npm install
npm run dev
```

The web-only UI is useful for layout work, but system actions require Tauri desktop mode.

## Future plugin path

If you own a legal offline copy and want trainer-memory features, add a separate exact-version plugin that targets one known game build. Keep it offline-only and do not add bypass, stealth, anti-cheat, kernel, or multiplayer features.
