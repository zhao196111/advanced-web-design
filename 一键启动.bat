@echo off
REM 姓名：赵俊清 | 学号：24006270205 |
REM 时间：2026-12-10 | 大模型：Tencent Hunyuan Hy（均衡）
REM 文件名：一键启动.bat
REM 说明：三级项目一键启动器；启动后端 -> 等待就绪 -> 自动打开浏览器首页。
REM       后端为 Node 原生服务 backend/zjq_server.js（含真实 /api 接口）；Node 缺失时降级 Python。
REM       可选环境变量：ZJQ_PORT（端口，默认 8205）、ZJQ_NO_BROWSER=1（不自动开浏览器）、
REM                     ZJQ_NO_PAUSE=1（结束时不等待按键，便于脚本调用）。

chcp 936 >nul
setlocal
title 下厨房三级项目 - 一键启动（前后端）
cd /d "%~dp0"

if "%ZJQ_PORT%"=="" set "ZJQ_PORT=8205"

echo.
echo  ==========================================================
echo    下厨房三级项目 · 前后端分离 · 一键启动
echo    姓名：赵俊清    学号：24006270205
echo  ==========================================================
echo.

REM 端口已有服务时直接打开网页，避免重复启动报错
powershell -NoProfile -ExecutionPolicy Bypass -Command "$ProgressPreference = 'SilentlyContinue'; try { $zjq_r = Invoke-WebRequest -Uri 'http://127.0.0.1:%ZJQ_PORT%/frontend/index.html' -UseBasicParsing -TimeoutSec 1; if ($zjq_r.StatusCode -eq 200) { 'ALREADY_RUNNING' } } catch { 'NOT_RUNNING' }" | findstr /C:"ALREADY_RUNNING" >nul
if %errorlevel%==0 goto ZJQ_ALREADY

where node >nul 2>nul
if %errorlevel%==0 goto ZJQ_NODE
where python >nul 2>nul
if %errorlevel%==0 goto ZJQ_PYTHON
where py >nul 2>nul
if %errorlevel%==0 goto ZJQ_PY
echo  [错误] 未找到 Node.js 或 Python，请先安装其中一个再运行。
echo  Node.js 官网：https://nodejs.org/
pause
exit /b 1

:ZJQ_NODE
echo  [1/3] 启动后端：Node 原生服务 backend/zjq_server.js（端口 %ZJQ_PORT%）
start "下厨房 · 后端服务 %ZJQ_PORT%" cmd /k "chcp 65001 >nul && node backend/zjq_server.js"
goto ZJQ_WAIT

:ZJQ_PYTHON
echo  [1/3] 启动后端：Python 静态服务（降级模式，无 /api 接口）
start "下厨房 · 后端服务 %ZJQ_PORT%" cmd /k "chcp 65001 >nul && python -m http.server %ZJQ_PORT%"
goto ZJQ_WAIT

:ZJQ_PY
echo  [1/3] 启动后端：Python 静态服务（降级模式，无 /api 接口）
start "下厨房 · 后端服务 %ZJQ_PORT%" cmd /k "chcp 65001 >nul && py -3 -m http.server %ZJQ_PORT%"
goto ZJQ_WAIT

:ZJQ_WAIT
echo  [2/3] 等待后端服务就绪（最多 20 秒）...
powershell -NoProfile -ExecutionPolicy Bypass -Command "$ProgressPreference = 'SilentlyContinue'; $zjq_ok = 0; for ($zjq_i = 0; $zjq_i -lt 40; $zjq_i++) { try { $zjq_r = Invoke-WebRequest -Uri 'http://127.0.0.1:%ZJQ_PORT%/frontend/index.html' -UseBasicParsing -TimeoutSec 2; if ($zjq_r.StatusCode -eq 200) { $zjq_ok = 1; break } } catch {}; Start-Sleep -Milliseconds 500 }; if ($zjq_ok -eq 1) { 'SERVICE_READY' } else { 'SERVICE_TIMEOUT' }" | findstr /C:"SERVICE_READY" >nul
if %errorlevel%==0 goto ZJQ_OPEN
echo  [错误] 后端服务未在 20 秒内就绪，请查看弹出的后端窗口日志。
pause
exit /b 1

:ZJQ_ALREADY
echo  [提示] 检测到端口 %ZJQ_PORT% 已有服务在运行，直接打开网页。
goto ZJQ_OPEN

:ZJQ_OPEN
if "%ZJQ_NO_BROWSER%"=="1" goto ZJQ_SKIP_OPEN
echo  [3/3] 正在自动打开默认浏览器首页 ...
start "" "http://127.0.0.1:%ZJQ_PORT%/frontend/index.html"
goto ZJQ_DONE

:ZJQ_SKIP_OPEN
echo  [3/3] 已设置 ZJQ_NO_BROWSER=1，跳过自动打开浏览器。
goto ZJQ_DONE

:ZJQ_DONE
echo.
echo  ==========================================================
echo   启动完成
echo   前端首页    ：http://127.0.0.1:%ZJQ_PORT%/frontend/index.html
echo   后端健康检查：http://127.0.0.1:%ZJQ_PORT%/api/health
echo   接口列表    ：http://127.0.0.1:%ZJQ_PORT%/api
echo   后台管理(PC)：http://127.0.0.1:%ZJQ_PORT%/backend/admin.html?zjq_demo=1
echo   演示账号    ：admin / 123456
echo.
echo   后端运行在弹出的「下厨房 · 后端服务」窗口中，
echo   关闭该窗口或在其中按 Ctrl+C 即可停止服务。
echo   也可以双击「停止服务.bat」一键停止。
echo  ==========================================================
echo.
if "%ZJQ_NO_PAUSE%"=="1" exit /b 0
echo  按任意键关闭本提示窗口（后端服务会继续运行）。
pause >nul
exit /b 0
