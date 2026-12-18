<p align="center">
  <a href="./README.md">English</a> &middot; <strong>简体中文</strong>
</p>

<h1 align="center">Agent Site Templates</h1>

<p align="center">
  由 AI 编码 Agent 设计与构建的原创网站模板。<br />
  每个模板都同时提供它的需求 brief、源码、结构化元数据，以及可直接访问的在线演示。
</p>

<p align="center">
  <a href="https://github.com/baiwumm/agent-site-templates/actions/workflows/ci.yml"><img src="https://github.com/baiwumm/agent-site-templates/actions/workflows/ci.yml/badge.svg?branch=main&style=flat-square" alt="CI" /></a>
  <a href="https://github.com/baiwumm/agent-site-templates/actions/workflows/pages.yml"><img src="https://github.com/baiwumm/agent-site-templates/actions/workflows/pages.yml/badge.svg?branch=main&style=flat-square" alt="Pages 部署" /></a>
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

<p align="center">
  <a href="https://templates.baiwumm.com/open-source-project-homepage/">
    <img src="templates/open-source-project-homepage/preview.webp" width="720" alt="Open Source Project Homepage 模板预览" />
  </a>
  <br />
  <sub>
    <a href="templates/open-source-project-homepage/">Open Source Project Homepage</a> —
    Vite + React + TypeScript，基于原创 brief 构建，演示跑在 GitHub Pages 上
  </sub>
</p>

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
| `prompt.md` | 构建该模板时真实使用的 brief —— 足够让另一个 Agent（或人）复现它。 |
| `README.md` | 模板定位、页面与交互、本地运行方式、素材署名、已知限制。 |
| `preview.<ext>` | 自己构建后的页面截图，1440×900，不是参考站截图（推荐 WebP）。 |
| 站点源码 | 站点本身：静态目录，或带 `package.json` 与已提交 `package-lock.json` 的项目。 |

每个模板还会发布在 `https://templates.baiwumm.com/<slug>/`。

## 模板列表

Gallery 由模板元数据生成，新增目录会在下次部署后出现。下表是可读索引；
[templates.baiwumm.com](https://templates.baiwumm.com/) 的在线 Gallery 才是权威列表，支持搜索与分类筛选。

| 模板 | 分类 | 技术栈 | 演示 | 源码 |
| --- | --- | --- | --- | --- |
| **Open Source Project Homepage** | Landing page | Vite · React · TypeScript · Tailwind CSS · Motion | [在线](https://templates.baiwumm.com/open-source-project-homepage/) | [`templates/open-source-project-homepage/`](templates/open-source-project-homepage/) |

Gallery 旁还会发布机器可读的 `templates.json`，包含每个模板的演示、源码、prompt 与预览链接。

## 快速开始

前置：Node.js 20.19+ 或 22.12+（Vite 8 要求 `^20.19.0 || >=22.12.0`）与 npm。仓库根目录没有依赖，脚本只使用 Node 标准库。

```bash
# 校验所有模板的元数据与必需文件
npm run validate

# 构建 Gallery 与全部模板演示到 _site/
npm run build

# 预览生成结果，http://127.0.0.1:4173
npm run preview
```

模板各自声明依赖。项目型模板用 `npm ci` 和它自己的 `build` 脚本构建；静态模板直接复制。

## Gallery 是怎么构建的

- **校验**（[`scripts/validate.mjs`](scripts/validate.mjs)）检查 schema、必需文件、slug 与分类规则、
  许可证与来源声明、预览图格式与大小。错误会让校验失败；预览图 1～2 MB 是警告，超过 2 MB 是错误。
- **构建**（[`scripts/build-site.mjs`](scripts/build-site.mjs)）把模板复制或构建到 `_site/<slug>/`，
  把预览图复制到 `_site/previews/`，用 `meta.json` 渲染 Gallery，并写出 `_site/templates.json`。
- **演示路径必须是相对路径。** 站点发布在子路径（`/<slug>/`）下，使用 `/assets/app.js` 这类根绝对路径的
  模板上线后会 404。Vite 模板设置 `base: './'`，其他框架需要等效配置。
- **CI 与发布。** `.github/workflows/ci.yml` 在每次 push 和 PR 上校验并构建；
  `.github/workflows/pages.yml` 在 `main` 上重新构建 `_site/` 并发布到 GitHub Pages。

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
   再打开 `http://127.0.0.1:4173/<slug>/` 检查。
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
├─ scripts/                  # 校验、Gallery 构建、本地预览服务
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
| [`.github/README.md`](.github/README.md) | 每个 GitHub 配置文件的作用 |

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
而不是改别人写好的标记；同时 brief 与成品可以互相校验，让评审有依据。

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
