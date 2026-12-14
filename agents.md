<!--
姓名：赵俊清 | 学号：24006270205 |
时间：2026-12-10 | 大模型：Tencent Hunyuan Hy（均衡）
文件名：agents.md
说明：三级项目源代码；命名使用 zjq_ 前缀，不使用 CDN、框架或 jQuery。
-->

# agents.md · 下厨房三级项目规则

## 项目基本信息

- 姓名：赵俊清
- 学号：24006270205
- 项目：下厨房网站 PC 端模仿与制作
- 端：前台 PC 端宽屏（1000px 居中容器，复刻下厨房官网首页三栏布局）；后台管理 PC 端宽屏
- 代码结构：前后端物理分离，`frontend/` 与 `backend/` 两个目录
- 数据层：路径 C，本地 JSON + fetch + localStorage mock；后端数据库在 `backend/data/`
- 服务层：零依赖 Node 原生后端 `backend/zjq_server.js`，同时托管 frontend/ 与 backend/ 并提供 7 个真实 HTTP `/api/*` 接口
- 发布时间：2026-12-10
- 大模型：Tencent Hunyuan Hy（均衡）

## 技术栈与目录

- 原生 HTML5、CSS3、ES6+ JavaScript；不使用 Vue、React、jQuery、Bootstrap、UI 组件库、CDN。
- `frontend/` 存放 10 个前台页面，全部引用 `frontend/css/zhaojunqing.css`；`frontend/js/` 为接口层、公共组件与页面脚本；`frontend/data/` 为种子 JSON；`frontend/images/` 为本地图片与 SVG 图标。
- `backend/` 存放 `zjq_server.js`、PC 端 `admin.html`、`api-test.html`、`css/zjq_backend.css`、`js/` 后台脚本、`data/` 后端数据库（5 张表）与三份后端文档。
- `一键启动.bat`：拉起 `node backend/zjq_server.js` → 等待就绪 → 自动打开前端首页；`start.bat` 为等价入口，`停止服务.bat` 一键停止；`backend/打开后台管理.bat` 直达 PC 端后台（演示视频用）。
- 后端端口默认 8205，可用 `ZJQ_PORT` 覆盖；Node 缺失时启动器降级为 `python -m http.server`。
- 前端页面不放「进入后台管理」「接口测试」入口；后台以独立网址访问，前后端同源共享 `zjq_l3_*` 数据层，改动后前端 F5 可见。
- 记录文件：`24006270205-赵俊清-prompt.md`（根目录）、`backend/24006270205-赵俊清-interface.md`、`backend/24006270205-赵俊清-database.md`。

## 命名与注释

- 所有 CSS 类名、HTML id、JS 变量、JS 函数、JSON 数据字段、虚拟表名以 `zjq_` 开头。
- 每个源码文件头含姓名、学号、时间、大模型名称；JSON 文件用 `_zjq_meta` 保存同等信息。
- 接口统一响应 `{ "code": 0, "message": "ok", "data": ... }`；401 表示未登录，403 表示无管理员权限。
- 浏览器控制台输出接口请求、响应、错误，以及发送给 / 接收自大模型的数据；后端控制台输出每次 `[API]` 请求日志。

## 功能约定

- 前台 10 个页面，首页只登记前台页面入口；后台管理页与接口自测页位于 `backend/`，不放简便入口。
- 本地 mock API 覆盖列表、详情、搜索、登录注册、收藏、3 个后台实体 CRUD、统计、LLM 问答。
- Node 后端另提供 `/api/health`、`/api`、`/api/recipes`、`/api/categories`、`/api/ingredients`、`/api/faq`、`/api/users`、`/api/stats` 真实 HTTP 接口；`/api/users` 自动脱敏 `zjq_passwordHash`。
- 密码使用 SHA-256 摘要，不保存明文；API Key 只存在本机 localStorage，不写入源码。
- 图片、图标、字体全部本地化；至少 6 个本地 SVG 图标；无外链静态资源。
- Git 提交不少于 3 次，提交信息使用 feat / docs / test 前缀。
