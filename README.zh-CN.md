<p align="center">
  <a href="./README.md">English</a> &middot; <strong>简体中文</strong>
</p>

<h1 align="center">Agent Site Templates</h1>

<p align="center">
  由 AI 编码 Agent 设计与构建的原创网站模板。<br />
  每个模板都同时提供它的需求 brief、源码、结构化元数据，以及可直接访问的在线演示。
</p>

<p align="center">
  <a href="https://github.com/baiwumm/agent-site-templates/actions/workflows/ci.yml"><img src="https://github.com/baiwumm/agent-site-templates/actions/workflows/ci.yml/badge.svg?branch=main&style=flat-square" alt="Verify and deploy" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-15120f?style=flat-square" alt="MIT 许可证" /></a>
  <img src="https://img.shields.io/badge/node-%3E%3D20.19-15120f?style=flat-square" alt="Node.js 20.19 或更高版本" />
  <a href="./CONTRIBUTING.md"><img src="https://img.shields.io/badge/PRs-welcome-15120f?style=flat-square" alt="欢迎提交 PR" /></a>
</p>

<p align="center">
  🌐 <a href="https://templates.baiwumm.com/">模板库</a> &middot;
  🧭 <a href="docs/workflow.md">生产流程</a> &middot;
  📐 <a href="docs/template-spec.md">模板规范</a> &middot;
  ⚖️ <a href="docs/licensing.md">许可政策</a> &middot;
  🤖 <a href="AGENTS.md">Agent 规则</a> &middot;
  💬 <a href="https://github.com/baiwumm/agent-site-templates/issues/new/choose">Issues</a>
</p>

<!-- template-showcase:start -->
<p align="center">
  <a href="https://templates.baiwumm.com/">
    <img src="docs/assets/site-hero.png" width="720" alt="模板库首页截图" />
  </a>
  <br />
  <sub>
    11 个模板，演示跑在 GitHub Pages 上
  </sub>
</p>
<!-- template-showcase:end -->

## 为什么做这个仓库

多数模板库发布的是做好的结果，多数 prompt 库发布的是提示词。
本仓库把同一个构建过程的两半一起发布，每个模板都包含：

- 交给 Agent 的 **brief**，写在本仓库里；
- Agent 产出的 **源码**；
- 用于索引的 **元数据**；
- 从真实构建结果截取的 **预览图**；
- 与同一提交对应的 **在线演示**。

这带来三种用法：直接复用完整站点、研究 Agent 如何走到这个结果、亲自验证成品。
这里没有搬运或付费模板 —— [来源与许可政策](docs/licensing.md)是评审的一部分，不是建议。

## 每个模板包含什么

| 文件 | 作用 |
| --- | --- |
| `meta.json` | 身份与构建信息：slug、分类、标签、技术栈、许可证、入口、预览图。由 [`schema/template.schema.json`](schema/template.schema.json) 校验。 |
| `prompt.md` | 最终验收版本的可复现 brief —— 足够让另一个 Agent（或人）复现它；UI 或交互微调后按最终成品和验收标准重新生成。 |
| `README.md` | 模板定位、页面与交互、本地运行方式、素材署名、已知限制。 |
| `preview.<ext>` | 自己构建后的页面截图，1440×900，不是参考站截图（推荐 WebP）。 |
| 站点源码 | 站点本身：静态目录，或带 `package.json` 与已提交 `package-lock.json` 的项目。 |

每个模板还会发布在 `https://templates.baiwumm.com/<slug>`。

## 模板列表

Gallery 由模板元数据生成，新增目录会在下次部署后出现。下表是可读索引；
[templates.baiwumm.com](https://templates.baiwumm.com/) 的在线 Gallery 才是权威列表，支持搜索与分类筛选。

<!-- template-table:start -->
| 模板 | 分类 | 技术栈 | 演示 | 源码 |
| --- | --- | --- | --- | --- |
| **SystemsGuild — Interactive Engineering Workshop Deck** | 演示文稿 | Vite · React · TypeScript · Tailwind CSS | [在线](https://templates.baiwumm.com/workshop-training-course-slide-deck) | [`templates/workshop-training-course-slide-deck/`](templates/workshop-training-course-slide-deck/) |
| **3D Flower Garden Toy** | 3D / WebGL | Vite · TypeScript · Three.js · CSS | [在线](https://templates.baiwumm.com/3d-flower-garden-toy) | [`templates/3d-flower-garden-toy/`](templates/3d-flower-garden-toy/) |
| **ChromaGrid — Interactive Color Palette Contrast Lab** | 交互 | Vite · React · TypeScript · Tailwind CSS | [在线](https://templates.baiwumm.com/interactive-color-palette-contrast-lab) | [`templates/interactive-color-palette-contrast-lab/`](templates/interactive-color-palette-contrast-lab/) |
| **Sales & Growth Leader Resume — Dual-Mode Executive CV** | 简历 | Vite · React · TypeScript · Tailwind CSS | [在线](https://templates.baiwumm.com/sales-growth-leader-resume) | [`templates/sales-growth-leader-resume/`](templates/sales-growth-leader-resume/) |
| **Service Status Page** | SaaS | Vite · React · TypeScript · Tailwind CSS | [在线](https://templates.baiwumm.com/service-status-page) | [`templates/service-status-page/`](templates/service-status-page/) |
| **Trending Topics Microblog — Local-First Sample Community** | 博客 | Vite · React · TypeScript · Tailwind CSS | [在线](https://templates.baiwumm.com/trending-topics-microblog) | [`templates/trending-topics-microblog/`](templates/trending-topics-microblog/) |
| **Aurora Coming Soon — Ferrywheel Launch Page** | 落地页 | Vite · React · TypeScript · Tailwind CSS · Motion | [在线](https://templates.baiwumm.com/aurora-coming-soon) | [`templates/aurora-coming-soon/`](templates/aurora-coming-soon/) |
| **Minimal Developer Portfolio** | 作品集 | Vite · React · TypeScript · Tailwind CSS · Motion | [在线](https://templates.baiwumm.com/minimal-developer-portfolio) | [`templates/minimal-developer-portfolio/`](templates/minimal-developer-portfolio/) |
| **Kettle Launch — Kanban Project Board** | 仪表盘 | Vite · React · TypeScript · Tailwind CSS · Motion | [在线](https://templates.baiwumm.com/kanban-project-board-app) | [`templates/kanban-project-board-app/`](templates/kanban-project-board-app/) |
| **Tactile Bento Personal Card** | 作品集 | Vite · React · TypeScript · Tailwind CSS | [在线](https://templates.baiwumm.com/tactile-bento-personal-card) | [`templates/tactile-bento-personal-card/`](templates/tactile-bento-personal-card/) |
| **Open Source Project Homepage** | 落地页 | Vite · React · TypeScript · Tailwind CSS · Motion | [在线](https://templates.baiwumm.com/open-source-project-homepage) | [`templates/open-source-project-homepage/`](templates/open-source-project-homepage/) |
<!-- template-table:end -->

Gallery 旁还会发布机器可读的 `templates.json`，包含每个模板的演示、源码、prompt 与预览链接。

## 快速开始

前置：Node.js 20.19+ 或 22.12+（Vite 8 要求 `^20.19.0 || >=22.12.0`）与 npm。校验、测试与构建脚本只使用 Node 标准库；
根目录唯一的 devDependency `playwright-core` 只供截图命令使用，驱动本机已安装的 Chrome 或 Edge。
使用截图命令前在根目录执行一次 `npm install` 即可。模板本身不得依赖根目录的包。

```bash
# 端到端新增一个模板：meta.json 脚手架、README 行、构建、预览图、校验、PR
npm run add -- <slug>

# 从 meta.json 重新生成 README 的模板行（重命名或删除模板后运行）
npm run sync

# 校验器的单元测试（改 scripts/ 或 schema/ 时运行）
npm test

# 校验所有模板的元数据与必需文件
npm run validate

# 构建 Gallery 与全部模板演示到 _site/
npm run build

# 从构建好的演示截取 1440×900 预览图（需先 npm install，并装有 Chrome 或 Edge）
npm run screenshot -- --slug <slug>   # 单个模板；全量构建后用 --all

# 验证演示在 1440 / 768 / 390 宽度下无报错、无横向溢出（不写文件）
npm run screenshot -- --slug <slug> --check

# 预览生成结果，http://127.0.0.1:4173
npm run preview
```

只改一个模板时，`npm run build -- --slug <slug>` 只构建这一个，Gallery 也只列出它。

模板各自声明依赖。项目型模板用 `npm ci` 和它自己的 `build` 脚本构建；静态模板直接复制。

## Gallery 是怎么构建的

- **校验**（[`scripts/validate.mjs`](scripts/validate.mjs)）检查 schema、必需文件、slug 与分类规则、
  保留 slug、符号链接、许可证与来源声明、预览图格式、大小与 1440×900 尺寸、非 MIT 模板的 LICENSE 文件，
  以及两份根 README 是否各有一行且没有残留行；模板里的密钥、本机绝对路径和 `.env` 文件也会让校验失败。
  错误会让校验失败；预览图 1～2 MB 是警告，超过 2 MB 是错误。
- **构建**（[`scripts/build-site.mjs`](scripts/build-site.mjs)）把模板复制或构建到 `_site/<slug>/`，
  把预览图复制到 `_site/previews/`，用 `meta.json` 渲染 Gallery，并写出 `_site/templates.json`；
  还会为 GitHub Pages 生成 `sitemap.xml`、`robots.txt` 和品牌化的 `404.html`。
- **截图**（[`scripts/screenshot.mjs`](scripts/screenshot.mjs)）启动 `_site/` 的本地服务，用无头 Chrome 或 Edge
  以 1440×900、减少动态效果打开 `/<slug>`，页面报错或资源加载失败会直接失败，然后写入 `meta.preview`
  （WebP 超过 1 MB 会自动降低质量重编码）。运行前需要先构建；`--slug <slug>` 截取单个模板，
  `--all` 截取构建结果里的全部模板。
- **演示路径必须是相对路径。** 站点发布在子路径（`/<slug>`）下，使用 `/assets/app.js` 这类根绝对路径的
  模板上线后会 404。Vite 模板设置 `base: './'`，其他框架需要等效配置。
- **CI 与发布。** `.github/workflows/ci.yml`（"Verify and deploy"）是一条带闸门的流水线：运行测试与校验，
  再构建并做渲染检查——PR 只覆盖改动过的模板，推送到 `main` 时全量构建并在 1440/768/390 宽度检查所有演示，
  全部通过后 deploy 任务才把 `_site/` 发布到 GitHub Pages。`.github/workflows/automerge.yml` 给
  Dependabot 的依赖 PR 自动开启合并；模板 PR 始终人工合并。

首次发布需要手动设置一次：**Settings → Pages → Source → GitHub Actions**
（`configure-pages` 没有个人访问令牌时无法自动启用 Pages）。之后每次推送到 `main` 都会自动发布。

## 新增一个模板

一个模板 = `templates/<slug>/` 下的一个目录 + 一条分支 + 一个 PR。

1. 阅读 [`docs/workflow.md`](docs/workflow.md)、[`docs/template-spec.md`](docs/template-spec.md)、
   [`docs/licensing.md`](docs/licensing.md)。
2. 用自己的话写一份原创 brief：概念、受众、页面 section、交互、视觉方向与范围。
3. 如果想先对齐方向，用 **Template idea** 表单提 issue
   （[issue 表单](https://github.com/baiwumm/agent-site-templates/issues/new?template=template-idea.yml)）。
4. 自己构建，或把 [`docs/agent-workflow.md`](docs/agent-workflow.md) 交给编码 Agent
   （Claude Code、Codex、Cursor 等）。
5. 在仓库根目录运行 `npm run validate`、`npm run build`、`npm run preview`，
   再打开 `http://127.0.0.1:4173/<slug>` 检查；预览图用
   `npm run screenshot -- --slug <slug>` 生成，不要手工截图。
6. 提交 PR 并填写检查清单。合并到 `main` 后演示自动发布。

如果你是 Agent，先读 [`AGENTS.md`](AGENTS.md)。不要在一次任务里生成多个模板：
一个模板一条分支、一个 PR 是评审规则，不是偏好。

## 仓库结构

```text
.
├─ AGENTS.md                 # 面向编码 Agent 的硬性约定
├─ CODE_OF_CONDUCT.md        # Contributor Covenant 2.1
├─ CONTRIBUTING.md           # 贡献方式与评审期望
├─ SECURITY.md               # 私下报告安全问题
├─ LICENSE                   # MIT（仓库代码）
├─ docs/
│  ├─ workflow.md            # 选题 → 构建 → 审查 → 发布
│  ├─ template-spec.md       # 目录布局与 meta.json 字段
│  ├─ agent-workflow.md      # 可直接复制的 Agent 任务提示词与评审清单
│  └─ licensing.md           # 来源、素材与署名政策
├─ schema/
│  └─ template.schema.json   # meta.json 的 JSON Schema
├─ templates/                # 每个模板一个目录
│  └─ README.md              # 模板目录里有什么
├─ site/                     # Gallery 页面源码（HTML/CSS/JS）
├─ scripts/                  # 校验、测试、构建、截图、本地预览服务
├─ test/                     # 校验器与构建辅助脚本的 Node 测试套件
├─ .agents/                  # 项目级 skills，含用于提交署名的 ai-commit-trailer
└─ .github/                  # CI、Pages、issue 表单、PR 模板、Dependabot
```

## 文档

| 文档 | 内容 |
| --- | --- |
| [`docs/workflow.md`](docs/workflow.md) | 完整流程：idea → 分支 → 构建 → 自检 → PR → CI → 发布 |
| [`docs/template-spec.md`](docs/template-spec.md) | 必需文件、全部 `meta.json` 字段、分类、许可证、预览图规则 |
| [`docs/agent-workflow.md`](docs/agent-workflow.md) | 可直接粘贴的 Agent 任务提示词、评审清单、常见失败 |
| [`docs/licensing.md`](docs/licensing.md) | 允许的来源、禁止进入仓库的内容、`CREDITS.md` 格式 |
| [`AGENTS.md`](AGENTS.md) | 编码 Agent 的命令、改动范围与来源约束 |
| [`CONTRIBUTING.md`](CONTRIBUTING.md) | 贡献类型、环境、提交约定、评审流程 |
| [`SECURITY.md`](SECURITY.md) | 漏洞报告渠道与范围 |
| [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md) | 社区行为准则与处理方式 |
| [`.github/CONFIGURATION.md`](.github/CONFIGURATION.md) | 每个 GitHub 配置文件的作用 |

仓库文档以中文撰写；本 README 与贡献类文档为双语或英文优先。每份文档写的是规则，而不只是偏好。

## 常见问题

### 模板真的是 AI 构建的吗？

是人配合编码 Agent 构建的。Agent 写实现；人负责写或确认 brief、审查 diff、检查演示，
并确认没有复制受限内容。使用的工具在 PR 中说明；如果工具影响了构建过程，也会记在 `prompt.md` 里。

### 能商用吗？

仓库代码是 MIT。每个模板在 `meta.json` 里声明自己的 `license`（多数是 MIT），
字体、图标、依赖、商标等第三方部分在模板 `README.md` 或 `CREDITS.md` 中署名。
上线前请阅读这些说明。模板里绘制的框架或产品标识仍属于各自权利人，演示不等于授予商标许可。

### 必须用构建工具吗？

不需要。静态 HTML/CSS/JS 是默认也是推荐做法，只有交互确实需要时才引入构建步骤；
这类模板会提交 `package-lock.json` 并用 npm 构建。

### 为什么连 prompt 一起发布？

成品页只体现结果，不体现决策。有了 brief，你可以改受众、改 section、改视觉方向后整体重建，
而不是改别人写好的标记。发布出来的 `prompt.md` 描述的是最终验收通过的模板：如果初稿提示词之后
微调过 UI 或交互，会按最终成品和验收标准重新生成，让 brief 与成品保持一致、便于评审。

### 这里是付费模板库或搬运站吗？

不是。付费 prompt、源码、Build Kit、截图与品牌素材不允许进入本仓库；
`inspired-by` 的条目也必须用原创 brief 重建。规则与原因见 [`docs/licensing.md`](docs/licensing.md)，
被举报违规的内容会被移除。

### 演示坏了去哪里反馈？

带模板 slug 和演示 URL 提
[bug report](https://github.com/baiwumm/agent-site-templates/issues/new?template=bug-report.yml)。
安全问题请走[私密报告](https://github.com/baiwumm/agent-site-templates/security/advisories/new)，
不要开公开 issue。

### 怎么让一个模板被收录？

提 **Template idea** issue，或直接提交带目录和检查清单的 PR。小而聚焦的 PR 比一次提交一批模板快得多。

## 参与贡献

欢迎贡献：新模板、Gallery 与构建脚本的修复、文档、范围清晰的 issue。
先读 [`CONTRIBUTING.md`](CONTRIBUTING.md)，再提 issue 或 PR。
所有参与者需遵守[行为准则](CODE_OF_CONDUCT.md)。

由于是小型项目，评审期望如下：

- CI 必须通过（`npm run validate` 与 `npm run build` 是同一道门禁）。
- 一个 PR 只做一件事，一个 PR 只加一个模板。
- 评审关注原创性、可访问性、响应式与 prompt 是否匹配成品，不评判个人审美。
- issue 与 PR 按尽力而为处理，不承诺响应时间。

## 安全

模板代码会在浏览器中运行，项目型模板的构建还会安装依赖。
如果你在 Gallery、构建脚本、CI 工作流或模板代码中发现漏洞，请私下报告，见 [`SECURITY.md`](SECURITY.md)。

## 项目状态

脚手架、校验、Gallery 构建与 GitHub Pages 部署已经稳定。模板库通过一个个经过评审的 PR 增长；
在线 Gallery 就是当前状态，`main` 就是实际发布的内容。

## 许可证

仓库代码以 [MIT](LICENSE) 发布，模板另有声明时以模板为准。
每个模板的许可证、素材署名与第三方声明都在各自目录内。
