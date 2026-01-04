@echo off
title My Story - 一键启动
echo ========================================
echo   My Story 一键启动
echo   前端: http://localhost:5173
echo ========================================
echo.

cd /d %~dp0
npm run dev

pause
