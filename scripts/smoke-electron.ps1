$ErrorActionPreference = "Stop"

$process = Start-Process `
  -FilePath ".\node_modules\.bin\electron.cmd" `
  -ArgumentList "." `
  -WorkingDirectory "D:\project\Codex-Pulse" `
  -PassThru

Start-Sleep -Seconds 5

$alive = Get-Process -Id $process.Id -ErrorAction SilentlyContinue
if ($alive) {
  "electron-started pid=$($process.Id)"
  Stop-Process -Id $process.Id
  exit 0
}

"electron-exited"
exit 1
