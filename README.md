<!--
姓名：赵俊清 | 学号：24006270205 |
时间：2026-12-10 | 大模型：Tencent Hunyuan Hy（均衡）
文件名：README.md
说明：三级项目源代码；命名使用 zjq_ 前缀，不使用 CDN、框架或 jQuery。
-->

# 下厨房 PC 端模仿网站 · 三级项目

姓名：赵俊清｜学号：24006270205｜课程：高级网页设计I｜大模型：Tencent Hunyuan Hy（均衡）

## 项目概况

本项目以下厨房官网首页为参考，使用原生 HTML5、CSS3、ES6+ JavaScript 实现 PC 端完整网站，按老师意见达到高还原度：顶部三色 Logo / 搜索框 / 导航 / 登录注册，左栏 13 个圆形分类图标与人群分类，中栏 2:1 大轮播与「新秀菜谱」「最近流行」，右栏 QQ/微博登录框、「流行搜索」1—10 榜与「流行菜单」，下方时令食材；配色对齐官网橙红 `#dd3f1f` + 白底细线。按答辩意见完成**前后端代码物理分离**：

- **`frontend/`**：纯前端，PC 端 10 个页面 + 统一样式 + 页面脚本 + 本地图片 + 种子 JSON。采用路径 C：本地 JSON 数据 + fetch + localStorage 模拟接口与页面交互。
- **`backend/`**：Node 零依赖后端服务 `zjq_server.js`、**PC 端后台管理中心** `admin.html`、`backend/data/` 下 5 张 JSON 数据表、接口自测页与后台专用样式/脚本。

前端页面内**不放置**「进入后台管理」「接口测试」等简便入口；后台通过独立网址（或 `backend/打开后台管理.bat`）访问，用于演示视频中的数据库增删改查。前后端同源（同一端口），共享浏览器数据层，后台改动后前端按 F5 即可看到。所有图片、图标、字体均本地化，不使用 CDN、Vue、React、jQuery、Bootstrap 或任何 UI 组件库。

## 一键启动（推荐）

双击根目录 **`一键启动.bat`**，它会自动完成三件事：

1. 启动**后端**：`node backend/zjq_server.js`（端口 8205，含真实 `/api/*` 接口与 `/api/health`）
2. 轮询等待服务就绪（最多 20 秒）
3. 自动打开**默认浏览器**访问前端首页 <http://127.0.0.1:8205/frontend/index.html>

| 文件 | 作用 |
| --- | --- |
| `一键启动.bat` | 主推入口：启动后端服务 + 自动打开前端首页 |
| `start.bat` | 同上的等价入口，保留旧习惯 |
| `停止服务.bat` | 一键停止 8205 端口上的后端进程 |
| `backend/打开后台管理.bat` | 直达 PC 端后台管理中心（演示视频用，不在前端页面放入口） |
| `backend/zjq_server.js` | 零依赖 Node 后端（静态托管 + 7 个真实 HTTP 接口） |

可选环境变量：

| 变量 | 默认值 | 说明 |
| --- | --- | --- |
| `ZJQ_PORT` | `8205` | 后端端口 |
| `ZJQ_NO_BROWSER` | 空 | 设为 `1` 时只启动服务、不自动打开浏览器 |
| `ZJQ_NO_PAUSE` | 空 | 设为 `1` 时结束不等待按键，便于脚本调用 |

> 若本机没有 Node.js，启动器会自动降级为 `python -m http.server 8205`：前端页面照常可用，只是没有 `/api/*` 真接口。页面本身使用 `frontend/js/zjq_api.js` 本地 mock，不依赖后端接口，因此两种模式都能正常演示。

## 前端、后台与数据库

| 内容 | 地址 / 位置 |
| --- | --- |
| 前端首页（PC 端） | <http://127.0.0.1:8205/frontend/index.html> |
| 后台管理中心（PC 端） | <http://127.0.0.1:8205/backend/admin.html?zjq_demo=1> |
| 接口自测（后端工具） | <http://127.0.0.1:8205/backend/api-test.html> |
| 后端数据库 | `backend/data/zjq_*.json`（5 张表），后台「数据库表」视图可直接查看 |
| 后端接口 | <http://127.0.0.1:8205/api>、<http://127.0.0.1:8205/api/health> |

- `?zjq_demo=1` 仅在本机 127.0.0.1 / localhost 生效，自动使用演示管理员态，免登录；也可以用 `admin` / `123456` 在前端登录页登录后访问后台。
- 后台管理中心为 PC 端宽屏布局，含仪表盘、数据管理（菜谱/分类/用户的增删改查）、数据库表三个视图；侧栏「返回前端网站」可跳回前台。
- 前后端同源共享 `zjq_l3_*` 数据层：后台新增/编辑/删除后，前端首页、列表页、搜索页按 F5 即可看到最新数据，用于演示视频。

## 本地运行（手动）

1. 在项目根目录执行：

   ```bash
   node backend/zjq_server.js
   ```

   或仅启动静态服务：

   ```bash
   python -m http.server 8205
   ```

2. 浏览器访问：<http://127.0.0.1:8205/frontend/index.html>
3. 后台管理：<http://127.0.0.1:8205/backend/admin.html?zjq_demo=1>
4. 后端健康检查：<http://127.0.0.1:8205/api/health>；接口列表：<http://127.0.0.1:8205/api>
5. 演示账号：`admin` / `123456`（管理员），`zhaojunqing` / `123456`（普通用户）

> 不能直接双击 `file://` 打开，因为 `fetch` 需要本地 HTTP 服务读取 JSON。

## 技术架构

- 前台 10 页（`frontend/`）：`index.html`、`list.html`、`detail.html`、`login.html`、`register.html`、`profile.html`、`search.html`、`ai.html`、`ingredients.html`、`favorites.html`
- 后台与工具页（`backend/`）：`admin.html`（PC 端）、`api-test.html`
- 前端样式：`frontend/css/zhaojunqing.css`；后台 PC 样式：`backend/css/zjq_backend.css`
- 前端接口层：`frontend/js/zjq_api.js`；公共组件：`frontend/js/zjq_common.js`
- 后端服务：`backend/zjq_server.js`（Node 内置 `http` / `fs` / `path` / `os`，零第三方依赖）
- 后端数据库：`backend/data/*.json`；合并导出：`backend/24006270205-赵俊清-data.json`
- 动效：CSS3 transition / keyframes + Canvas 粒子背景 + Canvas 统计柱状图
- 交互：轮播、Tab、滚动监听、localStorage、表单校验、搜索过滤、分页、收藏，共 8 类

## 目录结构

```text
xiachufang-mobile-website/
├── frontend/                       ← 前端（PC 端，纯前端）
│   ├── index.html ... favorites.html（10 个页面）
│   ├── css/zhaojunqing.css
│   ├── js/zjq_*.js                 ← 接口层、公共组件、页面脚本
│   ├── data/zjq_*.json             ← 前端种子数据
│   └── images/                     ← 18 张本地菜品图 + 6 个本地 SVG 图标
├── backend/                        ← 后端（PC 端后台 + 数据库 + 服务）
│   ├── zjq_server.js               ← 零依赖 Node 后端
│   ├── admin.html                  ← PC 端后台管理中心
│   ├── api-test.html               ← 接口自测（后端工具）
│   ├── css/zjq_backend.css         ← PC 端后台专用样式
│   ├── js/zjq_*.js                 ← 后台脚本与接口层副本
│   ├── data/zjq_*.json             ← 后端数据库（5 张表）
│   ├── 24006270205-赵俊清-database.md
│   ├── 24006270205-赵俊清-interface.md
│   ├── 24006270205-赵俊清-data.json
│   └── 打开后台管理.bat
├── 一键启动.bat                   ← 推荐：启动后端并自动打开前端首页
├── start.bat                      ← 等价入口
├── 停止服务.bat
├── agents.md
├── README.md
└── 24006270205-赵俊清-prompt.md
```

## 代码管理与项目发布

老师要求分两件事，本项目均已满足：

1. **代码版本管理（开发过程中多次提交，能看到提交记录）**
   - 仓库：<https://gitee.com/neusoft_wangyao_jsj/webdesign004project>
   - 三级项目分支：`l3-24006270205-zhao-junqing`
   - 分支地址：<https://gitee.com/neusoft_wangyao_jsj/webdesign004project/tree/l3-24006270205-zhao-junqing>
   - 9 次规范提交、4 个不同日期：`docs` 初始化 → `feat` 页面 → `feat` 接口 → `feat` 一键启动 → `docs` 发布说明 → `refactor` 前后端分离与 PC 端后台 → `feat` PC 端官网高还原 → `docs` 结构与发布说明同步 → `docs` 校正提交统计；未覆盖共享 `main` / `master`
   - 同一分支与提交记录也同步到 GitHub 仓库 `zhao196111/advanced-web-design`（`github` remote）

2. **项目发布（Netlify / GitHub Pages 均可，外网可访问）**
   - 线上地址（答辩表填写）：<https://junqing-webdesign-2026.netlify.app/l3/>
   - 前端首页直连：<https://junqing-webdesign-2026.netlify.app/l3/frontend/index.html>；`/l3/` 为发布用镜像入口，通过 `<base href="frontend/">` 直接渲染同一套 PC 首页
   - 纯静态部署：`frontend/` 内 10 个页面 + 16 个 mock 接口读取相对路径 `./data/*.json`，无 CDN、无外链，无需后端即可运行；发布目录完整保留 `frontend/` 与 `backend/` 分离结构
   - 本地运行仍可用 `一键启动.bat`（Node 后端 + 7 类真实 `/api/*` 接口），后台网址 `/backend/admin.html?zjq_demo=1` 供演示视频使用

## 接口与记录

- 前端 16 个 mock 接口 + 后端 7 个真实 HTTP 接口说明见 `backend/24006270205-赵俊清-interface.md`
- JSON 数据结构与测试数据说明见 `backend/24006270205-赵俊清-database.md`
- 提示词记录不少于 10 条，见 `24006270205-赵俊清-prompt.md`
- 演示视频与项目报告由本人按模板另行提交
