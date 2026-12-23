# W2 acceptance 5: drive the native Save or Open dialog with UI Automation: type the path, press Save or Open.
param([Parameter(Mandatory)][ValidateSet('save', 'open')][string]$Kind, [Parameter(Mandatory)][string]$Path, [int]$TimeoutSec = 30)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName UIAutomationClient, UIAutomationTypes
$AE = [System.Windows.Automation.AutomationElement]
$TS = [System.Windows.Automation.TreeScope]
$root = $AE::RootElement
$isDialog = New-Object System.Windows.Automation.PropertyCondition($AE::ClassNameProperty, '#32770')

$dialog = $null
$end = (Get-Date).AddSeconds($TimeoutSec)
while (-not $dialog -and (Get-Date) -lt $end) {
  # the common dialog is a top-level window, or owned by the app window
  $dialog = $root.FindFirst($TS::Children, $isDialog)
  if (-not $dialog) { $dialog = $root.FindFirst($TS::Descendants, $isDialog) }
  if (-not $dialog) { Start-Sleep -Milliseconds 300 }
}
if (-not $dialog) { Write-Host "::error::no $Kind dialog within $TimeoutSec s"; exit 1 }
Write-Host "dialog: $($dialog.Current.Name)"

# "File name" edit: AutomationId 1001 in the Save dialog, 1148 (combo with an edit) in the Open dialog
$edit = $null
foreach ($id in '1001', '1148') {
  $c = $dialog.FindFirst($TS::Descendants, (New-Object System.Windows.Automation.PropertyCondition($AE::AutomationIdProperty, $id)))
  if ($c) {
    if ($c.Current.ControlType -ne [System.Windows.Automation.ControlType]::Edit) {
      $c = $c.FindFirst($TS::Descendants, (New-Object System.Windows.Automation.PropertyCondition($AE::ControlTypeProperty, [System.Windows.Automation.ControlType]::Edit)))
    }
    if ($c) { $edit = $c; break }
  }
}
if (-not $edit) { Write-Host '::error::no file name field in the dialog'; exit 1 }
$edit.GetCurrentPattern([System.Windows.Automation.ValuePattern]::Pattern).SetValue($Path)

# the default button has AutomationId 1 (Save / Open)
$ok = $dialog.FindFirst($TS::Descendants, (New-Object System.Windows.Automation.AndCondition(
      (New-Object System.Windows.Automation.PropertyCondition($AE::AutomationIdProperty, '1')),
      (New-Object System.Windows.Automation.PropertyCondition($AE::ControlTypeProperty, [System.Windows.Automation.ControlType]::Button)))))
if (-not $ok) { Write-Host '::error::no Save/Open button'; exit 1 }
$ok.GetCurrentPattern([System.Windows.Automation.InvokePattern]::Pattern).Invoke()

for ($i = 0; $i -lt 50; $i++) {
  try { $null = $dialog.Current.Name; Start-Sleep -Milliseconds 200 } catch { break }
}
if ($Kind -eq 'save') {
  for ($i = 0; $i -lt 50 -and -not (Test-Path -LiteralPath $Path); $i++) { Start-Sleep -Milliseconds 200 }
  if (-not (Test-Path -LiteralPath $Path)) { Write-Host "::error::the copy was not written to $Path"; exit 1 }
  Write-Host "saved: $Path ($((Get-Item -LiteralPath $Path).Length) bytes)"
}
