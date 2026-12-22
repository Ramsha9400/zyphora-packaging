@echo off
title Zyphora Website
cd /d "%~dp0"
echo.
echo Zyphora website chal rahi hai...
echo Band karne ke liye ye window band karein ya Ctrl + C dabayein.
echo.
start "" cmd /c "timeout /t 2 >nul & start http://localhost:8000"
python -m http.server 8000 2>nul || py -m http.server 8000
pause
