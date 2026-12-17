@echo off
chcp 936 >nul
setlocal enabledelayedexpansion
title GTA4 汉化包 环境自检
echo ============================================================
echo   GTA4 三章简中汉化包  环境自检（只读，不改任何文件）
echo   检查三项：游戏位数 / ASI 加载器 / 汉化文件是否就位
echo   装完没中文先跑这个，能直接指出是哪一环断了
echo ============================================================
echo.
set "PKG=%~dp0"
set "GAME="
rem ---- 优先使用同目录 游戏路径.txt 里写的游戏目录 ----
if exist "%PKG%游戏路径.txt" (
  for /f "usebackq eol=# delims=" %%L in ("%PKG%游戏路径.txt") do (
    if not defined GAME (
      set "CAND=%%~L"
      call :trygame
    )
  )
  if defined GAME echo [信息] 已按 游戏路径.txt 定位游戏。
)
rem ---- 自动定位游戏本体（以 GTAIV.exe 为准）----
set "CAND=%PKG%.."
call :trygame
set "CAND=%PKG%..\..\GTAIV"
call :trygame
set "CAND=%PKG%..\..\..\GTAIV"
call :trygame
if not defined GAME (
  if "%PROCESSOR_ARCHITECTURE%"=="AMD64" (set "REGK=HKLM\SOFTWARE\WOW6432Node\Rockstar Games\Grand Theft Auto IV") else (set "REGK=HKLM\SOFTWARE\Rockstar Games\Grand Theft Auto IV")
  for /f "skip=2 tokens=2*" %%a in ('reg query "!REGK!" /v InstallFolder 2^>nul') do set "CAND=%%b"
  if defined CAND call :trygame
)
if not defined GAME for /f "tokens=2*" %%a in ('reg query "HKCU\Software\Valve\Steam" /v SteamPath 2^>nul') do set "STEAM=%%b"
if not defined STEAM set "STEAM=C:\Program Files (x86)\Steam"
if not defined GAME (
  set "STEAM=!STEAM:/=\!"
  call :trysteam "!STEAM!"
  set "VDF=!STEAM!\steamapps\libraryfolders.vdf"
  if exist "!VDF!" for /f "tokens=2" %%p in ('findstr /c:"path" "!VDF!"') do call :trylib %%p
)
if not defined GAME (
  echo [错误] 未能自动定位游戏目录（找不到 GTAIV.exe）。
  echo        办法：把本文件夹放进游戏目录（GTAIV.exe 旁边）再运行，
  echo              或先用 Steam 启动过一次游戏，让注册表留下路径。
  echo.
  pause
  exit /b 1
)
echo [信息] 游戏目录：!GAME!
echo.
rem 注意：%PKG% 结尾带反斜杠，直接塞进引号会变成 \" 被解析成字面引号，先去掉
set "PKGCLEAN=%PKG:~0,-1%"
if not defined PKGCLEAN set "PKGCLEAN=%PKG%"
powershell -NoProfile -ExecutionPolicy Bypass -File "%PKG%检查环境.ps1" -Game "!GAME!" -Pkg "%PKGCLEAN%"
echo.
pause
exit /b 0

:trysteam
set "CAND=%~1\steamapps\common\Grand Theft Auto IV\GTAIV"
call :trygame
exit /b 0

:trylib
set "LIB=%~1"
set "LIB=!LIB:\\=\!"
call :trysteam "!LIB!"
exit /b 0

:trygame
if defined GAME exit /b 0
if exist "%CAND%\GTAIV.exe" set "GAME=%CAND%" & exit /b 0
if exist "%CAND%\GTAIV\GTAIV.exe" set "GAME=%CAND%\GTAIV"
exit /b 0
