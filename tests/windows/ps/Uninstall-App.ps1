# Silent uninstall from the HKCU entry. Asserts the entry and the app folder are gone and the data folder stays
# (docs/WINDOWS.md: "a silent uninstall keeps the data").
$ErrorActionPreference = 'Stop'
$entry = Get-ChildItem 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall' |
  ForEach-Object { Get-ItemProperty $_.PSPath } | Where-Object { $_.DisplayName -eq 'Via Libera' } | Select-Object -First 1
if (-not $entry) { Write-Host '::error::no HKCU uninstall entry'; exit 1 }
$cmd = $entry.UninstallString.Trim('"')
Get-Process | Where-Object { $_.Path -and $_.Path.StartsWith((Join-Path $env:LOCALAPPDATA 'Via Libera')) } | Stop-Process -Force
$p = Start-Process -FilePath $cmd -ArgumentList '/S' -Wait -PassThru
# the NSIS uninstaller copies itself to %TEMP% and returns at once; wait for the entry to go
for ($i = 0; $i -lt 60 -and (Test-Path $entry.PSPath); $i++) { Start-Sleep -Seconds 1 }
$fail = @()
if (Test-Path $entry.PSPath) { $fail += 'the HKCU uninstall entry is still there' }
if (Test-Path (Join-Path $env:LOCALAPPDATA 'Via Libera\*.exe')) { $fail += 'the app exe is still there' }
$data = Join-Path $env:LOCALAPPDATA 'it.vialibera.app'
if (-not (Test-Path $data)) { $fail += "the data folder $data is gone after a silent uninstall" } else { Write-Host "data kept: $data" }
Write-Host "uninstaller exit code: $($p.ExitCode)"
if ($fail) { $fail | ForEach-Object { Write-Host "::error::$_" }; exit 1 }
