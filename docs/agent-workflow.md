# Agent 工作流

本文件给要把一个模板交给编码 Agent 的人使用。核心原则：**一次只做一个模板、一条分支、一个 PR**。不要让 Agent 在一次任务里批量生成多个模板。

## 开始前

Agent 必须阅读：

- `AGENTS.md`
- `docs/template-spec.md`
- `docs/licensing.md`
- `docs/workflow.md`
- 对应的 issue / brief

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

Final report:
- Files added or changed
- Commands run and their results
- Preview image path
- Source and license notes (especially inspired-by or adapted)
- Known limitations or follow-up work
```

## 阶段一：冻结需求

- 确认 `slug`、分类、目标受众和核心体验。
- 把参考网站当成灵感：记录 URL，但不要复制它的文案、布局、交互细节或素材。
- 列出 3～5 个主要 section、关键状态（默认、hover、focus、active、loading、error 等）和移动端行为。
- 如果需求要求“复刻某个付费模板”，停止并改写成原创 brief。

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

## 批量构建

不要告诉 Agent “生成 10 个模板”。如果确实要批量推进：

1. 每个模板单独开 issue。
2. 每个模板单独建分支。
3. 每个模板单独提 PR。
4. 每个 PR 都要独立通过校验和审查。
