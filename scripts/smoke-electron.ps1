$ErrorActionPreference = "Stop"

$electronPath = "D:\project\Codex-Pulse\node_modules\electron\dist\electron.exe"

Get-Process electron -ErrorAction SilentlyContinue |
  Where-Object { $_.Path -eq $electronPath } |
  Stop-Process

Start-Process `
  -FilePath $electronPath `
  -ArgumentList "." `
  -WorkingDirectory "D:\project\Codex-Pulse" `
  -PassThru | Out-Null

Start-Sleep -Seconds 5

$alive = Get-Process electron -ErrorAction SilentlyContinue |
  Where-Object { $_.Path -eq $electronPath } |
  Select-Object -First 1

if ($alive) {
  "electron-started pid=$($alive.Id)"
  Get-Process electron -ErrorAction SilentlyContinue |
    Where-Object { $_.Path -eq $electronPath } |
    Stop-Process
  exit 0
}

"electron-exited"
exit 1
