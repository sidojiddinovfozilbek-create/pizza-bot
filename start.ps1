# Pizza bot: serverni va tunnelni yashirin (oynasiz) ishga tushiradi
Set-Location $PSScriptRoot
Write-Host "Eski jarayonlar to'xtatilmoqda..."
Get-Process node, cloudflared -ErrorAction SilentlyContinue | Stop-Process -Force
Start-Sleep -Seconds 2
Remove-Item tunnel.log, tunnel.out.log, server.log, server.err.log -ErrorAction SilentlyContinue

$tun = $null
$found = Get-ChildItem -Path $PSScriptRoot -Filter "cloudflared*.exe" -ErrorAction SilentlyContinue | Select-Object -First 1
if ($found) { $tun = $found.FullName }
if (-not $tun) {
  $cmd = Get-Command cloudflared -ErrorAction SilentlyContinue
  if ($cmd) { $tun = $cmd.Source }
}
if (-not $tun) {
  Write-Host "XATO: cloudflared fayli topilmadi." -ForegroundColor Red
  Write-Host "Bu papka: $PSScriptRoot"
  Write-Host "cloudflared.exe ni shu papkaga ko'chiring va qayta urining."
  Start-Sleep -Seconds 20
  exit 1
}

Write-Host "Tunnel ishga tushmoqda..."
Start-Process -FilePath $tun -ArgumentList "tunnel --url http://localhost:3000" -WindowStyle Hidden `
  -RedirectStandardError "tunnel.log" -RedirectStandardOutput "tunnel.out.log"

$url = $null
for ($i = 0; $i -lt 60 -and -not $url; $i++) {
  Start-Sleep -Seconds 1
  try {
    $txt = [System.IO.File]::Open("$PSScriptRoot\tunnel.log", 'Open', 'Read', 'ReadWrite') |
      ForEach-Object { $r = New-Object System.IO.StreamReader($_); $t = $r.ReadToEnd(); $r.Close(); $t }
    if ($txt -match 'https://[a-z0-9-]+\.trycloudflare\.com') { $url = $Matches[0] }
  } catch { }
}
if (-not $url) {
  Write-Host "XATO: tunnel manzili topilmadi. Internetni tekshiring va qayta urining." -ForegroundColor Red
  Start-Sleep -Seconds 10
  exit 1
}

# .env dagi WEBAPP_URL ni yangilash (BOM'siz)
$envPath = Join-Path $PSScriptRoot ".env"
$content = [System.IO.File]::ReadAllText($envPath)
$line = 'WEBAPP_URL="' + $url + '"'
if ($content -match '(?m)^WEBAPP_URL=.*$') {
  $content = [regex]::Replace($content, '(?m)^WEBAPP_URL=.*$', $line)
} else {
  $content = $content.TrimEnd() + "`r`n" + $line + "`r`n"
}
[System.IO.File]::WriteAllText($envPath, $content, (New-Object System.Text.UTF8Encoding $false))

Write-Host "Server ishga tushmoqda..."
Start-Process -FilePath "node" -ArgumentList "src/index.js" -WindowStyle Hidden `
  -RedirectStandardOutput "server.log" -RedirectStandardError "server.err.log"
Start-Sleep -Seconds 4

Write-Host ""
Write-Host "TAYYOR! Bot ishlayapti." -ForegroundColor Green
Write-Host "Mini App manzili: $url"
Write-Host "Telegram'da botga /start yozing. Bu oynani yopishingiz mumkin."
Start-Sleep -Seconds 12
