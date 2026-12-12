<!--
姓名：赵俊清 | 学号：24006270205 |
时间：2026-12-10 | 大模型：Tencent Hunyuan Hy（均衡）
文件名：README.md
说明：三级项目源代码；命名使用 zjq_ 前缀，不使用 CDN、框架或 jQuery。
-->

# 下厨房移动端模仿网站 · 三级项目

姓名：赵俊清｜学号：24006270205｜课程：高级网页设计I｜大模型：Tencent Hunyuan Hy（均衡）

## 项目概况

本项目以下厨房首页为参考，使用原生 HTML5、CSS3、ES6+ JavaScript 实现移动端完整网站。采用路径 C：本地 JSON 数据 + fetch + localStorage 模拟接口与后台 CRUD；并额外提供零依赖 Node 原生后端 `zjq_server.js`，负责托管全部前端页面并暴露真实 HTTP `/api/*` 接口。所有图片、图标、字体均本地化，不使用 CDN、Vue、React、jQuery、Bootstrap 或任何 UI 组件库。

## 一键启动（推荐）

双击根目录 **`一键启动.bat`**，它会自动完成三件事：

1. 启动**后端**：`node zjq_server.js`（端口 8205，含真实 `/api/*` 接口与 `/api/health`）
2. 轮询等待服务就绪（最多 20 秒）
3. 自动打开**默认浏览器**访问前端首页 <http://127.0.0.1:8205/index.html>

启动完成后会弹出「下厨房 · 后端服务」窗口显示接口日志；关闭该窗口或按 `Ctrl+C` 即停止服务，也可以双击 **`停止服务.bat`** 一键停止。

| 文件 | 作用 |
| --- | --- |
| `一键启动.bat` | 主推入口：启动前后端 + 自动打开网页 |
| `start.bat` | 同上的等价入口，保留旧习惯 |
| `停止服务.bat` | 一键停止 8205 端口上的后端进程 |
| `zjq_server.js` | 零依赖 Node 后端（静态托管 + 7 个真实 HTTP 接口） |

可选环境变量：

| 变量 | 默认值 | 说明 |
| --- | --- | --- |
| `ZJQ_PORT` | `8205` | 后端端口 |
| `ZJQ_NO_BROWSER` | 空 | 设为 `1` 时只启动服务、不自动打开浏览器 |
| `ZJQ_NO_PAUSE` | 空 | 设为 `1` 时结束不等待按键，便于脚本调用 |

> 若本机没有 Node.js，启动器会自动降级为 `python -m http.server 8205`：前端页面照常可用，只是没有 `/api/*` 真接口。页面本身使用 `js/zjq_api.js` 本地 mock，不依赖后端接口，因此两种模式都能正常演示。

## 本地运行（手动）

1. 在该目录执行：

   ```bash
   node zjq_server.js
   ```

   或仅启动静态服务：

   ```bash
   python -m http.server 8205
   ```

2. 浏览器访问：<http://127.0.0.1:8205/index.html>
3. 后端健康检查：<http://127.0.0.1:8205/api/health>；接口列表：<http://127.0.0.1:8205/api>
4. 演示账号：`admin` / `123456`（管理员），`zhaojunqing` / `123456`（普通用户）
5. 后台管理、个人中心、接口测试需要登录；截图演示可在地址后加 `?zjq_demo=1` 自动使用本机演示管理员态。

> 不能直接双击 `file://` 打开，因为 `fetch` 需要本地 HTTP 服务读取 JSON。

## 技术架构

- 前台 10 页：`index.html`、`list.html`、`detail.html`、`login.html`、`register.html`、`profile.html`、`search.html`、`ai.html`、`ingredients.html`、`favorites.html`
- 后台与工具页：`admin.html`、`api-test.html`
- 统一样式：`css/zhaojunqing.css`
- 接口层：`js/zjq_api.js`；公共组件：`js/zjq_common.js`
- 后端服务：`zjq_server.js`（Node 内置 `http` / `fs` / `path` / `os`，零第三方依赖）
- 本地数据：`data/*.json`；合并导出：`24006270205-赵俊清-data.json`
- 动效：CSS3 transition / keyframes + Canvas 粒子背景 + Canvas 统计柱状图
- 交互：轮播、Tab、滚动监听、localStorage、表单校验、搜索过滤、分页、收藏，共 8 类

## 目录结构

```text
xiachufang-mobile-website/
├── index.html ... favorites.html
├── admin.html
├── api-test.html
├── 一键启动.bat          ← 推荐：启动前后端并自动打开浏览器
├── start.bat              ← 等价入口
├── 停止服务.bat
├── zjq_server.js          ← 零依赖 Node 后端
├── agents.md
├── README.md
├── 24006270205-赵俊清-prompt.md
├── 24006270205-赵俊清-interface.md
├── 24006270205-赵俊清-database.md
├── 24006270205-赵俊清-data.json
├── css/zhaojunqing.css
├── js/zjq_*.js
├── data/zjq_*.json
└── images/（18 张本地菜品图 + 6 个本地 SVG 图标）
```

## 代码管理与项目发布

老师要求分两件事，本项目均已满足：

1. **代码版本管理（开发过程中多次提交，能看到提交记录）**
   - 仓库：<https://gitee.com/neusoft_wangyao_jsj/webdesign004project>
   - 三级项目分支：`l3-24006270205-zhao-junqing`
   - 分支地址：<https://gitee.com/neusoft_wangyao_jsj/webdesign004project/tree/l3-24006270205-zhao-junqing>
   - 4 次以上规范提交：`docs` 初始化 → `feat` 页面 → `feat` 接口 → `feat` 一键启动 → `docs` 发布说明；未覆盖共享 `main` / `master`
   - 同一分支与提交记录也同步到 GitHub 仓库 `zhao196111/advanced-web-design`（`github` remote）

2. **项目发布（Netlify / GitHub Pages 均可，外网可访问）**
   - 线上地址：<https://junqing-webdesign-2026.netlify.app/l3/>
   - 纯静态部署：前端 16 个 mock 接口读取相对路径 `./data/*.json`，无 CDN、无外链，无需后端即可运行
   - 本地运行仍可用 `一键启动.bat`（Node 后端 + 7 类真实 `/api/*` 接口）

## 接口与记录

- 前端 16 个 mock 接口 + 后端 7 个真实 HTTP 接口说明见 `24006270205-赵俊清-interface.md`
- JSON 数据结构与测试数据说明见 `24006270205-赵俊清-database.md`
- 提示词记录不少于 10 条，见 `24006270205-赵俊清-prompt.md`
- 演示视频与项目报告由本人按模板另行提交
