# 模板生产流程

本仓库的每个模板都要经过同一条流水线：**选题 → 构建 → 自检 → PR → CI → 合并发布**。模板由人或 Agent 构建，但规则一致。

## 总览

```mermaid
flowchart LR
  A["1. 提 Issue"] --> B["2. 建分支"]
  B --> C["3. 构建模板"]
  C --> D["4. 本地自检"]
  D --> E["5. 提 PR"]
  E --> F["6. CI 验证"]
  F --> G["7. 合并 main"]
  G --> H["8. Pages 发布"]
```

## 0. 底线

- 只做原创或来源可合法再分发的内容。商业模板站的付费 prompt、源码、Build Kit、截图和品牌素材一律不进入本仓库。
- 一个模板 = 一个目录 = 一条分支 = 一个 PR。
- `templates/<slug>/meta.json` 是元数据的唯一来源；不要手写 Gallery 卡片。
- 不要直接编辑 `_site/`。它由 `npm run build` 生成，并被 `.gitignore` 忽略。
- 在线演示必须能从 `main` 构建并部署；本地能打开不代表完成。
- 模板构建产物必须能在仓库子路径下工作，见第 3 节。
- Issue 与 PR 必须按模板填写；信息不全的 PR 会被要求补全后再评审。
- AI 参与要在 PR 中说明。Agent 不得自行创建 release、tag，或改动仓库的许可证与行为准则。

## 1. 选题

1. 用 [Template idea](../.github/ISSUE_TEMPLATE/template-idea.yml) issue 表单提出一个模板想法：
   工作标题、分类、页面范围、视觉方向、素材来源和构建方式都在表单里。
2. 在 issue 中确定：
   - `slug`：小写 kebab-case，之后不能随意改（会影响演示 URL）
   - `category`：从规范中的分类中选一个
   - 目标用户与一句话定位
   - 页面范围：核心体验 + 3～5 个支撑 section
   - 关键交互与移动端行为
   - 素材来源：图片、字体、图标由谁提供、许可证是什么
   - 参考链接（只写高层灵感来源，不复制其内容）
3. 确认素材授权：不能确认授权时，改用自己生成的素材或可商用素材。
4. 第一版控制范围，先把一个完整体验做实，再考虑扩展。

参考 VibeFather 等商业模板站时，**不要**把它们的 prompt、DESIGN.md、Build Kit、demo 源码、截图或素材放进仓库。仅记录一个 URL 作为灵感来源，然后在 `meta.json` 中使用 `source.type: "inspired-by"`。具体规则见 [licensing.md](licensing.md)。

## 2. 分支和目录

```bash
git switch -c template/<slug>
mkdir -p templates/<slug>
```

目录结构见 [template-spec.md](template-spec.md)。每个模板至少包含：

```text
templates/<slug>/
├─ meta.json        # 元数据，必须校验通过
├─ README.md        # 模板说明
├─ prompt.md        # 可复现最终验收版本的 brief / prompt
├─ preview.webp     # 预览图（也支持 png / jpg / jpeg / avif）
└─ 站点源码...
```

## 3. 构建

可以把 [agent-workflow.md](agent-workflow.md) 里的任务提示词交给 Agent，也可以自己完成。Agent 开始前必须阅读 `AGENTS.md`。

最省事的入口是 `npm run add -- <slug>`：它会补全 `meta.json`（并询问初版开发模型 `models`）、同步根 README 的主站门面区块、构建、截预览图、跑校验，问三个只有人能回答的问题（是否看过演示、`prompt.md` 是否定稿、来源声明），最后建分支提交并开 PR。它也可以分步手工替代，见下文。

实现约定：

- 默认静态 HTML/CSS/JS；只有交互确实需要时才引入构建工具或框架。
- 用语义化 HTML、明确的标题层级、图片 `alt`、表单 `label`、清晰可见的键盘焦点。
- Tailwind 类名：能用规范类名时不要写方括号任意值（间距按 `px / 4`、透明度用整数百分比、`rotate`/`scale`/`z` 用数字）；`npm run validate` 会拒绝可改写的情况，颜色、阴影、grid 模板、字号和圆角等没有精确等价物的值继续用方括号。
- 至少检查 1440、768、390 三个宽度，不能出现横向滚动。
- 动画要尊重 `prefers-reduced-motion`。
- 不加入统计脚本、追踪代码、密钥、个人数据或失效的外链。
- 不复制任何参考站点的文案、布局、logo 或图片。
- **子路径部署很关键**：演示地址是 `https://templates.baiwumm.com/<slug>`。构建产物不得使用根绝对路径引用本地资源（例如 `/assets/app.js`）；请使用相对路径。Vite 可设置 `base: './'`；其他框架也要按子路径配置。
- 预览图必须来自本模板自己的构建结果，不能截取参考站。
- `prompt.md` 写能复现最终验收版本的 brief：没有提示词、自己做的模板在验收后按成品补写；先有初稿再微调 UI 或交互的，验收后按最终验收标准和实际成品重新生成。不要写空泛的占位话，也不要保留过期初稿；提示词来源按 [licensing.md](licensing.md) 第 4 节判断。
- 模板内的 `README.md` 说明结构、交互、本地运行方式、素材来源和已知限制。
- 运行 `npm run sync` 同步根 `README.md` 与 `README.zh-CN.md` 的主站门面区块（模板数量）；根 README 不再维护单模板表格，完整模板目录以在线 Gallery 为准。

生成预览图（不要手工截图）：

```bash
npm install                                   # 首次，安装截图工具 playwright-core
npm run build -- --slug <slug>
npm run screenshot -- --slug <slug>
```

脚本用本机 Chrome 或 Edge 无头打开构建好的 `/<slug>`，输出 1440×900、1 MB 以内的 `meta.preview`；页面报错或资源加载失败会直接失败。需要人工查看时再运行 `npm run preview` 打开 `http://127.0.0.1:4173/<slug>`。

## 4. 自检与质量门槛

完整的合并清单只维护一份：[PR 模板](../.github/PULL_REQUEST_TEMPLATE.md)。提 PR 时逐项如实填写，不要凭印象勾选。

本地必须通过的三道硬门槛：

```bash
npm run validate   # meta.json、文件结构、预览尺寸、密钥扫描、README 门面区块
npm run build      # Gallery 与全部模板演示
npm run preview    # 打开 http://127.0.0.1:4173/<slug> 检查子路径下的表现
```

生成或更新预览图用 `npm run screenshot -- --slug <slug>`（先构建；首次在根目录 `npm install` 一次），全量构建后可用 `npm run screenshot -- --all` 一次刷新并检查所有模板。只改一个模板时，可以用 `npm run build -- --slug <slug>` 跳过其他模板的安装与构建，加快内循环；提交前仍要跑一次完整的 `npm run build`。

验收完成后、提交 PR 前，再确认 `prompt.md` 已按最终验收标准和实际成品重新生成（UI、交互、响应式或状态有微调时尤其重要），并重新生成预览图，确保两者都对应最终版本。

## 5. 提交 PR

```bash
git add templates/<slug>
npm run validate
npm run build
git commit -m "feat(template): add <slug>"
git push -u origin template/<slug>
```

PR 模板会要求填写：

- 变更类型：新模板 / 已有模板 / Gallery / 脚本与 schema / 文档 / GitHub 配置
- 模板信息：slug、分类、合并后的演示 URL、`source` 类型与许可证、提示词来源（自己写 / 无提示词补写 / 第三方 prompt / adapted）
- 共享改动的原因与影响面（如果改了 `scripts/`、`site/`、`schema/`、`.github/`）
- 实际运行过的命令与输出，不要写“应该能过”
- 截图或演示地址；视觉改动必须提供
- AI 参与说明：使用的工具，以及你本人审查了哪些部分
- 已知限制或后续想法

CI 会在 PR 上运行 `npm test`、`npm run validate`，再只构建改动过的模板、重新截图并对每个改动模板做 1440/768/390 渲染检查；共享脚本、站点代码等改动以及 `main` 上的提交会全量构建并对所有演示做渲染检查。分支保护要求 Verify 检查通过才能合并。

## 6. CI 与发布

- `.github/workflows/ci.yml`（"Verify and deploy"）：一条流水线、两道闸。Verify 任务在推送 `main` 和 PR 上运行脚本测试与校验；PR 用 `scripts/changed-templates.mjs` 只验证受影响的模板（构建、重新截图、并在 1440/768/390 宽度做渲染检查），`main` 全量构建并对所有演示做渲染检查；全部通过后，deploy 任务才把 `_site/` 发布到 GitHub Pages——部署不会早于验证。
- `.github/workflows/automerge.yml`：给 Dependabot 的依赖 PR 自动开启合并（squash），Verify 通过即合并；人和 Agent 的模板 PR 不受影响，仍按策略人工合并。
- `.github/CODEOWNERS`：自动向维护者请求评审。
- `.github/dependabot.yml`：每周分组更新工作流 actions、根目录的 `playwright-core`，以及已收录的项目模板依赖（当前为 `templates/open-source-project-homepage`）；新增项目模板时同步加一条，删除模板时移除。
- 构建脚本会逐个安装并构建项目型模板（`npm ci && npm run build`），然后生成：
  - `_site/index.html`：Gallery
  - `_site/<slug>/`：模板演示（旧的 `_site/templates/<slug>/` 仅保留跳转页）
  - `_site/previews/<slug>.<ext>`：预览图
  - `_site/templates.json`：机器可读的模板目录
  - `_site/sitemap.xml`、`_site/robots.txt`、`_site/404.html`：站点级 SEO 与错误页
  - `_site/og.png`：社交分享卡片，来自 `site/public/`

首次发布前，仓库管理员需要在 **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**。启用后，`main` 每次更新都会自动发布。

## 7. 修改、下线与删除

- 修改已有模板同样通过 PR；更新预览图和 `meta.json`，并确认演示 URL 不变。若 UI 或交互改动影响验收结果，同时按最终成品重新生成 `prompt.md`。
- 删除模板是破坏性变更：在 PR 中说明原因，删除 `templates/<slug>/`，相关演示会在下一次部署后消失。
- 收到侵权或来源投诉时，先移除或替换有争议的素材，再讨论是否保留模板。
- 删除模板或改动 slug 后，运行 `npm run sync` 同步根 README 门面区块中的模板数量（`README.md` 与 `README.zh-CN.md`），并确认相关文档里没有遗留指向已删除模板的链接。
- 行为问题按 [CODE_OF_CONDUCT.md](../CODE_OF_CONDUCT.md) 处理；安全问题按 [SECURITY.md](../SECURITY.md)
  走私密报告渠道，不要在 issue 中披露细节。

## 8. 常见问题

**本地能打开，合并后资源 404？**

检查构建产物是否引用了 `/assets/...` 这类根绝对路径。应配置为相对路径；Vite 模板使用 `base: './'`。

**`npm run build` 卡在 `npm ci`？**

确认模板包含和 `package.json` 同步的 `package-lock.json`；可以先在模板目录执行 `npm install --package-lock-only` 再重试。

**预览图应该截哪里？**

不用手截：先构建，再运行 `npm run screenshot -- --slug <slug>`，脚本会截取 1440×900 的演示首屏写入 `meta.preview`。不要用参考网站或设计稿截图。

**模板可以完全不用构建工具吗？**

可以，而且优先推荐。没有 `package.json` 的模板按静态目录直接复制发布。

**PR 被要求拆成多个怎么办？**

按变更类型拆：一个模板一个 PR，共享脚本、Gallery、文档各自单独一个 PR。评审者要求拆分是为了让
CI 结果可归因，不是在否定内容。

**提交后多久会有回复？**

没有承诺时限。这个仓库由单人维护，review 按尽力而为处理；CI 先失败或信息不全的 PR 会排在后面。
如果两周没有回应，在 PR 里补一条评论说明现状，不要重复开新 PR。

## 9. 社区与支持

| 需求 | 渠道 |
| --- | --- |
| 提一个模板想法 | [Template idea 表单](../.github/ISSUE_TEMPLATE/template-idea.yml) |
| 报告 Gallery、演示或脚本的问题 | [Bug report 表单](../.github/ISSUE_TEMPLATE/bug-report.yml) |
| 改进 Gallery、流程或文档 | [Feature request 表单](../.github/ISSUE_TEMPLATE/feature-request.yml) |
| 安全漏洞 | [私密报告](https://github.com/baiwumm/agent-site-templates/security/advisories/new)，见 [SECURITY.md](../SECURITY.md) |
| 行为问题 | me@baiwumm.com，见 [CODE_OF_CONDUCT.md](../CODE_OF_CONDUCT.md) |
| 贡献前先了解规则 | [CONTRIBUTING.md](../CONTRIBUTING.md) |

不要用 issue 做代码评审，也不要在 issue 里粘贴大段付费内容。问题描述清楚、范围收窄，处理会更快。
