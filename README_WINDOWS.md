# ModBox Alan Wake — Windows Edition

Windows-first offline Alan Wake trainer-style manager.

This is not WeMod and does not use WeMod branding, assets, layouts, names, or network services. It is a polished trainer-style app for your own offline/single-player use.

## Included in this Windows package

- Tauri + React + TypeScript desktop app.
- Windows-specific setup scripts.
- Windows installer target using Tauri NSIS.
- Alan Wake classic/remastered process allowlist.
- Windows process detection through PowerShell `Get-CimInstance Win32_Process`, with `tasklist` fallback.
- Windows folder scanning for:
  - Documents Remedy folders.
  - Saved Games Remedy candidate.
  - AppData and LocalAppData candidates.
  - Steam default install candidates.
  - Epic Games default install candidates.
  - GOG Galaxy default install candidates.
- Safe backup tool for save/config folders only.
- Install folders are scan/open only and are intentionally excluded from backup.
- Locked exact-version memory plugin connector slot for future legal offline plugins.

## Not included

- No anti-cheat bypass.
- No online/multiplayer cheating.
- No stealth injection.
- No kernel driver.
- No arbitrary memory address editor exposed in the UI.
- No copied WeMod UI/branding/assets.

## One-command setup on Windows

Open **PowerShell** in the project folder and run:

```powershell
Set-ExecutionPolicy -Scope Process Bypass
.\scripts\windows-setup.ps1
```

The setup script attempts to install:

- Node.js LTS
- Rustup with stable MSVC
- Microsoft Edge WebView2 Runtime
- Visual Studio 2022 Build Tools with the C++ workload
- project npm dependencies

Tauri requires Microsoft C++ Build Tools and WebView2 for Windows development, and Tauri uses Rust for desktop builds. WebView2 is already present on Windows 10 version 1803 and later, but the script still checks/installs the runtime if needed.

## Run in desktop dev mode

```powershell
npm run tauri:dev
```

or:

```powershell
.\scripts\windows-dev.ps1
```

Desktop mode is required for:

- process scanning
- opening folders
- creating backups

The web-only Vite mode still opens the UI, but system actions are intentionally disabled there.

## Build the Windows installer

```powershell
.\scripts\windows-build.ps1
```

After a successful build, check:

```text
src-tauri\target\release\bundle\nsis
```

You should see an NSIS installer there.

## Alan Wake usage flow

1. Launch Alan Wake.
2. Launch ModBox Alan Wake Windows with `npm run tauri:dev`.
3. Click **Scan Game**.
4. Click **Find Folders**.
5. Click **Backup found** before editing saves/configs.

## Custom Steam library note

The app scans common default install paths. If your Steam library is on another drive such as `D:\SteamLibrary`, the current build may not find that install folder automatically. Save/config folders under your Windows user profile should still be found if the game created them.

Future safe improvement: add a folder picker for manual install-folder registration. Keep backups restricted to save/config folders.

## Troubleshooting

### `npm` not found

Close and reopen PowerShell after installing Node.js, then check:

```powershell
node -v
npm -v
```

### Rust MSVC issues

Run:

```powershell
rustup default stable-msvc
rustup update
```

### Tauri build complains about Visual Studio / linker

Install Visual Studio Build Tools and select **Desktop development with C++**. The setup script tries to do this through `winget`, but manual install is sometimes easier.

### WebView2 errors

Install Microsoft Edge WebView2 Evergreen Runtime. Newer Windows 10/11 machines usually already have it.

### Delete bad dependencies and reinstall

```powershell
.\scripts\windows-clean.ps1
npm install
```

