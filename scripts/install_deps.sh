#!/usr/bin/env bash
set -euo pipefail

npm install

echo "Node dependencies installed."
echo "For the desktop app, install Rust and Tauri OS prerequisites, then run: npm run tauri:dev"
