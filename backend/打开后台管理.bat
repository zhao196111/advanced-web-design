@echo off
REM 姓名：赵俊清 | 学号：24006270205 |
REM 时间：2026-12-14 | 大模型：Tencent Hunyuan Hy（均衡）
REM 文件名：backend/打开后台管理.bat
REM 说明：拍摄演示视频时直达 PC 端后台管理中心；前端页面不放置任何后台入口。

chcp 936 >nul
setlocal
title 下厨房 - 后台管理中心（PC 端）
cd /d "%~dp0.."

if "%ZJQ_PORT%"=="" set "ZJQ_PORT=8205"
set "ZJQ_URL=http://127.0.0.1:%ZJQ_PORT%/backend/admin.html?zjq_demo=1"

powershell -NoProfile -ExecutionPolicy Bypass -Command "$ProgressPreference = 'SilentlyContinue'; try { $zjq_r = Invoke-WebRequest -Uri 'http://127.0.0.1:%ZJQ_PORT%/backend/admin.html' -UseBasicParsing -TimeoutSec 2; if ($zjq_r.StatusCode -eq 200) { 'ZJQ_READY' } } catch { 'ZJQ_NO' }" | findstr /C:"ZJQ_READY" >nul
if %errorlevel%==0 goto ZJQ_OPEN

echo.
echo  [提示] 后端服务尚未启动，请先双击根目录的「一键启动.bat」，再运行本脚本。
echo.
timeout /t 5 >nul
exit /b 1

:ZJQ_OPEN
echo  正在打开 PC 端后台管理中心 ...
start "" "%ZJQ_URL%"
echo  说明：前端页面不放置后台入口；本脚本与独立网址仅供演示视频使用。
timeout /t 3 >nul
exit /b 0
