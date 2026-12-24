# update-rehearsal: make sure the local update server answers on 127.0.0.1:8787 before a phase (rc.8: it logged no
# request at all). Starts it again when it does not answer; prints its log so far.
param([Parameter(Mandatory)][string]$Folder, [Parameter(Mandatory)][string]$Log)
$ErrorActionPreference = 'Stop'
function Test-Serve { try { $null = Invoke-WebRequest -UseBasicParsing -TimeoutSec 5 'http://127.0.0.1:8787/ping'; $true } catch { $_.Exception.Response -ne $null } }
if (-not (Test-Serve)) {
  Write-Host '::warning::the update server did not answer on 127.0.0.1:8787; starting it again'
  Start-Process node -ArgumentList (Join-Path $PWD 'tests/windows/serve-update.mjs'), $Folder -RedirectStandardOutput $Log -RedirectStandardError "$Log.err" -WindowStyle Hidden
  for ($i = 0; $i -lt 20 -and -not (Test-Serve); $i++) { Start-Sleep -Milliseconds 500 }
  if (-not (Test-Serve)) { Write-Host '::error::the update server does not start'; Get-Content "$Log.err" -ErrorAction SilentlyContinue; exit 1 }
}
Write-Host 'update server answers on 127.0.0.1:8787'
Get-Content $Log -ErrorAction SilentlyContinue | Select-Object -Last 20
