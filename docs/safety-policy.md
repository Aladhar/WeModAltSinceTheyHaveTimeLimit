# Safety Policy

This app is for legitimate modding only.

## Allowed

- Offline single-player games
- Officially moddable games
- Your own test games
- Save/config editing where permitted
- Memory reading/writing for games that explicitly allow trainer-style mods

## Blocked

The project must not implement or assist with:

- Online multiplayer cheating
- Anti-cheat bypassing
- Kernel drivers for hiding or bypassing detection
- DLL injection for stealth or anti-cheat evasion
- Process hiding
- Signature spoofing
- Ban evasion
- Undetected cheat claims
- Tampering with competitive matchmaking or ranked modes

## Required checks before a trainer action

Every trainer action must pass these gates:

1. The game profile exists in the local allowlist.
2. The profile is marked `allowedModding: true`.
3. The profile mode is `offline-only`, `single-player`, `official-mods`, or `toy-demo`.
4. The feature is marked `safe: true`.
5. The target process name exactly matches the profile allowlist.
6. The profile is not marked `antiCheatProtected: true`.
7. The user explicitly confirms the action in the UI.

If any gate fails, the app refuses the action.
