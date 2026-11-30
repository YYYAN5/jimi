@echo off
chcp 65001 >nul
cd /d "%~dp0"
title 鸡 · 元素牌局 · 联机服务器

set "NODE_EXE=node"
where node >nul 2>nul
if not errorlevel 1 goto :found

set "NODE_EXE=%ProgramFiles%\nodejs\node.exe"
if exist "%NODE_EXE%" goto :found
set "NODE_EXE=%LOCALAPPDATA%\Programs\nodejs\node.exe"
if exist "%NODE_EXE%" goto :found
set "NODE_EXE=%USERPROFILE%\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\node\bin\node.exe"
if exist "%NODE_EXE%" goto :found

echo.
echo   [错误] 没有找到 Node.js。
echo   请安装 Node.js 16.20.2 或更新版本：https://nodejs.org/
echo   安装后重新双击 start.bat。
echo.
pause
exit /b 1

:found
echo.
echo   正在启动服务器...
echo   浏览器会自动打开 http://localhost:8787
echo   关闭“鸡·元素牌局 联机服务器”窗口即可停止服务。
echo.
start "鸡·元素牌局 联机服务器" "%NODE_EXE%" server.js
timeout /t 2 /nobreak >nul
start "" "http://localhost:8787"
exit /b 0
