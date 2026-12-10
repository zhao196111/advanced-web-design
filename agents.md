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
- 项目：下厨房网站移动端模仿与制作
- 端：移动端（430px 容器，桌面居中预览）
- 数据层：路径 C，本地 JSON + fetch + localStorage mock
- 服务层：零依赖 Node 原生后端 `zjq_server.js`，托管全部前端页面并提供 7 个真实 HTTP `/api/*` 接口
- 发布时间：2026-12-10
- 大模型：Tencent Hunyuan Hy（均衡）

## 技术栈与目录

- 原生 HTML5、CSS3、ES6+ JavaScript；不使用 Vue、React、jQuery、Bootstrap、UI 组件库、CDN。
- 前台页面位于根目录，全部引用同一个 `css/zhaojunqing.css`。
- `js/` 存放接口层、公共组件与页面脚本；`data/` 存放本地 JSON；`images/` 存放本地图片与 SVG 图标。
- `一键启动.bat` 一键启动前后端：拉起 `zjq_server.js` → 等待就绪 → 自动打开默认浏览器首页；`start.bat` 为等价入口，`停止服务.bat` 一键停止。
- 后端端口默认 8205，可用 `ZJQ_PORT` 覆盖；Node 缺失时启动器降级为 `python -m http.server`。
- 记录文件：`24006270205-赵俊清-prompt.md`、`24006270205-赵俊清-interface.md`、`24006270205-赵俊清-database.md`。

## 命名与注释

- 所有 CSS 类名、HTML id、JS 变量、JS 函数、JSON 数据字段、虚拟表名以 `zjq_` 开头。
- 每个源码文件头含姓名、学号、时间、大模型名称；JSON 文件用 `_zjq_meta` 保存同等信息。
- 接口统一响应 `{ "code": 0, "message": "ok", "data": ... }`；401 表示未登录，403 表示无管理员权限。
- 浏览器控制台输出接口请求、响应、错误，以及发送给 / 接收自大模型的数据；后端控制台输出每次 `[API]` 请求日志。

## 功能约定

- 前台 10 个页面，首页登记全部页面入口；另有后台管理页与接口测试页。
- 本地 mock API 覆盖列表、详情、搜索、登录注册、收藏、3 个后台实体 CRUD、统计、LLM 问答。
- Node 后端另提供 `/api/health`、`/api`、`/api/recipes`、`/api/categories`、`/api/ingredients`、`/api/faq`、`/api/users`、`/api/stats` 真实 HTTP 接口；`/api/users` 自动脱敏 `zjq_passwordHash`。
- 密码使用 SHA-256 摘要，不保存明文；API Key 只存在本机 localStorage，不写入源码。
- 图片、图标、字体全部本地化；至少 6 个本地 SVG 图标；无外链静态资源。
- Git 提交不少于 3 次，提交信息使用 feat / docs / test 前缀。
