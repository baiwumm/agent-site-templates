# 条目生产流程（Vibe Kit Workflow）

Vibe Kit 收录四类条目：**`templates`（网站模板）、`components`（UI 组件）、`motion`（动效特效）、`styles`（设计风格）**。所有条目统一放在 `collections/<type>/<slug>/`，共用同一条流水线：**选题 → 构建 → 自检 → PR → CI → 合并发布**。

## 总览

```mermaid
flowchart LR
  A["1. 提 Idea Issue"] --> B["2. 建分支 type/slug"]
  B --> C["3. 构建条目"]
  C --> D["4. 本地自检"]
  D --> E["5. 提 PR"]
  E --> F["6. CI 验证"]
  F --> G["7. 合并 main"]
  G --> H["8. EdgeOne 发布"]
```

## 0. 底线

- 只做原创或来源可合法再分发的内容。商业站的付费 prompt、源码、DESIGN.md、Build Kit、截图和品牌素材一律不进本仓库。
- 一个条目 = `collections/<type>/<slug>/` 一个目录 = 一条 `<type>/<slug>` 分支 = 一个 PR。
- `meta.json` 是元数据唯一来源；不要手写 Gallery 卡片，不要直接改 `_site/`。
- 演示部署在 `https://vibe.baiwumm.com/<type>/<slug>/`，构建产物必须能在两层子路径下工作（相对路径）。
- AI 参与要在 PR 与提交 trailer 中说明；不得创建 release、tag，或改动 `LICENSE`、`CODE_OF_CONDUCT.md` 及 `SECURITY.md` 政策正文（`SECURITY.md` 链接/联系方式仅维护者可更新）。

## 1. 选题与分类

1. 用 **Item idea** 表单（`template-idea.yml`）提想法，确定：
   - `type`：`templates` / `components` / `motion` / `styles`（决定目录与 URL 第一段）。
   - `slug`：小写 kebab-case，全站唯一，确定后不要随意改。
   - `category`：该类型下的子分类（见 `docs/template-spec.md`；`styles` 可不填）。
   - `style`：主风格标签（如 `swiss`、`minimal`、`warm-paper`；`styles` 默认等于 slug；新风格在 `site/locales/zh.mjs` 的 `styleLabels` 补中文展示名）。
   - 目标用户、范围、关键交互、移动端行为、素材来源与许可证。
2. 选型建议：
   - 完整一页/多区块网站 → `templates`（保留原 8 个业务场景分类）。
   - 可独立拆走的小组件/卡片/控件工作台 → `components`（如 FAQ 手风琴、前后对比滑块、个人名片卡、色彩实验台）。
   - 强调运动、着色器、转场、文字动态而非完整页面的 → `motion`。
   - 一套视觉语言规范 + 色板/字体/组件样板 → `styles`。
3. **提示词 / 想法没有写明分类时（分类判定规则）**：
   - 先按交付物形态判 `type`：完整一页或多区块网站 → `templates`；可独立拆走的单一交互单元 → `components`；以运动、着色器、转场、文字动态本身为主体 → `motion`；一套视觉规范 + 色板/令牌/组件样板 → `styles`。
   - 边界情况：单张卡片但可独立复用 → `components/cards`；整页式名片/简历站 → `templates/portfolio`；互动小游戏 → `templates/interactive`（条目多了再按第 6 节晋升为独立 `games` 类型）。
   - 仍不明确时，停在 Idea Issue / 冻结需求阶段向提出者确认，**不要自行猜，也不要把 `npm run add` 的默认值（`type` 默认 `templates`、`category` 默认词表第一项、`style` 默认 `minimal`）当作分类结论**。
   - `category` 只在对应 `type` 的词表里选最贴近的一项；都不贴合时选最近项并在 PR 说明，或另开共享 PR 扩充词表（每类上限 12 个）。
   - `style` 是自由风格标签，可自行命名，无需审批；`styles` 条目的 `style` 省略时默认取 `slug`。
4. 参考 VibeFather 等商业站时只记 URL 作高层灵感，**绝不复制**其 prompt、DESIGN.md 或源码；`source.type` 如实声明 `inspired-by`（带 URL）或原创 `original`。

## 2. 分支和目录

```bash
git switch -c components/liquid-glass-dock
mkdir -p collections/components/liquid-glass-dock
```

最小文件集：

```text
collections/<type>/<slug>/
├─ meta.json        # type 等于目录 type，$schema 为 ../../../schema/template.schema.json
├─ README.md        # 说明与素材来源
├─ prompt.md        # 可复现最终验收版本的 brief
├─ preview.webp     # 1440×900 预览图
└─ 源码...

# styles 额外必须有：
# ├─ DESIGN.md      # 原创设计规范（>= 200 字符）
# └─ tokens.json    # 设计令牌 JSON 对象
```

## 3. 构建与流水线

推荐入口（两阶段友好，幂等可重入）：

```bash
# 第一次（空目录/尚未写源码）：自动从干净的 main 创建 <type>/<slug> 分支，写好骨架后干净退出（exit 0）
npm run add -- <type>/<slug>
# 也可显式只写骨架：npm run add -- <type>/<slug> --scaffold-only

# 在 collections/<type>/<slug>/ 内实现源码并填完 README/prompt（styles 再填 DESIGN.md/tokens.json）后重跑：
npm run add -- <type>/<slug>            # sync → 局部 build → screenshot → validate → test → render check → 人工确认 → 提交、推送、建 PR
npm run add -- <type>/<slug> --no-pr    # 跑完上述自动检查后立即结束：不做交互确认、不提交、不开 PR
```

它会：先校验当前分支只能是 `main` 或目标 `<type>/<slug>` 且**工作区没有无关未提交改动**（避免把私人修改卷进 PR），在 `main` 上先切好目标分支 → 补全 `meta.json`（或预填 `--title`、`--description`、`--category`、`--style`、`--models`；为 `styles` 生成 DTCG 骨架）→ 实现源码与文档齐全后运行 `npm run sync` → `npm run build -- --slug` → `npm run screenshot -- --slug`（截图同时更新 `_site` 封面，无需二次构建）→ `npm run validate` + `npm test` + 三档宽度渲染检查 → 确认浏览器三档宽度/键盘审查、`prompt.md` 定稿与真实的 Prompt 来源 → 按 `feat(<type>): add <slug>` 提交并开 PR。

非交互/Agent 调用：管道 stdin 一旦耗尽会立即报错退出（绝不无限循环追问）；请通过命令行参数传值或显式管道提供每一行答案（空行表示采用默认值）。缺 AI 模型名或 skill 文件时会直接报错拒绝提交，不会静默漏掉 AI trailer。

手工分步命令（`--slug` 可传 `<type>/<slug>` 或全局唯一的裸 `<slug>`，也可重复传多个；**顺序必须先 `sync` 再 build/screenshot，最后 `validate`**）：

```bash
npm install                                          # 首次，安装截图工具 playwright-core
npm run sync                                         # 先同步 README showcase 与 dependabot.yml
npm run build -- --slug <type>/<slug>
npm run screenshot -- --slug <type>/<slug>           # 同时更新条目预览和 _site/previews，无需重跑 build
npm run validate
npm run screenshot -- --slug <type>/<slug> --check --verify-preview
```

实现约定：

- 默认优先静态 HTML/CSS/JS（免 `npm ci` 构建快）；确需 React/Vite 等再引入工程构建。
- `meta.json` 的 `type` 必须与所在 `collections/<type>/` 一致，`style` 用于跨类型风格聚合，`category` 按类型词表选。
- 子路径部署：Vite 设 `base: './'`，禁止 `/assets/...` 根绝对路径，也不要加载任何外部域名资源（渲染检查会拦截非本机请求）。
- 语义化 HTML、键盘焦点可见、三档宽度（1440/768/390）无横向溢出、尊重 `prefers-reduced-motion`。
- 不引入外链字体、统计脚本、追踪、密钥或 `.env`。
- 验收完成后按最终成品重写 `prompt.md`，风格类同步核对 `DESIGN.md` 与 `tokens.json` 一致。

## 4. 自检与质量门槛

```bash
npm run validate   # meta.json、type/category/style、DTCG tokens 与 DESIGN 色值一致、预览尺寸与可读性、密钥扫描、无占位 TODO、README/dependabot 同步
npm test           # 脚本测试、schema 一致性、Markdown 死链与仓库卫生检查
npm run build      # 全量构建全部条目与全部双语页面（严格校验同步状态）
npm run screenshot -- --all --check --verify-preview   # 只读检查所有演示三档宽度、无外部请求且已提交预览不过期
npm run check:gallery  # 浏览器检查画廊页面、移动导航、复制/筛选/下拉交互和 iframe 沙箱隔离（不写文件）
npm run preview    # http://127.0.0.1:4173/<type>/<slug>/ 与 http://127.0.0.1:4173/<type>/
```

`npm run build` 和 `npm run screenshot` 都支持重复传多个 `--slug` 做局部快速内循环：`build --slug` 只重建指定演示并保留 `_site` 中其他已构建演示，但页面和 `catalog.json` 仍按全量条目生成。提交前必须跑通一次完整 `npm run sync` 与完整 `npm run build`。

## 5. 提交 PR

- 分支：`<type>/<slug>`；commit scope 用 `templates` / `components` / `motion` / `styles`，例如 `feat(motion): add liquid-ripple-hover`。
- AI 参与提交必须按 `ai-commit-trailer` 写 `Co-authored-by` 与 `Assisted-by`，先过 `normalize.mjs check --require-assisted-by`（exit 0）。
- `npm run sync` 后提交 `README.md`（中文默认）、`README.en.md`（英文）和（如项目型目录有变化）`.github/dependabot.yml`。
- CI 先跑 `npm test`、非 bot PR 提交 trailer `normalize.mjs check --range ... --require-assisted-by`、`npm run validate`（严格同步检查），然后用 `scripts/changed-templates.mjs`（按 `merge-base` 三点语义）识别 `collections/<type>/<slug>/` 改动：有受影响条目时**一次命令传入所有 `--slug` 局部构建**并执行 `screenshot --check --verify-preview`（只读校验已提交预览新鲜度，CI 绝不重写仓库预览图）；纯文档或仅删除条目的 PR 执行 `build --pages-only`；所有 PR 最后都跑 `npm run check:gallery` 检查画廊页面与浏览器交互。`main` 推送会全量构建并检查全部演示与预览新鲜度，通过后 `deploy-edgeone` 任务才把 `_site/` 直接上传发布到 EdgeOne Makers（不在平台上构建，不消耗构建额度）。

## 6. 站点产物与扩展新分类

构建生成的 `_site` 包含：
- 首页 `/`（中文默认）与 `/en/`（英文）：四形态入口卡、全库混合筛选（形态 Tab + 风格下拉 + 搜索）、风格色卡探索、一键复制 Prompt（按需 fetch `/prompts/<type>/<slug>.md`）。
- 分类列表页 `/<type>/` 与 `/en/<type>/`：各类型专属子分类与风格筛选；组件和动效卡片悬停延迟 420ms 懒加载非交互 iframe 预览（`pointer-events: none`，移出即销毁），或点击左下角「实时试玩」开关锁定可交互 iframe（`pointer-events: auto`，`aria-pressed` 状态，支持键盘/触屏与 reduced-motion 环境，`Esc` 或再次点击退出，单实例锁定，滚出视口/切后台/被筛选隐藏时卸载并复位；始终 `sandbox="allow-scripts"` 且不带 `allow-same-origin`）。
- 所有条目卡片的 `Prompt` 按钮打开右侧 `<dialog>` 预览抽屉（`/prompts/<type>/<slug>.md` 按需拉取并复用 `promptCache`；`site/prompt-markdown.js` 纯数据解析 + `textContent` DOM 渲染防 XSS；结构化阅读/原文切换、复制全文复用 `[data-copy-url]` 保焦点逻辑、下载 `.md` 与 GitHub 外链；原生 modal 焦点圈定与关闭归还焦点）。本地预览服务器与线上一致：构建生成的 `_site/edgeone.json` 让 EdgeOne Makers 对每个响应返回 `Access-Control-Allow-Origin: *` 并把无尾斜杠路径 301 到带斜杠形式，保证无 `allow-same-origin` 的沙箱 iframe 能通过 CORS 加载模块脚本和样式表，演示的相对资源路径也能正确解析。
- `/styles/` 专属「跨形态风格索引」：每张风格卡提供复制 `DESIGN.md`、下载 `tokens.json` 和按 `data-target-gallery` 筛选同风格作品；支持 `?style=<slug>` 直达。
- `catalog.json`（全量含 `type`）与兼容文件 `templates.json`，`sitemap.xml` 收录全部列表页和演示页。
- 按项目决策**不生成旧 URL 跳转页**；404 页引导用户到四个新分类入口。

**以后新增第五种一级分类（例如 `games` 或 `blocks`）怎么做（共享改动，单独 PR）：**
1. 先确认体量：至少准备 2～3 个首发条目再晋升，避免上线空分类。若只是给现有类型加子分类（例如给 `templates` 加 `games`），只需改该类型的 `category` 词表（`CATEGORIES_BY_TYPE` + `CATEGORY_LABELS`）、schema 对应 `allOf` 的 enum、语言文件 `categories`、`template-idea.yml` 的 `category` 描述、`docs/template-spec.md` 分类表和测试，不必新增 `ITEM_TYPES`。
2. `scripts/lib/constants.mjs` 的 `ITEM_TYPES` 加 `'games'`；`scripts/lib/repo.mjs` 的 `CATEGORIES_BY_TYPE` 添加其子分类词表、`CATEGORY_LABELS` 加展示名；若像 `styles` 一样有专属必填文件，在 `validateMeta` / `validateItem` 同步处理。
3. `schema/template.schema.json`：`properties.type.enum`、`allOf` 条件块、`description`。
4. `scripts/lib/readme-index.mjs` 的每类型计数文案表（`个模板 / 个组件 / 个动效 / 套风格`）加新类型，否则 README showcase 会渲染成 `undefined`。
5. `site/locales/en.mjs` 与 `zh.mjs`：补 `typeLabels`、`messages.types.<type>`、`categories`、`nav.<type>`，以及写死“四类 / four types”的文案。
6. `site/page.html` 顶部桌面导航加对应链接占位，并在 `scripts/build-site.mjs` 的 shell tokens 补 `NAV_<TYPE>_URL` / `ACTIVE_<TYPE>`（移动端 `mobile-type-nav` 由 `ITEM_TYPES` 自动生成，无需手改 `page.html`）；同时检查 `build-site.mjs` 里 `kind === 'templates' || 'components' || 'motion'` 的条件，决定新类型是否启用子分类筛选、风格下拉与悬停 iframe 预览（`styles` 走 `style-index` 分支）。`site/404.html` 里写死的分类入口（含 `.mobile-type-nav` 和 `.error-page__actions`）也要补上。
7. 更新 `.github/ISSUE_TEMPLATE/template-idea.yml` 的 `id: type` 下拉与 `category` 字段说明；更新 `docs/template-spec.md` 分类表、`collections/README.md`、中英 README、`AGENTS.md`。
8. 更新测试锁定：`test/schema-consistency.test.mjs` 里硬编码的 `['templates', 'components', 'motion']` 列表、`test/readme-index.test.mjs` 的 showcase 断言，以及 `CATEGORIES` 顺序与 locale 覆盖断言。
9. 跑 `npm test`、`npm run sync`（自动重写 README showcase 计数与 `.github/dependabot.yml`）、`npm run validate`。

## 7. 修改、下线与域名切换

- 修改已有条目通过 PR；移动条目到另一个 `type` 会改变线上 URL（`/<type>/<slug>/`），属于破坏性变更，需在 PR 说明；本项目当前不做旧链接跳转页，移动目录后需运行 `npm run sync` 并确认全仓文档链接已更新。
- 删除条目后删除 `collections/<type>/<slug>/` 并运行 `npm run sync`（README 计数和 Dependabot 会自动移除对应项，`validate` 强制一致）。
- 域名 `vibe.baiwumm.com` 由 EdgeOne Makers 项目 `vibe-kit`（直接上传类型，`main` 推送经 CI 构建后由 `deploy-edgeone` 任务上传）提供服务。更换域名的外部步骤：EdgeOne 控制台 → 项目 `vibe-kit` → 域名管理 → 添加自定义域名并按弹窗验证归属权 → 在 DNS 把对应记录 CNAME 到控制台给出的目标（当前 `vibe` 指向 `vibe.baiwumm.com.pages.dnsoe6.com`）→ 等免费证书自动签发（需在 CNAME 生效后一小时内完成解析，期间 HTTPS 暂不可用）。直接上传项目不能切换为 Git 集成；GitHub Pages 不再提供服务（按决策不做旧域名 301）。

## 8. 常见问题

- **合并后资源 404？** 演示现在在 `/<type>/<slug>/` 下，检查是否有 `/assets/...` 根绝对路径，Vite 改 `base: './'`。
- **`validate` 报 dependabot 或 README 过期？** 跑 `npm run sync`，不要手改生成块。
- **提示词没写分类？** 按第 1 节的分类判定规则补齐；仍不明确先问提出者，不要用 `npm run add` 的默认值代替决定。
- **跨类型 slug 重名？** `slug` 要求全站唯一，换一个或加前缀。
- **预览图截不到？** 先 `npm run build -- --slug <type>/<slug>` 再 `npm run screenshot -- --slug <type>/<slug>`。
