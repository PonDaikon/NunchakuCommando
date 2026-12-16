<#
  GA4 と Search Console のレポートを作る（読み取り専用）。詳しくは docs/ANALYTICS.md「定期レポート」。
    powershell -NoProfile -ExecutionPolicy Bypass -File tools\analytics\report.ps1             今すぐ作る
    powershell -NoProfile -ExecutionPolicy Bypass -File tools\analytics\report.ps1 -Install    毎週月曜 9:30 に自動で作る（-Uninstall で解除）
    powershell -NoProfile -ExecutionPolicy Bypass -File tools\analytics\report.ps1 -KeyFile <鍵.json>  鍵を暗号化して保存
  鍵とレポートは %USERPROFILE%\.nunchaku-commando に置く。このリポジトリは公開なので、どちらも Git に入れないこと。
#>
param([switch]$Install, [switch]$Uninstall, [string]$KeyFile = '')
$ErrorActionPreference = 'Stop'
$task = 'NunchakuCommando-Analytics'
$store = Join-Path $env:USERPROFILE '.nunchaku-commando'
$key = Join-Path $store 'GCP_SA_JSON.sec'
if ($KeyFile) {
    New-Item -ItemType Directory -Force $store | Out-Null
    ConvertTo-SecureString ([IO.File]::ReadAllText($KeyFile)) -AsPlainText -Force | ConvertFrom-SecureString | Set-Content $key -Encoding ASCII
    Write-Host '鍵を保存しました。元のファイルは削除してください。'; return
}
if ($Uninstall) { Unregister-ScheduledTask -TaskName $task -Confirm:$false; Write-Host "解除しました: $task"; return }
if ($Install) {
    $a = New-ScheduledTaskAction -Execute 'powershell.exe' -Argument "-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File `"$PSCommandPath`""
    $s = New-ScheduledTaskSettingsSet -StartWhenAvailable -RunOnlyIfNetworkAvailable -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -ExecutionTimeLimit (New-TimeSpan -Minutes 10)
    $p = New-ScheduledTaskPrincipal -UserId "$env:USERDOMAIN\$env:USERNAME" -LogonType Interactive -RunLevel Limited
    Register-ScheduledTask -TaskName $task -Action $a -Trigger (New-ScheduledTaskTrigger -Weekly -DaysOfWeek Monday -At '09:30') -Settings $s -Principal $p -Description 'ヌンチャクコマンドー: GA4・Search Console の週次レポート' -Force | Out-Null
    Write-Host "登録しました: $task（毎週月曜 9:30）"; return
}
if (-not (Test-Path $key)) { throw '鍵がありません。-KeyFile で保存してください。' }
$b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR((ConvertTo-SecureString (Get-Content -Raw $key).Trim()))
try {
    $env:GOOGLE_SA_JSON = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)
    & (Join-Path $env:ProgramFiles 'nodejs\node.exe') (Join-Path $PSScriptRoot 'fetch.mjs') '--ga4=570006811' '--gsc=sc-domain:nunchaku-commando.com' "--out=$(Join-Path $store 'reports')"
    $code = $LASTEXITCODE
    # 公式サイトに『必殺技発動！』の古いロゴ・カード・画面が残っていないか（docs/LOCALIZATION.md）。結果は reports\site-assets.txt
    $out = Join-Path $store 'reports\site-assets.txt'
    try {
        [Console]::OutputEncoding = [Text.Encoding]::UTF8
        $r = & (Join-Path $env:ProgramFiles 'nodejs\node.exe') (Join-Path $PSScriptRoot '..\sync-game-assets.mjs') '--check' '--live'
        $h = if ($LASTEXITCODE -eq 0) { '問題なし' } elseif ($LASTEXITCODE -eq 3) { '要対応: 更新漏れがあります' } else { '確認できませんでした' }
    } catch { $h = '確認できませんでした'; $r = $_.Exception.Message }
    @("$(Get-Date -Format 'yyyy-MM-dd HH:mm') $h") + $r | Set-Content $out -Encoding UTF8
    exit $code
} finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b); Remove-Item Env:\GOOGLE_SA_JSON -ErrorAction SilentlyContinue }
