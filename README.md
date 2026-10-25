# MasterHu Homepage | 个人主页模板

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![CI](https://github.com/masterhulab/homepage/actions/workflows/verify.yml/badge.svg)

![License](https://img.shields.io/badge/license-CC%20BY--NC%204.0-green)
![HTML](https://img.shields.io/badge/HTML-5-orange)
![CSS](https://img.shields.io/badge/CSS-3-blue)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6-yellow)

基于原生 HTML / CSS / JavaScript 构建的静态个人主页模板，零依赖、零构建步骤，开箱即用。

---

## ✨ 特性

- 🎨 **多主题支持** - 内置 7 套配色方案，支持一键切换与 LocalStorage 持久化
- 📱 **响应式布局** - 适配桌面端、平板与手机，包含移动端专属导航与滑动交互
- ⚡ **轻量静态** - 原生技术栈，无 Node.js / Webpack 构建依赖，资源体积小
- 🎭 **毛玻璃风格** - 半透明拟态卡片与平滑过渡动画
- ⌨️ **交互细节** - 首页打字机效果、赞赏二维码画廊弹窗（支持键盘方向键与触屏滑动）
- ♿ **无障碍友好** - ARIA 标签、Focus Trap、键盘导航、`prefers-reduced-motion` 支持
- 📊 **数据统计** - 集成自定义访问统计，实时展示站点热度
- 🧩 **数据驱动** - 页面内容全部由 `static/js/config.js` 渲染，改配置即改页面，为未来接入后台管理预留了同一份数据契约
- 🚫 **404 趣味页** - 自定义 404 页面，跟随主题，带返回首页引导

## 🌐 在线预览

访问示例站点: **[masterhu.com.cn](https://masterhu.com.cn/)**

## 📂 项目结构

```
homepage/
├── index.html              # 页面入口 (HTML5 语义化结构)
├── 404.html                # 趣味 404 页面
├── robots.txt              # 爬虫规则 (全站可索引, 指向 sitemap)
├── sitemap.xml             # 站点地图
├── .gitattributes          # Git 换行符规范 (LF)
├── .gitignore              # Git 忽略规则
├── LICENSE                 # 开源协议 (CC BY-NC 4.0)
├── static/
│   ├── css/
│   │   ├── style.css       # 核心样式 (PC端布局、动画、组件)
│   │   ├── mobile.css      # 移动端适配样式
│   │   ├── theme.css       # 主题变量 (CSS Variables)
│   │   └── 404.css         # 404 页面独立样式
│   ├── js/
│   │   ├── config.js       # 站点内容数据源（改内容就改它）
│   │   └── script.js       # 渲染层 + 交互逻辑 (无依赖，ES6+)
│   ├── img/                # 图片资源 (头像、背景、二维码、分享封面、触屏图标)
│   ├── fonts/              # Web 字体 (Pacifico)
│   └── svg/                # SVG 图标 Sprite 系统
├── scripts/
│   ├── verify.py           # 零依赖校验器 (断链/结构/版本/外部阻塞资源)
│   ├── release.py          # 版本号传播 (badge + ?v= + generator)
│   ├── render-test.js      # 渲染一致性自测 (DOM 契约/图标引用/启动顺序)
│   └── runtime-test.js     # 运行时行为测试 (主题/弹窗/打字机/XSS/运行时长)
├── .github/workflows/      # CI: push / PR 自动跑校验与两项测试
├── .githooks/              # 可选本地钩子 (commit-msg 格式校验 / pre-push 推送前测试)
└── README.md               # 项目文档
```

## 🚀 快速开始

### 方式一：直接克隆 (推荐)

```bash
git clone https://github.com/masterhulab/homepage.git
cd homepage
```

### 方式二：下载 ZIP

点击右上角 "Code" -> "Download ZIP" 下载并解压。

### 本地预览

由于浏览器安全策略 (CORS)，直接双击打开 `index.html` 可能会导致部分图标或字体无法加载。建议使用本地服务器：

**Python 3:**

```bash
python -m http.server 8000
# 浏览器访问 http://localhost:8000
```

**VS Code:**
安装 "Live Server" 插件，右键 `index.html` 选择 "Open with Live Server"。

## ✅ 发布前检查清单

在部署之前，请确保你已经完成了以下修改：

- [ ]  **站点内容**: 修改 `static/js/config.js` 中的 `brand`、`nav`、`hero`、`sidebar`、`sections` 等字段——页面上的导航、卡片、时间线、页脚全部由这个文件渲染。
- [ ]  **SEO 信息**: 修改 `index.html` `<head>` 中的 `<title>`、`description`、Open Graph 与 JSON-LD。这些标签刻意保持静态——社交平台爬虫不执行 JS，动态注入会导致分享预览失效。
- [ ]  **图片资源**: 替换 `static/img/` 下的 `avatar.gif`（头像）、`apple-touch-icon.png`（iOS 主屏图标，180×180）、`background.webp` / `background-wap.webp`（桌面 / 移动背景）与 `og-cover.jpg`（社交分享封面，1200×630）。
- [ ]  **技能图标**: 替换 `static/svg/` 下的 `skills-pc.svg`（桌面）与 `skills-wap.svg`（移动），并同步 `config.js` 中 `skills` 字段的 `width`/`height`。图标已自托管，不请求外部服务。
- [ ]  **统计与挂件**: 在 `static/js/config.js` 的 `extras` 数组中替换默认统计脚本（`insight.masterhu.com.cn`），或设置 `enabled: false` 关闭。
- [ ]  **主题名称**: 若修改了 `config.js` 中的 `themes` 数组，`<head>` 内联脚本会自动读取启用的主题 `id`，无需额外同步。

## 🛠️ 配置指南

本项目采用**数据驱动渲染**：`static/js/config.js` 是页面内容的唯一数据源，`script.js` 的渲染层读取它构建 DOM（纯 `textContent`，不拼 HTML 字符串，天然防注入）。改任何内容字段，重新部署即生效。

### 1. 内容配置 (`config.js`)

| 字段 | 控制内容 |
|--------|----------|
| `brand` | 导航栏品牌名、加载页文案、页脚签名与版权行 |
| `background` | 桌面端与移动端背景图路径（预留 `mode` 字段） |
| `layout` | 默认主题 `id`、侧边栏位置（`left` / `right` / `hidden`）及各模块显隐开关 |
| `nav.links` | 顶部导航链接（图标、文字、地址、是否外链、可选 `enabled`） |
| `hero` | 问候语、姓名、社交按钮（GitHub / 邮箱 / 赞赏） |
| `sidebar` | 头像下方简介、标签云、时间线 |
| `status` | 运行时间与访问统计标签、加载与降级占位文案 |
| `sections` | "site" 与 "project" 两组卡片（标题、描述、图标、链接、可选 `enabled`） |
| `skills` | 技能条图片（桌面/移动各一版，含尺寸） |
| `reward` | 赞赏弹窗提示文案与移动端收款二维码列表 |
| `themes` | 主题对象数组（`id` / `name` / `icon` / `enabled`，按 `id` 持久化） |
| `mottos` / `typingInterval` | 打字机座右铭与速度 |
| `birthTime` | 建站时间（驱动运行时长与页脚年份） |
| `notFound` | 404 页面文案 |
| `extras` | 非关键第三方脚本/样式表列表（在 `DOMContentLoaded` 后按 `enabled` 注入） |

同时，`window.renderHomepage(cfg)` 支持传入同结构 JSON 幂等重渲染页面，便于未来接入 Cloudflare Pages Functions / 后台管理预览。

删掉某一项是安全的——对应区域渲染为空，不会报错。

### 2. SEO 配置 (`index.html`)

`<title>`、`meta description`、Open Graph、Twitter Card、JSON-LD **保留在 `index.html` 中静态声明**。这是刻意的设计：微信、QQ、Twitter 等平台的爬虫不执行 JavaScript，动态注入的 `og:` 标签无法被抓取。

### 3. 更换图片与图标

- **头像**: 替换 `static/img/avatar.gif`（并同步 `config.js` 的 `avatar` 字段，如路径变化）
- **背景**: 替换 `static/img/background.webp` (建议 1920x1080, WebP 格式)
- **图标**: 项目使用 SVG Sprite (`static/svg/icons.svg`)。如需新增图标，请使用 `<symbol>` 格式添加到该文件中，`config.js` 中以 `icon-xxx` id 引用。

### 4. 主题定制

项目使用 CSS 变量实现主题系统，定义在 `static/css/theme.css` 中。核心颜色变量：

| 变量名 | 说明 | 默认值 |
|--------|------|--------|
| `--motto-color` | 座右铭文字颜色 | `#ffffff` |
| `--timeline-dot-color` | 时间线节点颜色 | `#ffffff` |
| `--timeline-active-dot-color` | 时间线活动节点颜色 | `#09f069` |
| `--avatar-border-color` | 头像边框颜色 | `rgba(255,255,255,0.6)` |
| `--modal-bg-color` | 模态框遮罩颜色 | `rgba(20,20,20,0.6)` |
| `--modal-main-bg` | 模态框内容背景 | `rgba(18,18,18,0.96)` |

如需新增主题，复制任一现有主题并修改变量值即可。

### 5. Footer 年份

Footer 年份由 `config.js` 中的 `birthTime` 自动计算：
- 当年：只显示当前年（如 `2026`）
- 跨年：显示范围（如 `2026 - 2027`）

修改建站时间即可自动适配，无需手动更新年份。

### 6. 统计服务配置 (Analytics)

第三方资源（统计脚本、可选的 Live2D 看板娘）统一在 `static/js/config.js` 的 `extras` 数组中声明，由脚本在
**DOMContentLoaded 之后**加载。这样任何第三方服务变慢或不可用时，首页依旧秒开——最多损失那个
挂件本身，不会白屏。

Live2D 看板娘默认配置 `enabled: false` 关闭：上游脚本会在控制台持续报错，且视口宽度小于 1700px 时会自动隐藏以免
遮挡侧边栏。需要时在 `config.js` 中把对应两项设为 `enabled: true` 即可。

#### 默认配置 (自定义脚本)

在 `static/js/config.js` 的 `extras` 中加入一项即可（`attrs` 支持任意属性，如 Umami 的 `data-website-id`）：

```js
// static/js/config.js
extras: [
  { tag: "script", enabled: true, attrs: { src: "https://your-analytics.com/script.js", "data-website-id": "xxxxx" } }
]
```

> ⚠️ 请勿把第三方 `<script>` / 样式表直接写进 HTML 标签——`python scripts/verify.py` 的
> `external.blocking` 检查会直接报错拦截。

#### 数据展示 (可选)

如果您希望在页脚显示 PV/UV 数据，请确保您的统计脚本能回填以下 ID 的元素：

- `mh_site_pv`: 站点总访问量
- `mh_site_uv`: 站点访客数
- `mh_page_pv`: 当前页访问量

#### 推荐替代方案

如果您还没有统计服务，推荐以下开源方案：

- **[Umami](https://umami.is/) (推荐)**:
  - ✅ 开源、免费、可私有化部署
  - ✅ 界面美观，注重隐私
- **[Counterscale](https://counterscale.dev/) (Cloudflare 专属)**:
  - ✅ 部署在 Cloudflare Workers
  - ✅ 完全免费，高性能

## 🛫 部署

本项目是纯静态的，可以免费部署到任何静态托管平台：

- **GitHub Pages**: Settings -> Pages -> Source 选择 master 分支
- **Vercel / Netlify**: 导入仓库即可，无需构建命令
- **Cloudflare Pages**: 直接连接仓库部署

## 🛠️ 技术栈详情

- **HTML5**: 语义化标签 (main, aside, nav, header, footer, section)
- **CSS3**: CSS Variables, Flexbox, Backdrop Filter, Keyframes, `conic-gradient`, `mask`, `color-mix()`
- **JavaScript**: ES6+, IntersectionObserver, LocalStorage
- **Icons**: SVG Sprite System

## 📋 浏览器兼容性

| Chrome | Firefox | Safari | Edge | IE |
| :----: | :-----: | :----: | :--: | :-: |
| ✅ 90+ | ✅ 89+ | ✅ 15+ | ✅ 90+ | ❌ |

> **注意**: 布局依赖 `aspect-ratio`、Flex `gap` 与 `overflow: clip`，因此最低版本如上。`color-mix()` 主题自适应发光色需要 Chrome 111+、Firefox 113+、Safari 16.2+，旧浏览器会自动降级为固定颜色。

## ♿ 无障碍说明

本项目注重无障碍体验，已实现以下能力：

- **ARIA 标签**: 导航、模态框、头像等关键元素均添加了 `aria-label`
- **键盘导航**: 模态框支持 Tab 循环（Focus Trap）、方向键切换图片、Esc 关闭；移动端菜单为原生 `<button>`，Esc 可收起
- **减少动画**: 自动响应 `prefers-reduced-motion: reduce`，禁用所有非必要动画
- **焦点管理**: 模态框打开时焦点自动移入，关闭时焦点恢复到触发元素

## 🤝 贡献与反馈

欢迎提交 Issue 或 Pull Request！

### 开发工作流

- **提交规范**：commit message 用英文，格式 `<emoji> <type>(<scope>): <描述>`，
  如 `🐛 fix(a11y): ...`；type 用 `feat` / `fix` / `perf` / `docs` / `chore` 等。
- **提交前校验**：`python scripts/verify.py --strict`（检查断链、HTML 结构、CSS/JS 语法、版本一致性、外部阻塞资源）。
- **渲染自测**：`node scripts/render-test.js`（核对 DOM 契约、图标引用、启动顺序、404 资源路径安全）。
- **运行时测试**：`node scripts/runtime-test.js`（验证主题切换、弹窗交互、运行时长、无障碍与 XSS 防护）。
- **发布**：`python scripts/release.py --bump patch` 一次同步版本号，勿手改 `?v=`。
- **Git 钩子**：`git config core.hooksPath .githooks` 启用仓库钩子（`commit-msg` 校验提交格式，`pre-push` 在每次推送前自动运行全量校验与测试）。

> 每次 push / PR 都会由 CI 自动跑校验与两项测试（见 `.github/workflows/verify.yml`）。

- 🐛 [报告 Bug](https://github.com/masterhulab/homepage/issues)
- 💡 [提出建议](https://github.com/masterhulab/homepage/issues)

## 📄 开源协议

本项目采用 [CC BY-NC 4.0](LICENSE) 协议。
您可以自由地分享、修改本项目，但**禁止用于商业用途**。如需商用，请联系作者获得授权。

## 🖼️ 图片版权

- `static/img/background.webp` / `background-wap.webp` / `og-cover.jpg`：
  作者使用 AI 图像工具生成的富士山暮色插画，可随本模板一同使用。
- `static/img/avatar.gif` 与赞赏二维码为作者个人资料，Fork 后请务必替换。

## 🌟 支持项目

如果这个项目对您有帮助，请在 GitHub 上点个 **Star** ⭐️ 支持一下！

[![Star History Chart](https://api.star-history.com/svg?repos=masterhulab/homepage&type=Date)](https://star-history.com/#masterhulab/homepage&Date)

---

**Made with ❤️ by [MasterHu](https://masterhu.com.cn)**
