@echo off
chcp 65001 >nul
setlocal
title Chicken Online - Allow LAN

net session >nul 2>&1
if errorlevel 1 (
  echo.
  echo   This tool needs Administrator permission.
  echo   Click "Yes" in the Windows UAC prompt.
  echo.
  powershell -NoProfile -Command "Start-Process -FilePath '%~f0' -Verb RunAs -WorkingDirectory '%~dp0'"
  exit /b
)

echo.
echo   Adding Windows Firewall inbound rule for TCP 8787...
netsh advfirewall firewall delete rule name="Chicken Online 8787" >nul 2>&1
netsh advfirewall firewall add rule name="Chicken Online 8787" dir=in action=allow protocol=TCP localport=8787 profile=any description="Chicken Online LAN game" >nul
if errorlevel 1 (
  echo.
  echo   [ERROR] Could not add the firewall rule.
  echo   Right-click this file and choose "Run as administrator".
  echo.
  pause
  exit /b 1
)

echo.
echo   [OK] TCP 8787 is now allowed for inbound connections.
echo.
echo   Keep the game server window running.
echo   Test from the other device:
echo     http://YOUR-LAN-IP:8787/health
echo.
echo   If /health still does not open, the devices are probably on
echo   different subnets or the Wi-Fi has client isolation enabled.
echo.
pause
exit /b 0
