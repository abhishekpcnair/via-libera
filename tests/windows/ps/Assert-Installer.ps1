# W2 acceptance 2 and 3: the installer asks for asInvoker, carries the WebView2 bootstrapper step, and is under 15 MB.
param([Parameter(Mandatory)][string]$Installer)
$ErrorActionPreference = 'Stop'
$fail = @()

$size = (Get-Item -LiteralPath $Installer).Length
Write-Host "installer size: $size bytes"
if ($size -gt 15MB) { $fail += "installer is $size bytes, over 15 MB" }

# asInvoker, read with mt.exe from the runner's Windows SDK (the tested form of "no admin prompt", D-08)
$mt = Get-ChildItem "${env:ProgramFiles(x86)}\Windows Kits\10\bin\*\x64\mt.exe" -ErrorAction SilentlyContinue | Sort-Object FullName | Select-Object -Last 1
if (-not $mt) { throw 'mt.exe not found in the Windows SDK' }
$manifest = Join-Path $env:RUNNER_TEMP 'installer.manifest'
& $mt.FullName -nologo "-inputresource:$Installer;#1" "-out:$manifest" | Out-Host
if ($LASTEXITCODE -ne 0) { throw "mt.exe exit $LASTEXITCODE" }
$xml = Get-Content -Raw $manifest
$level = [regex]::Match($xml, 'requestedExecutionLevel\s+level="([^"]+)"').Groups[1].Value
Write-Host "requestedExecutionLevel: $level"
if ($level -ne 'asInvoker') { $fail += "requestedExecutionLevel is '$level', not asInvoker" }

# The WebView2 bootstrapper step: 7-Zip lists the NSIS script as [NSIS].nsi; fall back to the raw installer strings
$found = $false
$sevenZip = 'C:\Program Files\7-Zip\7z.exe'
if (Test-Path $sevenZip) {
  $nsi = & $sevenZip e -so $Installer '[NSIS].nsi' 2>$null | Out-String
  if ($nsi -match 'MicrosoftEdgeWebview2Setup') { $found = $true; Write-Host 'bootstrapper step found in [NSIS].nsi' }
}
if (-not $found) {
  $bytes = [IO.File]::ReadAllBytes($Installer)
  foreach ($enc in @([Text.Encoding]::ASCII, [Text.Encoding]::Unicode)) {
    if ($enc.GetString($bytes).Contains('MicrosoftEdgeWebview2Setup')) { $found = $true; Write-Host "bootstrapper string found ($($enc.EncodingName))"; break }
  }
}
# The NSIS headers are LZMA-compressed and current 7-Zip no longer lists [NSIS].nsi (seen on v0.6.0-rc.3), so neither
# form above can see the name. Tauri's downloadBootstrapper step is the only user of the NSISdl download plugin in its
# template (NSISdl::download of go.microsoft.com/fwlink/p/?LinkId=2124703 to MicrosoftEdgeWebview2Setup.exe): the plugin
# in $PLUGINSDIR is the tested form of the step (D-62).
$how = if ($found) { 'name in the script or strings' } else { '' }
if (-not $found -and (Test-Path $sevenZip)) {
  $ver = (& $sevenZip i | Select-Object -First 3 | Out-String).Trim() -replace '\s+', ' '
  Write-Host "7-Zip: $ver"
  $list = & $sevenZip l $Installer | Out-String
  if ($list -match '\$PLUGINSDIR\\NSISdl\.dll') { $found = $true; $how = 'NSISdl download plugin in $PLUGINSDIR'; Write-Host "bootstrapper step: $how" }
}
if (-not $found) { $fail += 'no WebView2 bootstrapper step: no MicrosoftEdgeWebview2Setup in the script or strings, no NSISdl plugin' }

if ($env:GITHUB_STEP_SUMMARY) {
  "| Installer check | Value |`n|---|---|`n| Size | $([math]::Round($size / 1KB)) KB (limit 15360 KB) |`n| requestedExecutionLevel | $level |`n| WebView2 bootstrapper step | $found ($how) |" | Add-Content $env:GITHUB_STEP_SUMMARY
}
if ($fail) { $fail | ForEach-Object { Write-Host "::error::$_" }; exit 1 }
