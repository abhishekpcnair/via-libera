# The CDP port for the Windows specs (D-08). WebView2 reads AdditionalBrowserArguments from the policy keys
# HKLM/HKCU\Software\Policies\Microsoft\Edge\WebView2\AdditionalBrowserArguments (value name: the exe, or *) before the
# WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS variable. On the runner the variable alone opened no port (v0.6.0-rc.5: app and
# WebView2 running, nothing on the port), so the test sets the policy for this exe too. Runner only: never on a learner's PC.
param([Parameter(Mandatory)][string]$Exe, [int]$Port = 9222)
$ErrorActionPreference = 'Stop'
$name = Split-Path -Leaf $Exe
$want = "--remote-debugging-port=$Port"
foreach ($root in 'HKLM:', 'HKCU:') {
  $k = "$root\Software\Policies\Microsoft\Edge\WebView2\AdditionalBrowserArguments"
  if (Test-Path $k) {
    $p = Get-ItemProperty $k
    $p.PSObject.Properties | Where-Object { $_.Name -notlike 'PS*' } | ForEach-Object { Write-Host "policy before: $k [$($_.Name)] = $($_.Value)" }
  }
  try {
    New-Item -Path $k -Force | Out-Null
    $old = (Get-ItemProperty $k -ErrorAction SilentlyContinue).'*'
    $value = if ($old -and $old -notmatch 'remote-debugging-port') { "$old $want" } else { $want }
    Set-ItemProperty -Path $k -Name $name -Value $value
    Write-Host "policy set: $k [$name] = $value"
  } catch {
    Write-Host "policy not set under $root : $($_.Exception.Message)"
  }
}
