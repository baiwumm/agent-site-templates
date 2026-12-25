# Agent 工作流

本文件给要把一个条目（模板 / 组件 / 动效 / 风格）交给编码 Agent 的人使用。核心原则：**一次只做一个条目、一条分支、一个 PR**。不要让 Agent 在一次任务里批量生成多个条目。

## 开始前

Agent 必须阅读：

- `AGENTS.md`
- `docs/template-spec.md`
- `docs/licensing.md`
- `docs/workflow.md`
- 对应的 issue / brief
- 如果任务包含提 PR：`.github/PULL_REQUEST_TEMPLATE.md`

人需要先确认：

- `type`、`slug`、`category`（`styles` 可省）和 `style` 已确定，`slug` 全站唯一
- 如果 brief / 提示词没有写明分类：先按 `docs/workflow.md` 第 1 节的分类判定规则确定 `type`、`category`、`style`；仍不明确时向提出者确认，不要把 `npm run add` 的默认值当成分类结论
- 条目范围清晰，第一版不会无限膨胀
- 参考来源合法，没有要求复制付费 prompt、DESIGN.md 或源码
- 素材来源可用，或允许 Agent 生成原创素材

## 可直接复制的任务提示词

把尖括号中的内容替换成实际信息：

```text
You are implementing ONE original item for the `vibe-kit` repository.

Repository root: <PATH>
Item type: <templates | components | motion | styles>
Item slug: <slug>
Category: <category for that type; omit for styles>
Primary style: <style-slug>
Working title: <title>

Brief (written in your own words):
<concept, audience, structure, interactions, visual direction, and scope>

Constraints:
- Read AGENTS.md, docs/template-spec.md, docs/licensing.md, and docs/workflow.md first.
- Keep all item files inside collections/<type>/<slug>/ and nowhere else for item code.
- Do not edit shared files (site/, scripts/, schema/, .github/) unless required; if required, explain why.
- Build an original implementation. Never copy paid template prompts, source, DESIGN.md specs, build kits, screenshots, or brand assets.
- Include meta.json (with type, slug, category [if not styles], style, and "$schema": "../../../schema/template.schema.json"), README.md, prompt.md, source files, and preview.<ext>. For `styles` also write an original substantive DESIGN.md and a JSON-object tokens.json.
- The demo is served at /<type>/<slug>/ (https://vibe.baiwumm.com/<type>/<slug>/). Use relative asset paths only (Vite base: './').
- Use npm and commit package-lock.json if the item has a build step; otherwise prefer static HTML/CSS/JS.
- Generate preview.<ext> with `npm run screenshot -- --slug <type>/<slug>` after building; it must be 1440×900 and under 1 MB. Do not crop or hand-capture it.
- After the item passes acceptance, regenerate prompt.md from the final accepted implementation and acceptance criteria (especially after UI or interaction tweaks). Follow docs/licensing.md section 4 for prompt sources.
- Run `npm run sync` FIRST so README showcase counts and .github/dependabot.yml reflect the current collections/<type>/<slug>/ directories.
- Run `npm run build -- --slug <type>/<slug>` and then `npm run screenshot -- --slug <type>/<slug>` (the screenshot script also updates _site/previews).
- Run `npm run validate`, `npm test`, `npm run screenshot -- --slug <type>/<slug> --check --verify-preview`, and `npm run check:gallery` and fix every failure. Run a full `npm run build` before finishing.
- The validator rejects secrets, local absolute paths, `.env` files, unfilled scaffold TODO placeholders, missing styles specs, invalid tokens.json structures or token colors missing from DESIGN.md, and non-MIT items without a substantive LICENSE file. Render checks reject external network requests (no external fonts/scripts/images).
- Do not commit node_modules, dist, _site, .env, or secrets.
- Do not add analytics, tracking, external fonts, third-party requests, API keys, or personal data.
- Do not create releases or tags, and do not change LICENSE, CODE_OF_CONDUCT.md, or SECURITY.md (except maintainer-only repository URL/contact updates after a rename).

Final report (match the pull request template):
- Files added or changed
- Commands run and their actual results
- Preview image path
- Prompt source and whether prompt.md was regenerated after acceptance
- Source and license notes (especially inspired-by or adapted)
- Known limitations or follow-up work
```

## 阶段一：冻结需求

- 确认 `type`、`slug`、`category`、`style`、目标受众和核心体验；提示词未指定分类时先按 `docs/workflow.md` 第 1 节判定，仍不明确就问提出者。
- 把参考网站当成灵感：记录 URL，但不要复制它的文案、DESIGN.md、布局或素材。
- 控制第一版范围：模板写 3～5 个核心 section；组件聚焦 1 个核心交互与状态；动效聚焦 1 个 60fps 视觉机制；风格写清色板/字体/间距/圆角/动效体系。

## 安全边界

条目代码会在访客浏览器里运行，项目型条目的构建会在 CI 里执行 `npm ci` 与 `npm run build`。

- 不引入统计、追踪、第三方请求、外链字体或远程脚本。
- 不写入密钥、令牌、`.env`、内网地址或他人隐私信息，示例一律用假值。
- 不执行来源不明的安装脚本；新增依赖前确认包名、来源和许可证。
- 不改动 `LICENSE`、`CODE_OF_CONDUCT.md` 或 `SECURITY.md` 政策正文（`SECURITY.md` 的仓库链接与联系方式仅由维护者更新），也不创建 release 或 tag。
- 发现安全问题不要在 issue 里描述细节，按 `SECURITY.md` 走私密渠道。

## 阶段二：实现

- 先搭结构，再补样式和交互；优先静态实现，确实需要框架时才使用。
- 使用语义化 HTML、清晰的标题层级、图片 `alt`、表单 `label` 和可见的键盘焦点。
- 至少检查 1440、768、390 三个宽度；避免横向滚动；尊重 `prefers-reduced-motion`。
- 资源使用相对路径（Vite 设置 `base: './'`）。
- `meta.json` 写全 `type`、`slug`、`style`、`category`（非 styles），如实填写初版 `models`（无法确认则省略）。先构建，再用 `npm run screenshot -- --slug <type>/<slug>` 生成预览图。UI 或交互微调后，验收完成时按最终成品重新生成 `prompt.md` 与预览图。

## 阶段三：自检

```bash
npm install                                   # 首次，安装截图工具
npm run setup:hooks                           # 首次，或移动过仓库目录后，安装 pre-commit 与 commit-msg 钩子
npm run sync                                  # 先同步 README showcase 与 dependabot（新条目缺预览时可加 -- --slug <type>/<slug>）
npm run build -- --slug <type>/<slug>
npm run screenshot -- --slug <type>/<slug>
npm run validate
npm test
npm run screenshot -- --slug <type>/<slug> --check --verify-preview
npm run check:gallery
npm run build                                 # 提交前再跑一次完整全量构建
npm run preview
```

（若新条目刚写完骨架还没有预览图，`npm run validate` 会提示缺预览；因此顺序必须是**先 build + screenshot 生成预览，再 validate**。）

打开 `http://127.0.0.1:4173/<type>/<slug>/` 与对应分类列表页 `http://127.0.0.1:4173/<type>/` 检查：

- 控制台无报错、网络面板无 404、三档宽度无横向滚动
- 键盘可操作主要交互，焦点样式可见，动效尊重减少动态偏好
- 预览图来自当前构建；`prompt.md` 与 `DESIGN.md`（如有）描述的是最终版本
- 运行 `npm run sync` 后，提交前再跑一次完整 `npm run build` 与 `npm test`

## 常见失败

| 症状 | 处理 |
| --- | --- |
| 本地正常，发布后资源 404 | 演示在 `/<type>/<slug>/` 下，检查是否用了 `/assets/...` 根绝对路径；改为相对路径 |
| `type` 校验失败 | `meta.type` 必须等于所在目录 `collections/<type>/` 的 `<type>` |
| `category` 校验失败 | 子分类词表按 type 分开，查看 `docs/template-spec.md` 对应表格 |
| 提示词没写分类，或 `npm run add` 默认值不符合预期 | 按 `docs/workflow.md` 第 1 节分类判定规则确定；仍不明确先问提出者，不依赖 CLI 默认值（`type` 默认 `templates`、`category` 默认词表第一项、`style` 默认 `minimal`） |
| 缺少 `DESIGN.md` / `tokens.json` | `styles` 类型必须提供原创 DESIGN.md（≥200 字符）与 JSON 对象 tokens.json |
| README 或 dependabot 过期报错 | 运行 `npm run sync` 自动重写（新条目手工内循环顺序：sync → build → screenshot → validate） |
| 预览图缺失、过期或尺寸不符 | 先 `npm run build -- --slug <type>/<slug>`，再 `npm run screenshot -- --slug <type>/<slug>`，用 `--check --verify-preview` 复核；不要手裁 |
| 校验提示可疑密钥、本机路径或 `.env` | 删除并改用假值，密钥需轮换 |
| 非 MIT 条目缺 LICENSE | 在条目目录放完整许可证正文文件 |
| Agent 改了共享文件 | 说明原因，或拆成独立共享改动 PR |
| `prompt.md` 仍是初稿 | 验收后按最终成品和验收标准重新生成 |

## 批量构建原则

不要告诉 Agent “一次生成 10 个条目”。批量推进时每个条目单独 issue、单独分支、单独 PR、独立通过校验与审查。
