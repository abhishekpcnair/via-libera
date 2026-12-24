# W2 acceptance 5: drive the native Save or Open dialog: type the path, press Save or Open.
# The dialog is found with UI Automation (class #32770, owned by the app's or its WebView2's process), and
# driven through Win32: UI Automation does not expose the "File name" field of the current common dialog (seen on
# v0.6.0-rc.6 and locally: only the folder view's columns), while its Edit (1001 in Save, under ComboBoxEx32 1148 in
# Open) and the default button (1) are plain child windows (D-62).
param(
  [Parameter(Mandatory)][ValidateSet('save', 'open')][string]$Kind,
  [Parameter(Mandatory)][string]$Path,
  [int]$TimeoutSec = 30,
  [string]$ProcessName = 'via-libera'
)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName UIAutomationClient, UIAutomationTypes
if (-not ('VlWin' -as [type])) {
  Add-Type @'
using System; using System.Text; using System.Runtime.InteropServices; using System.Collections.Generic;
public static class VlWin {
  public delegate bool EnumProc(IntPtr h, IntPtr l);
  [DllImport("user32.dll")] public static extern bool EnumChildWindows(IntPtr p, EnumProc f, IntPtr l);
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] public static extern int GetClassName(IntPtr h, StringBuilder s, int n);
  [DllImport("user32.dll")] public static extern IntPtr GetParent(IntPtr h);
  [DllImport("user32.dll")] public static extern int GetDlgCtrlID(IntPtr h);
  [DllImport("user32.dll")] public static extern IntPtr GetDlgItem(IntPtr h, int id);
  [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll")] public static extern bool IsWindow(IntPtr h);
  [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h);
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] public static extern IntPtr SendMessage(IntPtr h, uint m, IntPtr w, string l);
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] public static extern IntPtr SendMessage(IntPtr h, uint m, IntPtr w, StringBuilder l);
  [DllImport("user32.dll")] public static extern bool PostMessage(IntPtr h, uint m, IntPtr w, IntPtr l);
  [DllImport("user32.dll")] public static extern IntPtr SendMessage(IntPtr h, uint m, IntPtr w, IntPtr l);
  public static string Cls(IntPtr h) { var s = new StringBuilder(256); GetClassName(h, s, 256); return s.ToString(); }
  // WM_GETTEXT: GetWindowText cannot read a control of another process
  public static string Text(IntPtr h) { var s = new StringBuilder(1024); SendMessage(h, 0x000D, (IntPtr)1024, s); return s.ToString(); }
  public static List<IntPtr> Kids(IntPtr p) { var l = new List<IntPtr>(); EnumChildWindows(p, (h, x) => { l.Add(h); return true; }, IntPtr.Zero); return l; }
}
'@
}
$AE = [System.Windows.Automation.AutomationElement]
$TS = [System.Windows.Automation.TreeScope]
$isDialog = New-Object System.Windows.Automation.PropertyCondition($AE::ClassNameProperty, '#32770')
# the Save dialog belongs to the app (Tauri's dialog plugin), the Open dialog to WebView2 (the page's file input)
$pids = @(Get-Process -Name $ProcessName, msedgewebview2 -ErrorAction SilentlyContinue | ForEach-Object { $_.Id })

$dialog = $null
$end = (Get-Date).AddSeconds($TimeoutSec)
while (-not $dialog -and (Get-Date) -lt $end) {
  # the common dialog is a top-level window, or owned by the app window; prefer one of the app's own
  $all = @($AE::RootElement.FindAll($TS::Children, $isDialog)) + @($AE::RootElement.FindAll($TS::Descendants, $isDialog))
  $dialog = $all | Where-Object { $pids -contains $_.Current.ProcessId } | Select-Object -First 1
  if (-not $dialog -and -not $pids) { $dialog = $all | Select-Object -First 1 }
  if (-not $dialog) { Start-Sleep -Milliseconds 300 }
}
if (-not $dialog) { Write-Host "::error::no $Kind dialog within $TimeoutSec s"; [Console]::Error.WriteLine("no $Kind dialog within $TimeoutSec s"); exit 1 }
$h = [IntPtr]$dialog.Current.NativeWindowHandle
Write-Host "dialog: $($dialog.Current.Name) (hwnd $h, pid $($dialog.Current.ProcessId))"

# the File name edit: id 1001 (Save), or the Edit inside ComboBox inside ComboBoxEx32 id 1148 (Open)
$edit = [IntPtr]::Zero
$end = (Get-Date).AddSeconds(10)
while ($edit -eq [IntPtr]::Zero -and (Get-Date) -lt $end) {
  foreach ($k in [VlWin]::Kids($h)) {
    if ([VlWin]::Cls($k) -ne 'Edit' -or -not [VlWin]::IsWindowVisible($k)) { continue }
    $p = [VlWin]::GetParent($k); $gp = [VlWin]::GetParent($p)
    if ([VlWin]::GetDlgCtrlID($k) -eq 1001 -or [VlWin]::GetDlgCtrlID($gp) -eq 1148 -or [VlWin]::GetDlgCtrlID($p) -eq 1148) { $edit = $k; break }
  }
  if ($edit -eq [IntPtr]::Zero) { Start-Sleep -Milliseconds 300 }
}
if ($edit -eq [IntPtr]::Zero) { Write-Host '::error::no file name field in the dialog'; [Console]::Error.WriteLine('no file name field in the dialog'); exit 1 }
# type the path into the field, as keystrokes posted to the edit: WM_SETTEXT alone is not seen by the dialog (it then
# returns the default name), the edit has no UI Automation value pattern, and SetFocus is refused from a background
# process. Select all, clear, post one WM_CHAR per character, then WM_COMMAND IDOK to the dialog (tried on Windows 11).
$null = [VlWin]::SendMessage($edit, 0x00B1, [IntPtr]0, [IntPtr](-1)) # EM_SETSEL all
$null = [VlWin]::SendMessage($edit, 0x0303, [IntPtr]::Zero, [IntPtr]::Zero) # WM_CLEAR
foreach ($ch in $Path.ToCharArray()) { $null = [VlWin]::PostMessage($edit, 0x0102, [IntPtr][int]$ch, [IntPtr]1) } # WM_CHAR
for ($i = 0; $i -lt 25 -and -not ([VlWin]::Text($edit)).StartsWith($Path.Substring(0, [Math]::Min(3, $Path.Length))); $i++) { Start-Sleep -Milliseconds 200 }
Start-Sleep -Milliseconds 800
Write-Host "file name field: $([VlWin]::Text($edit))"
$null = [VlWin]::PostMessage($h, 0x0111, [IntPtr]1, [IntPtr]::Zero) # WM_COMMAND IDOK

for ($i = 0; $i -lt 100 -and [VlWin]::IsWindow($h); $i++) { Start-Sleep -Milliseconds 200 }
if ([VlWin]::IsWindow($h)) { Write-Host '::error::the dialog is still open after Save/Open'; [Console]::Error.WriteLine('the dialog is still open'); exit 1 }
if ($Kind -eq 'save') {
  for ($i = 0; $i -lt 50 -and -not (Test-Path -LiteralPath $Path); $i++) { Start-Sleep -Milliseconds 200 }
  if (-not (Test-Path -LiteralPath $Path)) { Write-Host "::error::the copy was not written to $Path"; [Console]::Error.WriteLine("not written: $Path"); exit 1 }
  Write-Host "saved: $Path ($((Get-Item -LiteralPath $Path).Length) bytes)"
}
