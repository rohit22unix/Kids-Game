$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$pidFile = Join-Path $projectRoot ".webapp.pid"

if (-not (Test-Path $pidFile)) {
    Write-Output "Web app is not running (no PID file)."
    exit 0
}

$pidText = (Get-Content $pidFile | Select-Object -First 1).Trim()
if (-not $pidText) {
    Remove-Item $pidFile -Force
    Write-Output "PID file was empty. Cleaned up."
    exit 0
}

$process = Get-Process -Id $pidText -ErrorAction SilentlyContinue
if ($process) {
    Stop-Process -Id $pidText -Force
    Write-Output "Stopped web app (PID: $pidText)."
} else {
    Write-Output "Process $pidText not found. Removing stale PID file."
}

Remove-Item $pidFile -Force
