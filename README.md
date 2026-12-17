# 高级网页设计 · 课堂实践

赵俊清 / 24006270205 / 高级网页设计课堂实践作业

## 目录结构

```
.
├── index.html              作品档案首页（课堂目录 / 技术地图 / 全部页面）
├── html_basic003.html      模块 01 · 信息收集表单
├── html_basic004.html      模块 01 · 我的第一个网页
├── 自我介绍.html            模块 02 · 十种 CSS 选择器
├── 自我介绍2.html           模块 02 · 基础表单控件
├── 2.html                  模块 03 · Flex 图文列表（弹性换行 + 父相子绝）
├── picture.html            模块 04 · 图文排版（Grid 画廊）
├── practice/               课堂实践总目录，01—09 共十个练习页
│   ├── index.html          总目录
│   ├── 01-html-basic.html  HTML 基础
│   ├── 02-intro.html       选择器
│   ├── 02-form.html        表单控件
│   ├── 03-box-model.html   层叠继承与盒模型
│   ├── 04-stack.html       上图下文 · Grid
│   ├── 05-flex-cards.html  上图下文 · Flex
│   ├── 06-semantic.html    语义布局 + 过渡动画
│   ├── 07-css3.html        CSS3 选择器 + 动画
│   ├── 08-svg.html         SVG 图标
│   ├── 09-object.html      JavaScript 对象
│   ├── css/                各练习页样式
│   └── img/                练习用图
├── swiper-task.html        Swiper 综合任务 · 光影展（第 4 讲）
├── swiper/
│   ├── lib/                Swiper 11.2.10（本地引入）
│   └── img/                六件展品图 + 验证截图
└── img/                    公共图片
```

## 技术说明

- 首页与 practice 下的练习页全部原生 HTML / CSS / JavaScript 手写，未引入框架。
- `swiper-task.html` 引入 Swiper 11.2.10，文件随仓库放在 `swiper/lib/` 里，不依赖 CDN，断网也能跑。
- 首页与各练习页共用一套视觉规范：米色纸底、墨黑正文、朱红强调，栅格以细线分隔。
- practice 目录下的十张练习页共用 `css/theme.css`，单个页面只负责自己的版式。

## 在线地址与代码提交

- 线上（平时作业总入口）：https://junqing-webdesign-2026.netlify.app
- 平时作业主要发布页：`/swiper-task.html`、`/mobile/`、`/practice/`、`/2.html`、`/picture.html`、`/自我介绍.html`、`/docs/`、`/llm-demo.html`、`/web-elements/`
- GitHub 仓库（课堂实践作品集，主提交平台）：https://github.com/zhao196111/advanced-web-design
- Gitee 同步分支（课堂实践作品集）：https://gitee.com/neusoft_wangyao_jsj/webdesign004project/tree/web-24006270205-zhao-junqing
- Gitee 三级大作业源码分支：https://gitee.com/neusoft_wangyao_jsj/webdesign004project/tree/l3-24006270205-zhao-junqing
- GitHub 三级大作业源码分支：https://github.com/zhao196111/advanced-web-design/tree/l3-24006270205-zhao-junqing
- 三级项目线上发布：https://junqing-webdesign-2026.netlify.app/l3/ （镜像首页直接渲染 PC 端官网复刻版）
- 三级项目前端首页直连：https://junqing-webdesign-2026.netlify.app/l3/frontend/index.html

> 说明：老师要求分「代码版本管理」与「项目发布」两件事，且**平时作业与三级项目都适用**。
> - 代码管理看提交记录：平时作业 `main` 分支共 35 次规范提交（2026-11-09 至 12-17，12 个不同日期，按 Swiper 综合任务、移动端四关、`zjq_` 前缀改造、LLM 应用、网页元素复现、四级项目报告等作业粒度分批），同步在 GitHub main 与 Gitee `web-24006270205-zhao-junqing`；三级项目 `l3-24006270205-zhao-junqing` 分支 9 次提交、4 个不同日期（12-10 至 12-17），同步在 Gitee / GitHub。
> - 项目发布看外网可访问：平时作业发布在 Netlify 主站各页面，三级项目发布在 Netlify `/l3/`；发布目录保留 `frontend/` + `backend/` 前后端分离结构，前台已按老师意见改为 PC 端高还原复刻。
> - Gitee 为全班共享仓库，两个项目都只推个人独立分支，不覆盖共享的 `main` / `master`。

## 指导教师

王垚
