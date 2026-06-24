# Game Profile Format

The current app ships one profile: `alan-wake`.

Important fields:

- `gameId`: lowercase slug used for local state and backups.
- `exeNames`: exact executable allowlist.
- `resourceLocations`: save/config/install/bottle path candidates.
- `features`: UI rows and safe actions.

Path tokens supported by the Rust backend:

- `{home}`
- `{documents}`
- `{appdata}`
- `{localappdata}`
- `{userprofile}`

Wildcard path segments with `*` are supported for bottle scanning, for example:

```text
{home}/Library/Application Support/CrossOver/Bottles/*/drive_c/users/*/Documents/Remedy/AlanWake
```

For safety, opening and backup operations canonicalize paths and only operate inside the user home directory.
