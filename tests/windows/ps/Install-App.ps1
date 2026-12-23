# W2 acceptance 1: silent per-user install. The first call keeps a snapshot of Program Files and the HKLM uninstall
# keys, so Assert-Install.ps1 can show that nothing new appeared there (also after an update).
param(
  [Parameter(Mandatory)][string]$Installer,
  [string]$Snapshot = (Join-Path $env:RUNNER_TEMP 'vl-machine-before.json')
)
$ErrorActionPreference = 'Stop'

function Get-MachineState {
  $uninstall = @(
    'HKLM:\Software\Microsoft\Windows\CurrentVersion\Uninstall',
    'HKLM:\Software\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall'
  ) | Where-Object { Test-Path $_ } | ForEach-Object { Get-ChildItem $_ -Name | ForEach-Object { "$_" } }
  [ordered]@{
    programFiles    = @(Get-ChildItem $env:ProgramFiles -Name)
    programFilesX86 = @(Get-ChildItem ${env:ProgramFiles(x86)} -Name)
    hklmUninstall   = @($uninstall)
  }
}

if (-not (Test-Path $Snapshot)) { Get-MachineState | ConvertTo-Json -Depth 3 | Set-Content -Encoding utf8 $Snapshot }

$p = Start-Process -FilePath $Installer -ArgumentList '/S' -Wait -PassThru
Write-Host "installer exit code: $($p.ExitCode)"
if ($p.ExitCode -ne 0) { Write-Host "::error::setup.exe /S exited $($p.ExitCode)"; exit 1 }
