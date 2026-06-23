# Game Profile Format

Profiles live in `profiles/*.json`.

Example:

```json
{
  "gameId": "toy-demo-game",
  "name": "Toy Demo Game",
  "exeNames": ["toy_game.py", "python", "python.exe"],
  "mode": "toy-demo",
  "allowedModding": true,
  "antiCheatProtected": false,
  "features": [
    {
      "id": "infinite_health",
      "name": "Infinite Health",
      "description": "Keeps the toy demo health high.",
      "type": "simulated_state",
      "safe": true,
      "defaultEnabled": false
    }
  ]
}
```

## Fields

- `gameId`: stable lowercase ID
- `name`: display name
- `exeNames`: exact process names the app may detect
- `mode`: `toy-demo`, `offline-only`, `single-player`, or `official-mods`
- `allowedModding`: must be `true`
- `antiCheatProtected`: must be `false`
- `features`: list of safe actions

## Feature types

Current MVP:

- `simulated_state`: writes to app-local state only
- `config_edit`: planned profile-driven config file edits
- `official_mod_install`: planned official mod-folder installer
- `memory_adapter`: planned per-game plugin interface only

No arbitrary process or arbitrary address editing should be exposed.
