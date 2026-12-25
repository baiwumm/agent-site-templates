<p align="center">
  <a href="./README.md">English</a> &middot; <strong>简体中文</strong>
</p>

<h1 align="center">Vibe Kit</h1>

<p align="center">
  由 AI 编码 Agent 构建的原创 UI 资产库：网站模板、UI 组件、动效特效与设计风格。<br />
  每个条目同时提供可复现的 brief（Prompt）、源码、结构化元数据与在线演示。
</p>

<p align="center">
  <a href="https://github.com/baiwumm/vibe-kit/actions/workflows/ci.yml"><img src="https://github.com/baiwumm/vibe-kit/actions/workflows/ci.yml/badge.svg?branch=main&style=flat-square" alt="Verify and deploy" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-15120f?style=flat-square" alt="MIT 许可证" /></a>
  <img src="https://img.shields.io/badge/node-%3E%3D20.19-15120f?style=flat-square" alt="Node.js 20.19 或更高版本" />
  <a href="./CONTRIBUTING.md"><img src="https://img.shields.io/badge/PRs-welcome-15120f?style=flat-square" alt="欢迎提交 PR" /></a>
</p>

<p align="center">
  🌐 <a href="https://vibe.baiwumm.com/">Vibe Kit 首页</a> &middot;
  🧭 <a href="docs/workflow.md">生产流程</a> &middot;
  📐 <a href="docs/template-spec.md">条目规范</a> &middot;
  ⚖️ <a href="docs/licensing.md">许可政策</a> &middot;
  🤖 <a href="AGENTS.md">Agent 规则</a> &middot;
  💬 <a href="https://github.com/baiwumm/vibe-kit/issues/new/choose">Issues</a>
</p>

<!-- template-showcase:start -->
<p align="center">
  <a href="https://vibe.baiwumm.com/">
    <img src="docs/assets/site-hero.png" width="720" alt="Vibe Kit 首页截图" />
  </a>
  <br />
  <sub>
    10 个模板 · 4 个组件 · 2 个动效 · 2 套风格，演示跑在 GitHub Pages 上
  </sub>
</p>
<!-- template-showcase:end -->

## 为什么是 Vibe Kit

从只做整站模板起步后，实际产出里还有独立组件、动效特效和视觉风格规范。Vibe Kit 把四种形态统一收进一个仓库和一张目录里，继续保留差异化优势：**同时发布「怎么做的」（复刻 Prompt）和「做出来的」（源码与实时演示）**。

| 类型 `type` | 仓库目录 | 线上地址 | 内容 |
| --- | --- | --- | --- |
| `templates` | `collections/templates/<slug>/` | `/templates/<slug>/` | 完整网站、多区块页面与交互体验 |
| `components` | `collections/components/<slug>/` | `/components/<slug>/` | 可拆走的交互组件、卡片、控件与小组件 |
| `motion` | `collections/motion/<slug>/` | `/motion/<slug>/` | WebGL 着色器、动态字体、转场与视觉特效 |
| `styles` | `collections/styles/<slug>/` | `/styles/<slug>/` | 风格样板页 + `DESIGN.md` + `tokens.json` 导出 |

所有条目统一放在顶层 `collections/` 目录下，保持仓库根目录干净。元数据拆成三个正交维度：

- **`type`（交付形态）**：对应 `collections/` 子目录和 URL 第一段，以及卡片左上角徽标。
- **`category`（子分类）**：按类型各自独立的词表（模板沿用原 8 个场景分类；组件是卡片/表单/导航等；动效是文字/转场/着色器等；`styles` 可不填）。
- **`style`（视觉风格）**：跨类型共享的小写 kebab-case 标签（如 `swiss`、`minimal`、`warm-paper`），在 `/styles/` 页把同风格的四类作品横向串起来。

## 线上站点结构

- **首页**（`/` 为中文默认，`/en/` 为英文；旧 `/zh/` 跳转到 `/`）：四类入口卡片、精选与最新混合流（可按形态 Tab、风格下拉、关键词筛选）、按风格色卡探索。
- **分类列表页**（`/templates/`、`/components/`、`/motion/`、`/styles/` 及 `/en/...`）：各自专属的筛选器、模型徽标与**一键复制 Prompt** 按钮。
- **悬停实时预览**：组件和动效卡片鼠标悬停片刻即可在卡片内看到真实运行效果（懒加载 iframe，移出即卸载）。
- **风格聚合与导出**（`/styles/`）：直接复制 `DESIGN.md`、下载 `tokens.json`，并按风格筛选跨类型的模板/组件/动效作品。
- **机器可读目录**：[`catalog.json`](https://vibe.baiwumm.com/catalog.json)（`templates.json` 保留为兼容别名，条目均带 `type` 字段）。

## 每个条目包含什么

| 文件 | 作用 |
| --- | --- |
| `meta.json` | `type`、`slug`、`category`（按类型）、`style`、标签、技术栈、可选初版 `models`、来源与许可证、入口、预览图。 |
| `prompt.md` | 最终验收版本的可复现 brief，也是列表页「复制 Prompt」按钮复制的内容。 |
| `README.md` | 定位、交互、运行方式、素材来源、已知限制。 |
| `DESIGN.md` + `tokens.json` | **`styles` 必填**：原创设计规范与机器可读令牌（绝不搬运商业站的 CC BY-NC 规范）。 |
| `preview.<ext>` | 由脚本截取的 1440×900 真实构建预览图（推荐 WebP）。 |
| 源码 | 静态目录（优先推荐）或带 `package.json` 与 `package-lock.json` 的工程。 |

## 快速开始

前置：Node.js 20.19+ 或 22.12+ 与 npm。根目录 `npm install` 一次（安装截图工具 `playwright-core`），条目不依赖根目录的包。

```bash
# 端到端新增条目：脚手架 meta、同步 README/dependabot、构建、截图、校验、提 PR
npm run add -- <type>/<slug>

# 同步 README showcase 与 .github/dependabot.yml
npm run sync

npm test
npm run validate
npm run build

# 局部构建 / 截图（--slug 支持 type/slug 或全局唯一 slug，也可重复传多个）
npm run build -- --slug components/spring-faq-accordion
npm run screenshot -- --slug components/spring-faq-accordion
npm run screenshot -- --slug motion/aurora-mesh-shader-bg --check

# 本地预览完整站点
npm run preview
```

## 构建与 CI 机制

- **校验**：检查 `type` 与目录一致、`slug` 全局唯一、按 `type` 校验 `category` 词表、`style` 规则、`styles` 的 `DESIGN.md` 与 `tokens.json`、预览图 1440×900、密钥与本机路径扫描，以及 README showcase 与 `dependabot.yml` 是否最新（Dependabot 不支持通配符目录，由 `npm run sync` 自动生成）。
- **构建**：输出 `_site/<type>/<slug>/` 全屏演示、`_site/<type>/index.html` 分类列表页、`_site/previews/<type>/` 封面、`_site/prompts/<type>/` 供复制的 prompt 文本与 `catalog.json`。按决策不生成旧 URL 跳转页。演示在两层子路径下运行，Vite 必须设 `base: './'`。
- **CI**：`.github/workflows/ci.yml` 在 PR 上通过 `scripts/changed-templates.mjs` 识别 `collections/<type>/<slug>/` 变更，只构建/截图/检查受影响的 `<type>/<slug>`；`main` 全量构建检查全部演示后才发布到 GitHub Pages。

## 仓库结构

```text
.
├─ AGENTS.md                 # 编码 Agent 硬性规则
├─ CONTRIBUTING.md           # 贡献规范
├─ collections/              # 所有内容形态统一放在这里
│  ├─ templates/<slug>/
│  ├─ components/<slug>/
│  ├─ motion/<slug>/
│  └─ styles/<slug>/         # 含 DESIGN.md 与 tokens.json
├─ docs/                     # 流程、规范、Agent 简报、许可政策
├─ schema/template.schema.json
├─ site/                     # 页面骨架、样式、前端交互、多语言与静态资源
├─ scripts/                  # 校验、构建、截图、add、sync、变更检测
└─ .github/                  # CI、Dependabot（自动生成）、Issue/PR 模板
```

## 以后新增分类怎么扩展

新增交付形态属于共享改动，完整清单见 [`docs/workflow.md`](docs/workflow.md) 第 6 节：`ITEM_TYPES`（`scripts/lib/constants.mjs`）、`CATEGORIES_BY_TYPE` / `CATEGORY_LABELS`（`scripts/lib/repo.mjs`）、schema enum 与 `allOf`、`scripts/lib/readme-index.mjs` 的每类计数文案、语言文件 `typeLabels` / `messages.types` / `nav` 与导航 token、`build-site.mjs` 的筛选与预览分支、`site/404.html`、`template-idea.yml` 的 `id: type` 下拉、文档与测试期望。只给现有类型加子分类则只需改该类型的词表、schema enum、语言标签、文档与测试。扫描、构建、Dependabot 生成和增量检测都会读取 `ITEM_TYPES`。

提示词 / 想法没有写明分类时，按 [`docs/workflow.md`](docs/workflow.md) 第 1 节的分类判定规则确定；仍不明确先问提出者，不要把 `npm run add` 的默认值当作决定。

## 参与贡献与许可

先读 [`CONTRIBUTING.md`](CONTRIBUTING.md) 与 [`docs/workflow.md`](docs/workflow.md)。一个条目一条分支（`<type>/<slug>`）一个 PR。安全问题走[私密报告](https://github.com/baiwumm/vibe-kit/security/advisories/new)。仓库代码以 [MIT](LICENSE) 发布，条目另有声明时以条目目录内声明为准。
