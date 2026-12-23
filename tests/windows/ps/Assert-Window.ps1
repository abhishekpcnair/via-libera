# W2 acceptance 8: the window title is "Via Libera", and a second launch opens no second app (single instance, D-21).
param([Parameter(Mandatory)][string]$Exe, [string]$Title = 'Via Libera')
$ErrorActionPreference = 'Stop'
$name = [IO.Path]::GetFileNameWithoutExtension($Exe)
$fail = @()

$first = Get-Process -Name $name -ErrorAction SilentlyContinue | Where-Object { $_.MainWindowHandle -ne 0 }
if (@($first).Count -ne 1) { $fail += "expected one $name window, found $(@($first).Count)" }
elseif ($first.MainWindowTitle -ne $Title) { $fail += "window title is '$($first.MainWindowTitle)', expected '$Title'" }
else { Write-Host "window title: $($first.MainWindowTitle)" }

Start-Process -FilePath $Exe | Out-Null
Start-Sleep -Seconds 8
$all = @(Get-Process -Name $name -ErrorAction SilentlyContinue)
Write-Host "processes named ${name} after a second launch: $($all.Count)"
if ($all.Count -ne 1) { $fail += "a second launch left $($all.Count) $name processes" }
if (@($first).Count -eq 1 -and $all.Count -ge 1 -and $all[0].Id -ne $first.Id) { $fail += 'the first app was replaced' }

if ($fail) { $fail | ForEach-Object { Write-Host "::error::$_" }; exit 1 }
