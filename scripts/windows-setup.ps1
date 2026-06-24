# ModBox Alan Wake Windows setup
# Run from the repository root in PowerShell.
$ErrorActionPreference = "Stop"

function Write-Step($Message) {
  Write-Host "`n==> $Message" -ForegroundColor Cyan
}

function Command-Exists($Name) {
  $null -ne (Get-Command $Name -ErrorAction SilentlyContinue)
}

Write-Step "Checking Windows package manager"
if (-not (Command-Exists winget)) {
  Write-Warning "winget was not found. Install dependencies manually: Node.js LTS, Rustup MSVC, Visual Studio Build Tools Desktop development with C++, and WebView2 Runtime."
} else {
  Write-Step "Installing Node.js LTS"
  winget install --id OpenJS.NodeJS.LTS --accept-package-agreements --accept-source-agreements -e

  Write-Step "Installing Rustup"
  winget install --id Rustlang.Rustup --accept-package-agreements --accept-source-agreements -e

  Write-Step "Installing Microsoft Edge WebView2 Runtime"
  winget install --id Microsoft.EdgeWebView2Runtime --accept-package-agreements --accept-source-agreements -e

  Write-Step "Installing Visual Studio 2022 Build Tools with C++ workload"
  winget install --id Microsoft.VisualStudio.2022.BuildTools --accept-package-agreements --accept-source-agreements -e --override "--wait --passive --norestart --add Microsoft.VisualStudio.Workload.VCTools --includeRecommended"
}

Write-Step "Refreshing PATH for this shell"
$env:Path = [System.Environment]::GetEnvironmentVariable("Path", "Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path", "User")

if (Command-Exists rustup) {
  Write-Step "Selecting Rust stable-msvc toolchain"
  rustup default stable-msvc
}

if (-not (Command-Exists npm)) {
  throw "npm was not found after setup. Close/reopen PowerShell, or install Node.js LTS manually."
}

Write-Step "Installing project Node dependencies"
npm install

Write-Step "Checking frontend build"
npm run typecheck
npm run build

Write-Host "`nSetup complete." -ForegroundColor Green
Write-Host "Run desktop dev mode with: npm run tauri:dev"
Write-Host "Build the Windows installer with: npm run tauri:build"
