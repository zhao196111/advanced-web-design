@echo off
REM 姓名：赵俊清 | 学号：24006270205 |
REM 时间：2026-12-10 | 大模型：Tencent Hunyuan Hy（均衡）
REM 文件名：停止服务.bat
REM 说明：一键停止 8205 端口上由本项目启动的 node / python 后端进程；不误杀其他程序。
REM       可选环境变量：ZJQ_PORT（端口，默认 8205）、ZJQ_NO_PAUSE=1（结束时不等待）。

chcp 936 >nul
setlocal
title 下厨房三级项目 - 停止服务
cd /d "%~dp0"

if "%ZJQ_PORT%"=="" set "ZJQ_PORT=8205"

echo.
echo  正在停止端口 %ZJQ_PORT% 上的后端服务 ...
powershell -NoProfile -ExecutionPolicy Bypass -Command "$zjq_n = 0; $zjq_conns = Get-NetTCPConnection -LocalPort %ZJQ_PORT% -State Listen -ErrorAction SilentlyContinue; foreach ($zjq_c in $zjq_conns) { $zjq_p = Get-Process -Id $zjq_c.OwningProcess -ErrorAction SilentlyContinue; if ($zjq_p -and $zjq_p.ProcessName -match '^(node|python|py)$') { Stop-Process -Id $zjq_p.Id -Force -ErrorAction SilentlyContinue; $zjq_n = $zjq_n + 1 } }; if ($zjq_n -gt 0) { 'ZJQ_STOPPED' } else { 'ZJQ_NO_SERVICE' }" | findstr /C:"ZJQ_STOPPED" >nul
if %errorlevel%==0 goto ZJQ_OK
echo  [提示] 未发现本项目的后端服务（端口 %ZJQ_PORT% 空闲或由其他程序占用）。
goto ZJQ_END

:ZJQ_OK
echo  [完成] 后端服务已停止，可以重新双击「一键启动.bat」。

:ZJQ_END
echo.
if "%ZJQ_NO_PAUSE%"=="1" exit /b 0
timeout /t 3 >nul
exit /b 0
