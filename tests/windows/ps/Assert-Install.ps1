# W2 acceptance 1, W4: the app is installed per user and nothing machine-wide changed.
# - the uninstall entry is under HKCU (DisplayVersion = -Version), none under HKLM
# - the app lies under %LOCALAPPDATA%\Via Libera, its exe has ProductVersion -Version
# - nothing new under Program Files, Program Files (x86) or the HKLM uninstall keys (against Install-App's snapshot)
# Exports VL_APP_EXE for the later steps.
param(
  [Parameter(Mandatory)][string]$Version,
  [string]$Snapshot = (Join-Path $env:RUNNER_TEMP 'vl-machine-before.json')
)
$ErrorActionPreference = 'Stop'
$fail = @()

$entry = Get-ChildItem 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall' |
  ForEach-Object { Get-ItemProperty $_.PSPath } | Where-Object { $_.DisplayName -eq 'Via Libera' } | Select-Object -First 1
if (-not $entry) { $fail += 'no HKCU uninstall entry for Via Libera' }
else {
  Write-Host "HKCU entry: DisplayVersion $($entry.DisplayVersion), InstallLocation $($entry.InstallLocation)"
  if ($entry.DisplayVersion -ne $Version) { $fail += "HKCU DisplayVersion is $($entry.DisplayVersion), expected $Version" }
}

$dir = Join-Path $env:LOCALAPPDATA 'Via Libera'
$exe = Get-ChildItem -LiteralPath $dir -Filter '*.exe' -ErrorAction SilentlyContinue | Where-Object { $_.Name -notmatch '^uninstall' } | Select-Object -First 1
if (-not $exe) { $fail += "no app exe under $dir" }
else {
  $pv = $exe.VersionInfo.ProductVersion
  Write-Host "exe: $($exe.FullName), ProductVersion $pv"
  if (-not ($pv -eq $Version -or $pv -like "$Version.*" -or $pv -like "$Version+*")) { $fail += "exe ProductVersion is $pv, expected $Version" }
  if ($env:GITHUB_ENV) { "VL_APP_EXE=$($exe.FullName)" | Add-Content $env:GITHUB_ENV }
}

if (Test-Path $Snapshot) {
  $before = Get-Content -Raw $Snapshot | ConvertFrom-Json
  $now = [ordered]@{
    programFiles    = @(Get-ChildItem $env:ProgramFiles -Name)
    programFilesX86 = @(Get-ChildItem ${env:ProgramFiles(x86)} -Name)
    hklmUninstall   = @(@(
        'HKLM:\Software\Microsoft\Windows\CurrentVersion\Uninstall',
        'HKLM:\Software\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall'
      ) | Where-Object { Test-Path $_ } | ForEach-Object { Get-ChildItem $_ -Name })
  }
  foreach ($k in 'programFiles', 'programFilesX86', 'hklmUninstall') {
    $new = @($now[$k] | Where-Object { @($before.$k) -notcontains $_ })
    if ($new.Count) { $fail += "new under ${k}: $($new -join ', ')" }
  }
} else { $fail += "no snapshot $Snapshot (run Install-App.ps1 first)" }
$hklm = @(
  'HKLM:\Software\Microsoft\Windows\CurrentVersion\Uninstall',
  'HKLM:\Software\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall'
) | Where-Object { Test-Path $_ } | ForEach-Object { Get-ChildItem $_ } | ForEach-Object { Get-ItemProperty $_.PSPath } |
  Where-Object { $_.DisplayName -eq 'Via Libera' }
if ($hklm) { $fail += 'a Via Libera uninstall entry is under HKLM' }

if ($env:GITHUB_STEP_SUMMARY) {
  "| Install check ($Version) | Value |`n|---|---|`n| HKCU DisplayVersion | $($entry.DisplayVersion) |`n| Exe | $($exe.FullName) |`n| ProductVersion | $($exe.VersionInfo.ProductVersion) |`n| Problems | $($fail.Count) |" | Add-Content $env:GITHUB_STEP_SUMMARY
}
if ($fail) { $fail | ForEach-Object { Write-Host "::error::$_" }; exit 1 }
