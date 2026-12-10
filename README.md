<!--
姓名：赵俊清 | 学号：24006270205 |
时间：2026-12-10 | 大模型：Tencent Hunyuan Hy（均衡）
文件名：README.md
说明：三级项目源代码；命名使用 zjq_ 前缀，不使用 CDN、框架或 jQuery。
-->

# 下厨房移动端模仿网站 · 三级项目

姓名：赵俊清｜学号：24006270205｜课程：高级网页设计I｜大模型：Tencent Hunyuan Hy（均衡）

## 项目概况

本项目以下厨房首页为参考，使用原生 HTML5、CSS3、ES6+ JavaScript 实现移动端完整网站。采用路径 C：本地 JSON 数据 + fetch + localStorage 模拟接口与后台 CRUD。所有图片、图标、字体均本地化，不使用 CDN、Vue、React、jQuery、Bootstrap 或任何 UI 组件库。

## 技术架构

- 前台 10 页：`index.html`、`list.html`、`detail.html`、`login.html`、`register.html`、`profile.html`、`search.html`、`ai.html`、`ingredients.html`、`favorites.html`
- 后台与工具页：`admin.html`、`api-test.html`
- 统一样式：`css/zhaojunqing.css`
- 接口层：`js/zjq_api.js`；公共组件：`js/zjq_common.js`
- 本地数据：`data/*.json`；合并导出：`24006270205-赵俊清-data.json`
- 动效：CSS3 transition / keyframes + Canvas 粒子背景 + Canvas 统计柱状图
- 交互：轮播、Tab、滚动监听、localStorage、表单校验、搜索过滤、分页、收藏，共 8 类

## 本地运行

1. 双击根目录 `start.bat`，或在该目录执行：

   ```bash
   python -m http.server 8205
   ```

2. 浏览器访问：<http://127.0.0.1:8205/index.html>
3. 演示账号：`admin` / `123456`（管理员），`zhaojunqing` / `123456`（普通用户）
4. 后台管理、个人中心、接口测试需要登录；截图演示可在地址后加 `?zjq_demo=1` 自动使用本机演示管理员态。

> 不能直接双击 `file://` 打开，因为 `fetch` 需要本地 HTTP 服务读取 JSON。

## 目录结构

```text
xiachufang-mobile-website/
├── index.html ... favorites.html
├── admin.html
├── api-test.html
├── start.bat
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

## Gitee 发布

- 仓库：<https://gitee.com/neusoft_wangyao_jsj/webdesign004project>
- 三级项目分支：`l3-24006270205-zhao-junqing`
- 分支地址：<https://gitee.com/neusoft_wangyao_jsj/webdesign004project/tree/l3-24006270205-zhao-junqing>

## 接口与记录

- 16 个接口说明见 `24006270205-赵俊清-interface.md`
- JSON 数据结构与测试数据说明见 `24006270205-赵俊清-database.md`
- 提示词记录不少于 10 条，见 `24006270205-赵俊清-prompt.md`
- 演示视频与项目报告由本人按模板另行提交
