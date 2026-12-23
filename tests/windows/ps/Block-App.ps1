# W2 acceptance 6: an outbound Windows Firewall block rule on the app's exe (the Rust update check runs there).
param([Parameter(Mandatory)][string]$Exe, [switch]$Remove)
$ErrorActionPreference = 'Stop'
$name = 'Via Libera smoke: block outbound'
Get-NetFirewallRule -DisplayName $name -ErrorAction SilentlyContinue | Remove-NetFirewallRule
if (-not $Remove) {
  New-NetFirewallRule -DisplayName $name -Direction Outbound -Program $Exe -Action Block -Profile Any | Out-Null
  Write-Host "outbound blocked for $Exe"
} else { Write-Host 'block rule removed' }
