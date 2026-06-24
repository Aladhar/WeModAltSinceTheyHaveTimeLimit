import type { GameProfile } from '../types';

export const profiles: GameProfile[] = [
  {
    gameId: 'alan-wake',
    name: 'Alan Wake',
    subtitle: 'Windows offline single-player profile',
    coverTone: 'Windows trainer manager',
    exeNames: [
      'AlanWake.exe',
      'AlanWakeRemastered.exe',
      'Alan Wake.exe',
      'Alan Wake Remastered.exe'
    ],
    mode: 'single-player',
    allowedModding: true,
    antiCheatProtected: false,
    notes: [
      'Windows-first build: Steam, Epic, GOG, Documents, AppData, and LocalAppData candidates are scanned.',
      'Desktop mode is required for process scan, folder opening, and backup actions.',
      'Backups only copy save/config-style folders. Install folders are scanned and can be opened, but are intentionally not backed up.',
      'No anti-cheat bypass, stealth injection, online cheating, kernel driver, or generic arbitrary memory writer is included.',
      'Trainer-like memory slots are placeholders until a legal offline, exact-version plugin is added for your own copy.'
    ],
    resourceLocations: [
      {
        id: 'win-documents-remedy-alanwake',
        label: 'Documents Remedy AlanWake',
        kind: 'save',
        path: '{documents}/Remedy/AlanWake',
        description: 'Common classic Alan Wake save/config folder under the Windows Documents directory.',
        backupEligible: true
      },
      {
        id: 'win-documents-remedy-alan-wake',
        label: 'Documents Remedy Alan Wake',
        kind: 'save',
        path: '{documents}/Remedy/Alan Wake',
        description: 'Alternate classic folder spelling sometimes used by tools or migrated installs.',
        backupEligible: true
      },
      {
        id: 'win-documents-remastered',
        label: 'Documents Remedy Remastered',
        kind: 'save',
        path: '{documents}/Remedy/AlanWakeRemastered',
        description: 'Common Alan Wake Remastered Documents candidate.',
        backupEligible: true
      },
      {
        id: 'win-saved-games-remedy',
        label: 'Saved Games Remedy candidate',
        kind: 'save',
        path: '{userprofile}/Saved Games/Remedy/AlanWake',
        description: 'Additional Windows Saved Games candidate for user data scans.',
        backupEligible: true
      },
      {
        id: 'win-localappdata-remedy',
        label: 'LocalAppData Remedy AlanWake',
        kind: 'config',
        path: '{localappdata}/Remedy/AlanWake',
        description: 'LocalAppData config/user-data candidate.',
        backupEligible: true
      },
      {
        id: 'win-localappdata-remastered',
        label: 'LocalAppData Remedy Remastered',
        kind: 'config',
        path: '{localappdata}/Remedy/AlanWakeRemastered',
        description: 'LocalAppData remastered config/user-data candidate.',
        backupEligible: true
      },
      {
        id: 'win-appdata-remedy',
        label: 'Roaming AppData Remedy AlanWake',
        kind: 'config',
        path: '{appdata}/Remedy/AlanWake',
        description: 'Roaming AppData candidate for configs or migrated data.',
        backupEligible: true
      },
      {
        id: 'win-steam-classic-x86',
        label: 'Steam classic install x86',
        kind: 'install',
        path: '{programfilesx86}/Steam/steamapps/common/Alan Wake',
        description: 'Default 64-bit Windows Steam library location for classic Alan Wake.',
        backupEligible: false
      },
      {
        id: 'win-steam-classic-pf',
        label: 'Steam classic install Program Files',
        kind: 'install',
        path: '{programfiles}/Steam/steamapps/common/Alan Wake',
        description: 'Alternate Steam library candidate under Program Files.',
        backupEligible: false
      },
      {
        id: 'win-steam-remastered-x86',
        label: 'Steam remastered install x86',
        kind: 'install',
        path: '{programfilesx86}/Steam/steamapps/common/Alan Wake Remastered',
        description: 'Steam candidate for Alan Wake Remastered if installed through Steam.',
        backupEligible: false
      },
      {
        id: 'win-epic-remastered',
        label: 'Epic Games Remastered install',
        kind: 'install',
        path: '{programfiles}/Epic Games/AlanWakeRemastered',
        description: 'Common Epic Games install folder candidate for Alan Wake Remastered.',
        backupEligible: false
      },
      {
        id: 'win-epic-remastered-spaced',
        label: 'Epic Games Remastered spaced install',
        kind: 'install',
        path: '{programfiles}/Epic Games/Alan Wake Remastered',
        description: 'Alternate Epic Games folder spelling candidate.',
        backupEligible: false
      },
      {
        id: 'win-gog-classic',
        label: 'GOG Galaxy classic install',
        kind: 'install',
        path: '{programfilesx86}/GOG Galaxy/Games/Alan Wake',
        description: 'Common GOG Galaxy install candidate.',
        backupEligible: false
      },
      {
        id: 'win-gog-classic-pf',
        label: 'GOG Program Files classic install',
        kind: 'install',
        path: '{programfiles}/GOG Galaxy/Games/Alan Wake',
        description: 'Alternate GOG install candidate under Program Files.',
        backupEligible: false
      }
    ],
    features: [
      {
        id: 'scan_running_game',
        name: 'Detect Running Game',
        description: 'Uses Windows tasklist through the Rust backend and only matches the Alan Wake executable allowlist.',
        type: 'process_scan',
        safe: true,
        defaultEnabled: false,
        hotkey: 'SCAN'
      },
      {
        id: 'find_game_folders',
        name: 'Find Save / Config / Install Folders',
        description: 'Scans Windows Documents, AppData, LocalAppData, Steam, Epic, and GOG candidates.',
        type: 'open_folder',
        safe: true,
        defaultEnabled: false,
        hotkey: 'F1'
      },
      {
        id: 'backup_found_folders',
        name: 'Backup Save / Config Folders',
        description: 'Copies found save/config folders into Documents\ModBox Backups before you edit anything.',
        type: 'save_backup',
        safe: true,
        defaultEnabled: false,
        hotkey: 'F2'
      },
      {
        id: 'flashlight_battery_slot',
        name: 'Flashlight Battery Slot',
        description: 'Trainer-style slot reserved for an exact-version offline plugin. Current build stores local UI state only.',
        type: 'local_toggle',
        safe: true,
        defaultEnabled: false,
        hotkey: 'F3'
      },
      {
        id: 'ammo_slot',
        name: 'Ammo Slot',
        description: 'Trainer-style slot reserved for an exact-version offline plugin. Current build stores local UI state only.',
        type: 'local_toggle',
        safe: true,
        defaultEnabled: false,
        hotkey: 'F4'
      },
      {
        id: 'no_reload_slot',
        name: 'No Reload Slot',
        description: 'Trainer-style slot reserved for an exact-version offline plugin. Current build stores local UI state only.',
        type: 'local_toggle',
        safe: true,
        defaultEnabled: false,
        hotkey: 'F5'
      },
      {
        id: 'focus_boost_slot',
        name: 'Focus / Light Slot',
        description: 'Trainer-style slot reserved for an exact-version offline plugin. Current build stores local UI state only.',
        type: 'local_toggle',
        safe: true,
        defaultEnabled: false,
        hotkey: 'F6'
      },
      {
        id: 'version_pinned_memory_plugin',
        name: 'Exact-Version Memory Plugin Connector',
        description: 'Locked until you add exact game-build signatures and a legal offline-only plugin for your own install.',
        type: 'memory_plugin_placeholder',
        safe: true,
        defaultEnabled: false,
        hotkey: 'LOCKED',
        locked: true,
        lockedReason: 'This Windows build intentionally exposes no generic arbitrary memory writer.'
      }
    ]
  }
];
