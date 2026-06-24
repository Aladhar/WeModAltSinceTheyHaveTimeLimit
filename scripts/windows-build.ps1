$ErrorActionPreference = "Stop"
Set-Location (Split-Path -Parent $PSScriptRoot)

if (Test-Path "package-lock.json") {
  npm ci
} else {
  npm install
}

npm run typecheck
npm run build
npm run tauri:build

Write-Host "`nBuild finished. Check these folders:" -ForegroundColor Green
Write-Host "src-tauri\target\release\bundle\nsis"
Write-Host "src-tauri\target\release\"
