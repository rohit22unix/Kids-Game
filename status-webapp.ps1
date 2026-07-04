$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$pidFile = Join-Path $projectRoot ".webapp.pid"

if (-not (Test-Path $pidFile)) {
    Write-Output "Web app status: stopped"
    exit 0
}

$pidText = (Get-Content $pidFile | Select-Object -First 1).Trim()
if (-not $pidText) {
    Write-Output "Web app status: stopped (empty PID file)"
    exit 0
}

$process = Get-Process -Id $pidText -ErrorAction SilentlyContinue
if ($process) {
    Write-Output "Web app status: running (PID: $pidText)"
    Write-Output "URL: http://127.0.0.1:5000"
} else {
    Write-Output "Web app status: stopped (stale PID file found)"
}
