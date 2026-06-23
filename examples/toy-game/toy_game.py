"""Harmless toy target for testing the ModBox UI.

This is not a real game trainer target. It just gives you a local process
that the UI can detect by name while you develop the profile system.
"""

from __future__ import annotations

import json
import random
import time
from pathlib import Path

STATE_PATH = Path(__file__).with_name('toy_state.json')


def load_state() -> dict[str, int]:
    if STATE_PATH.exists():
        return json.loads(STATE_PATH.read_text(encoding='utf-8'))
    return {'health': 100, 'stamina': 100, 'xp': 0}


def save_state(state: dict[str, int]) -> None:
    STATE_PATH.write_text(json.dumps(state, indent=2), encoding='utf-8')


def main() -> None:
    state = load_state()
    print('Toy Demo Game running. Leave this open, then click Scan in ModBox.')
    print(f'State file: {STATE_PATH}')

    while True:
        state['health'] = max(0, state['health'] - random.randint(0, 3))
        state['stamina'] = max(0, state['stamina'] - random.randint(0, 4))
        state['xp'] += random.randint(1, 5)
        save_state(state)
        print(state, flush=True)
        time.sleep(2)


if __name__ == '__main__':
    main()
