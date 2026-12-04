@echo off
taskkill /IM node.exe /F >nul 2>&1
taskkill /IM cloudflared.exe /F >nul 2>&1
taskkill /IM cloudflared-windows-amd64.exe /F >nul 2>&1
echo Bot va tunnel to'xtatildi.
timeout /t 4 >nul
