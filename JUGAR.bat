@echo off
chcp 65001 >nul
title CULT INC.
cd /d "%~dp0"
if not exist node_modules\ws call npm install
node server/play.js --open
pause
