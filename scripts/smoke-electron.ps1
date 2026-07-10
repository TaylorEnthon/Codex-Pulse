$ErrorActionPreference = "Stop"

$electronPath = "D:\project\Codex-Pulse\node_modules\electron\dist\electron.exe"
$markerPath = "D:\project\Codex-Pulse\.electron-smoke-ready"

Remove-Item -LiteralPath $markerPath -ErrorAction SilentlyContinue
Start-Process -FilePath $electronPath -ArgumentList ".", "--codex-pulse-smoke", "--codex-pulse-smoke-file=$markerPath" -WorkingDirectory "D:\project\Codex-Pulse" -PassThru | Out-Null

for ($i = 0; $i -lt 20; $i++) {
  if (Test-Path -LiteralPath $markerPath) { break }
  Start-Sleep -Milliseconds 500
}

if (Test-Path -LiteralPath $markerPath) {
  Remove-Item -LiteralPath $markerPath -ErrorAction SilentlyContinue
  Get-Process electron -ErrorAction SilentlyContinue |
    Where-Object { $_.Path -eq "D:\project\Codex-Pulse\node_modules\electron\dist\electron.exe" } |
    Stop-Process -Force
  "electron-smoke-ready"
  exit 0
}

exit 1
