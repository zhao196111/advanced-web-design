REM 姓名：赵俊清 | 学号：24006270205 |
REM 时间：2026-12-10 | 大模型：Tencent Hunyuan Hy（均衡）
REM 文件名：start.bat
REM 说明：三级项目源代码；命名使用 zjq_ 前缀，不使用 CDN、框架或 jQuery。

@echo off
chcp 65001
title 下厨房三级项目本地服务 8205
cd /d %~dp0
where python >nul 2>nul
if %errorlevel%==0 (
    echo 正在启动 http://127.0.0.1:8205/index.html
    python -m http.server 8205
) else (
    where py >nul 2>nul
    if %errorlevel%==0 (
        echo 正在启动 http://127.0.0.1:8205/index.html
        py -3 -m http.server 8205
    ) else (
        echo 未找到 Python，请改用 VS Code Live Server 打开 index.html
    )
)
pause
