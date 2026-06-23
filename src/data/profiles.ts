import type { GameProfile } from '../types';

export const profiles: GameProfile[] = [
  {
    gameId: 'toy-demo-game',
    name: 'Toy Demo Game',
    exeNames: ['toy_game.py', 'python', 'python.exe', 'python3'],
    mode: 'toy-demo',
    allowedModding: true,
    antiCheatProtected: false,
    features: [
      {
        id: 'infinite_health',
        name: 'Infinite Health',
        description: 'Keeps the toy demo health high using app-local simulated state.',
        type: 'simulated_state',
        safe: true,
        defaultEnabled: false,
      },
      {
        id: 'stamina_lock',
        name: 'Lock Stamina',
        description: 'Locks stamina in the toy demo simulated state.',
        type: 'simulated_state',
        safe: true,
        defaultEnabled: false,
      },
      {
        id: 'xp_multiplier_config',
        name: 'XP Multiplier Config',
        description: 'Example config-edit feature for games that officially allow config mods.',
        type: 'config_edit',
        safe: true,
        defaultEnabled: false,
      },
    ],
  },
];
