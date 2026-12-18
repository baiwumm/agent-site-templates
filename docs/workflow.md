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
├─ prompt.md        # 可复用的 brief / prompt
├─ preview.webp     # 预览图（也支持 png / jpg / jpeg / avif）
└─ 站点源码...
```

## 3. 构建

可以把 [agent-workflow.md](agent-workflow.md) 里的任务提示词交给 Agent，也可以自己完成。Agent 开始前必须阅读 `AGENTS.md`。

实现约定：

- 默认静态 HTML/CSS/JS；只有交互确实需要时才引入构建工具或框架。
- 用语义化 HTML、明确的标题层级、图片 `alt`、表单 `label`、清晰可见的键盘焦点。
- 至少检查 1440、768、390 三个宽度，不能出现横向滚动。
- 动画要尊重 `prefers-reduced-motion`。
- 不加入统计脚本、追踪代码、密钥、个人数据或失效的外链。
- 不复制任何参考站点的文案、布局、logo 或图片。
- **子路径部署很关键**：演示地址是 `https://templates.baiwumm.com/<slug>/`。构建产物不得使用根绝对路径引用本地资源（例如 `/assets/app.js`）；请使用相对路径。Vite 可设置 `base: './'`；其他框架也要按子路径配置。
- 预览图必须来自本模板自己的构建结果，不能截取参考站。
- `prompt.md` 写真实使用的需求/提示词，能让另一个 Agent 复现这个模板；不要写空泛的占位话。
- 模板内的 `README.md` 说明结构、交互、本地运行方式、素材来源和已知限制。
- 在根 `README.md` 与 `README.zh-CN.md` 的模板列表中加入一行，写清分类、技术栈和演示链接。

生成预览图的推荐流程：

```bash
npm run build
npm run preview
# 打开 http://127.0.0.1:4173/<slug>/
```

截取 1440×900 的首屏，优先保存为 WebP；建议 1 MB 以内，硬性上限 2 MB。

## 4. 自检与质量门槛

每个模板合并前都应满足：

- [ ] `meta.json` 通过 `npm run validate`，没有错误
- [ ] `README.md`、`prompt.md`、预览图和入口文件齐全
- [ ] 静态模板：没有 `package.json`，入口文件存在
- [ ] 项目模板：有 `package.json`、`package-lock.json`、`build` 脚本，构建输出和 `entry` 正确
- [ ] `npm run build` 成功，能通过本地预览查看演示
- [ ] 1440 / 768 / 390 宽度布局正常，无横向滚动
- [ ] 浏览器控制台无报错，资源无 404
- [ ] 点击、键盘操作、焦点样式可用；表单有 label
- [ ] 动画支持 `prefers-reduced-motion`
- [ ] 没有根绝对路径资源引用，子路径下可正常工作
- [ ] 没有复制来源不明或受限的代码、文案、图片、字体、图标
- [ ] 没有 `node_modules/`、`dist/`、`_site/`、`.env`、密钥或本机绝对路径
- [ ] 预览图来自自己的构建，尺寸和大小符合规范
- [ ] 根 README（`README.md` 与 `README.zh-CN.md`）的模板列表已更新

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
- 模板信息：slug、分类、合并后的演示 URL、`source` 类型与许可证
- 共享改动的原因与影响面（如果改了 `scripts/`、`site/`、`schema/`、`.github/`）
- 实际运行过的命令与输出，不要写“应该能过”
- 截图或演示地址；视觉改动必须提供
- AI 参与说明：使用的工具，以及你本人审查了哪些部分
- 已知限制或后续想法

CI 会在 PR 上运行 `npm run validate` 和 `npm run build`。未通过检查的 PR 不合并。

## 6. CI 与发布

- `.github/workflows/ci.yml`：在 push 和 pull request 上校验并构建。
- `.github/workflows/pages.yml`：在 `main` 和手动触发时构建，并把 `_site/` 发布到 GitHub Pages。
- `.github/CODEOWNERS`：自动向维护者请求评审。
- `.github/dependabot.yml`：每周分组更新工作流里的 actions 版本；模板依赖由模板 PR 自行升级。
- 构建脚本会逐个安装并构建项目型模板（`npm ci && npm run build`），然后生成：
  - `_site/index.html`：Gallery
  - `_site/<slug>/`：模板演示（旧的 `_site/templates/<slug>/` 仅保留跳转页）
  - `_site/previews/<slug>.<ext>`：预览图
  - `_site/templates.json`：机器可读的模板目录
  - `_site/sitemap.xml`、`_site/robots.txt`、`_site/404.html`：站点级 SEO 与错误页
  - `_site/og.png`：社交分享卡片，来自 `site/public/`

首次发布前，仓库管理员需要在 **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**。启用后，`main` 每次更新都会自动发布。

## 7. 修改、下线与删除

- 修改已有模板同样通过 PR；更新预览图和 `meta.json`，并确认演示 URL 不变。
- 删除模板是破坏性变更：在 PR 中说明原因，删除 `templates/<slug>/`，相关演示会在下一次部署后消失。
- 收到侵权或来源投诉时，先移除或替换有争议的素材，再讨论是否保留模板。
- 删除模板或改动 slug 时，同步更新根 README 的模板列表和相关文档。
- 行为问题按 [CODE_OF_CONDUCT.md](../CODE_OF_CONDUCT.md) 处理；安全问题按 [SECURITY.md](../SECURITY.md)
  走私密报告渠道，不要在 issue 中披露细节。

## 8. 常见问题

**本地能打开，合并后资源 404？**

检查构建产物是否引用了 `/assets/...` 这类根绝对路径。应配置为相对路径；Vite 模板使用 `base: './'`。

**`npm run build` 卡在 `npm ci`？**

确认模板包含和 `package.json` 同步的 `package-lock.json`；可以先在模板目录执行 `npm install --package-lock-only` 再重试。

**预览图应该截哪里？**

用本地构建出的演示首屏，1440×900；不要用参考网站或设计稿截图。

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
