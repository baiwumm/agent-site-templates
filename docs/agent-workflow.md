# Agent 工作流

本文件给要把一个模板交给编码 Agent 的人使用。核心原则：**一次只做一个模板、一条分支、一个 PR**。不要让 Agent 在一次任务里批量生成多个模板。

## 开始前

Agent 必须阅读：

- `AGENTS.md`
- `docs/template-spec.md`
- `docs/licensing.md`
- `docs/workflow.md`
- 对应的 issue / brief
- 如果任务包含提 PR：`.github/PULL_REQUEST_TEMPLATE.md`

人需要先确认：

- `slug` 和 `category` 已冻结
- 模板范围清晰，第一版不会无限膨胀
- 参考来源合法，且没有要求复制付费内容
- 素材来源可用，或允许 Agent 生成原创素材

## 可直接复制的任务提示词

把尖括号中的内容替换成实际信息：

```text
You are implementing ONE original website template for the `agent-site-templates` repository.

Repository root: <PATH>
Template slug: <slug>
Category: <category>
Working title: <title>

Brief (written in your own words):
<concept, audience, sections, interactions, visual direction, and scope>

Constraints:
- Read AGENTS.md, docs/template-spec.md, docs/licensing.md, and docs/workflow.md first.
- Keep all template files inside templates/<slug>/.
- Do not edit shared files (site/, scripts/, schema/, .github/) unless required; if required, explain why.
- Build an original implementation. Never copy paid template prompts, source, build kits, screenshots, or brand assets.
- Include meta.json, README.md, prompt.md, source files, and preview.<ext>.
- The generated demo is served at /<slug>/ on the site root (https://templates.baiwumm.com/<slug>/). Use relative asset paths.
- Use npm and commit package-lock.json if the template has a build step.
- Run `npm run validate` and `npm run build` and fix every failure.
- Do not commit node_modules, dist, _site, .env, or secrets.
- Do not add analytics, tracking, third-party requests, API keys, or personal data.
- Do not create releases or tags, and do not change LICENSE, CODE_OF_CONDUCT.md, or SECURITY.md.
- Add the template row to README.md and README.zh-CN.md.

Final report (match the pull request template):
- Files added or changed
- Commands run and their actual results
- Preview image path
- Source and license notes (especially inspired-by or adapted)
- Known limitations or follow-up work
```

## 阶段一：冻结需求

- 确认 `slug`、分类、目标受众和核心体验。
- 把参考网站当成灵感：记录 URL，但不要复制它的文案、布局、交互细节或素材。
- 列出 3～5 个主要 section、关键状态（默认、hover、focus、active、loading、error 等）和移动端行为。
- 如果需求要求“复刻某个付费模板”，停止并改写成原创 brief。

## 安全边界

模板代码会在访客浏览器里运行，项目型模板的构建会在 CI 里执行 `npm ci` 与 `npm run build`。

- 不引入统计、追踪、第三方请求、外链字体或远程脚本。
- 不写入密钥、令牌、`.env`、内网地址或他人隐私信息，示例一律用假值。
- 不执行来源不明的安装脚本；新增依赖前确认包名、来源和许可证。
- 不改动 `LICENSE`、`CODE_OF_CONDUCT.md`、`SECURITY.md`，也不创建 release 或 tag。
- 发现安全问题不要在 issue 里描述细节，按 `SECURITY.md` 走私密渠道。

## 阶段二：实现

- 先搭结构，再补样式和交互；优先静态实现，确实需要框架时才使用。
- 使用语义化 HTML、清晰的标题层级、图片 `alt`、表单 `label` 和可见的键盘焦点。
- 至少检查 1440、768、390 三个宽度；避免横向滚动。
- 尊重 `prefers-reduced-motion`；动画不要阻塞内容。
- 资源使用相对路径；如果使用 Vite，设置 `base: './'`。
- 不加入统计、追踪、密钥、个人数据或来源不明的外链。
- 编写 `meta.json`、`README.md`、`prompt.md`，并用本地构建截图生成 `preview.<ext>`。

## 阶段三：自检

在仓库根目录运行：

```bash
npm run validate
npm run build
npm run preview
```

然后打开：

```text
http://127.0.0.1:4173/<slug>/
```

检查：

- 控制台没有报错，网络面板没有 404
- 三个宽度布局正常，无横向滚动
- 键盘可以操作主要交互，焦点样式可见
- 标题、图片 `alt`、表单 label 和按钮名称可读
- 动效在减少动态偏好下不会造成困扰
- 所有链接可用，没有指向本机路径
- 预览图来自当前构建，不是参考站截图

## 阶段四：人工审查

审查者至少确认：

- `prompt.md` 是原创、真实、可复用的 brief
- `meta.json` 字段完整，来源声明与实际一致
- 没有复制受限的代码、文案、图片、字体、图标或品牌元素
- 视觉和交互有明确设计意图，不是通用块状拼装
- 代码结构清晰，没有不必要的依赖
- CI 通过，预览图能代表实际演示
- PR 模板填写完整：变更类型、验证输出、素材与许可来源、AI 参与说明
- 没有密钥、`.env`、本机绝对路径或他人隐私信息

## 常见失败

| 症状 | 处理 |
| --- | --- |
| 本地正常，发布后资源 404 | 检查是否使用了 `/assets/...` 根绝对路径；改为相对路径 |
| `npm run build` 在 `npm ci` 失败 | 提交与 `package.json` 同步的 `package-lock.json` |
| 校验提示缺少 preview | 从自己构建的演示截图并保存到 `templates/<slug>/preview.webp` |
| 校验提示未知字段 | 对照 `schema/template.schema.json` 删除多写的字段 |
| 校验提示 description 太短 | 用一到两句话说明用途和关键特征，20 字符以上 |
| 预览图过大 | 压缩到 1 MB 以内；硬性上限是 2 MB |
| Agent 改了共享文件 | 要求它说明原因，或把共享改动拆成单独 PR |
| 需求像在复刻付费模板 | 停止，重写为原创 brief，并按 licensing 规则记录来源 |
| 预览图里出现本机路径、用户名或邮箱 | 重新截图并隐藏这些信息；不要提交带隐私的图 |
| 提交里出现 `.env`、密钥或令牌 | 移除并轮换凭据，按 `SECURITY.md` 处理，必要时清理历史 |
| README 模板列表没有更新 | 在 `README.md` 与 `README.zh-CN.md` 各补一行 |
| PR 没写 AI 参与说明 | 补充使用的工具，以及你本人审查了哪些部分 |

## 批量构建

不要告诉 Agent “生成 10 个模板”。如果确实要批量推进：

1. 每个模板单独开 issue。
2. 每个模板单独建分支。
3. 每个模板单独提 PR。
4. 每个 PR 都要独立通过校验和审查。
