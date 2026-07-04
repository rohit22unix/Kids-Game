$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$pythonPath = Join-Path $projectRoot ".venv\Scripts\python.exe"
$runnerPath = Join-Path $projectRoot "run_webapp.py"
$pidFile = Join-Path $projectRoot ".webapp.pid"
$stdoutLog = Join-Path $projectRoot "webapp.out.log"
$stderrLog = Join-Path $projectRoot "webapp.err.log"

if (-not (Test-Path $pythonPath)) {
    Write-Error "Python virtual environment not found at .venv\\Scripts\\python.exe"
}

if (-not (Test-Path $runnerPath)) {
    Write-Error "Runner file run_webapp.py not found."
}

if (Test-Path $pidFile) {
    $existingPid = (Get-Content $pidFile | Select-Object -First 1).Trim()

    if ($existingPid) {
        $existingProcess = Get-Process -Id $existingPid -ErrorAction SilentlyContinue
        if ($existingProcess) {
            Write-Output "Web app already running (PID: $existingPid)."
            exit 0
        }
    }

    Remove-Item $pidFile -Force
}

$process = Start-Process -FilePath $pythonPath `
    -ArgumentList $runnerPath `
    -WorkingDirectory $projectRoot `
    -WindowStyle Hidden `
    -RedirectStandardOutput $stdoutLog `
    -RedirectStandardError $stderrLog `
    -PassThru

$process.Id | Set-Content -Path $pidFile -NoNewline
Write-Output "Web app started in background (PID: $($process.Id))."
Write-Output "Open http://127.0.0.1:5000"
