<p align="center">
  <strong>简体中文</strong> &middot; <a href="./README.en.md">English</a>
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
    10 个模板 · 4 个组件 · 2 个动效 · 2 套风格，演示跑在 EdgeOne Makers 上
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
- **`style`（视觉风格）**：跨类型共享的小写 kebab-case 标签（如 `swiss`、`minimal`、`warm-paper`），在 `/styles/` 聚合该风格规范与同风格作品。

## 线上站点结构

- **首页**（`/` 为中文默认，`/en/` 为英文）：四类入口卡片、精选与最新混合流（可按形态 Tab、风格下拉、关键词筛选）、按风格色卡探索。
- **分类列表页**（`/templates/`、`/components/`、`/motion/`、`/styles/` 及 `/en/...`）：各自专属的筛选器、模型徽标与**一键复制 Prompt** 按钮。
- **Prompt 预览抽屉**：点击卡片上的 `Prompt` 按钮打开右侧抽屉预览（结构化阅读 / Markdown 原文切换、字符与行数统计、复制全文、下载 `prompt.md`，支持 `Esc` 关闭、焦点圈定与关闭归还焦点）。
- **悬停与实时试玩预览**：组件和动效卡片鼠标悬停片刻即可在卡片内预览（懒加载沙箱 iframe，移出即卸载）；点击封面左下角「实时试玩」胶囊可锁定试玩（iframe 内可直接交互，键盘与触屏可用，`Esc` 退出，同一时间最多一个，滚出视口或切后台自动卸载，全程 `sandbox="allow-scripts"` 隔离）。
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
# 两阶段友好新增条目：首次在干净分支生成骨架并停下等你写源码；实现后重跑完成构建、截图、校验、测试与 PR（--no-pr 只检查不提交）
npm run add -- <type>/<slug>

# 同步 README showcase 与 .github/dependabot.yml
npm run sync

npm test
npm run validate
npm run build

# 局部构建 / 截图（--slug 支持 type/slug 或全局唯一 slug，也可重复传多个）
npm run build -- --slug components/spring-faq-accordion
npm run screenshot -- --slug components/spring-faq-accordion
npm run screenshot -- --slug motion/aurora-mesh-shader-bg --check --verify-preview
npm run check:gallery   # 构建后只读检查画廊页面与浏览器交互

# 本地预览完整站点
npm run preview
```

## 构建与 CI 机制

- **校验**：检查 `type` 与目录一致、`slug` 全局唯一、按 `type` 校验 `category` 词表、`style` 规则、`styles` 的 `DESIGN.md` 与 DTCG `tokens.json` 一致（色值必须与 DESIGN 相符）、预览图 1440×900 且可读、无占位 TODO 与仓库相对死链、密钥与本机路径扫描，以及 README showcase 与 `dependabot.yml` 是否最新（Dependabot 不支持通配符目录，由 `npm run sync` 自动生成）。渲染检查还会拒绝外部域名网络请求。
- **构建**：全量 `build` 输出完整 `_site/`；`build -- --slug ...` 只更新指定条目演示并保留 `_site` 中其他已构建演示，但页面和 `catalog.json` 始终按全量条目生成；`--pages-only` 只生成页面不构建条目（供 CI 文档 PR 快速检查画廊）。`screenshot` 会同步更新 `_site` 封面，无需二次构建。按决策不生成旧 URL 跳转页，演示在两层子路径下运行（Vite `base: './'`）。
- **CI**：`.github/workflows/ci.yml` 先跑测试、提交 trailer 格式检查和 `validate`，再在 PR 上一次性构建受影响条目并用 `--check --verify-preview` 只读核对已提交预览新鲜度（绝不用 CI 截图覆盖仓库预览），配合 `--pages-only`（文档/仅删除 PR）和 `npm run check:gallery` 验证画廊页面与浏览器交互；`main` 全量构建并检查全部演示后才把 `_site/` 直接上传发布到 EdgeOne Makers（不在平台上构建，不消耗构建额度）。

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
