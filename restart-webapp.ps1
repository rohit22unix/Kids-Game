$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$stopScript = Join-Path $projectRoot "stop-webapp.ps1"
$startScript = Join-Path $projectRoot "start-webapp.ps1"

& $stopScript
& $startScript
