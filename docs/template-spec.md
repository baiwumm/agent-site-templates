# 条目规范（Vibe Kit Spec）

Vibe Kit 收录四类交付物：**网站模板（`templates`）、UI 组件（`components`）、动效特效（`motion`）、设计风格（`styles`）**。

每个条目位于 `collections/<type>/<slug>/`，由 `meta.json` 声明身份与构建方式，由校验脚本强制执行。统一放在顶层 `collections/` 目录下，保持仓库根目录干净，后续扩展新分类只需在 `collections/` 下新增类型目录。

## 目录布局

```text
collections/<type>/<slug>/
├─ meta.json          必填，元数据（type 必须等于 <type>）
├─ README.md          必填，条目说明
├─ prompt.md          必填，可复现最终验收版本的 brief
├─ preview.webp       必填，预览图（支持 .webp / .png / .jpg / .jpeg，由截图脚本生成）
├─ DESIGN.md          styles 类型必填（原创设计规范，>= 200 字符）
├─ tokens.json        styles 类型必填（JSON 对象格式的设计令牌）
├─ CREDITS.md         当 source.type 为 "adapted" 时必填
├─ index.html         静态条目入口（示例）
├─ styles.css         静态条目样式（示例）
├─ package.json       项目型条目才需要，且必须有 build 脚本
├─ package-lock.json  项目型条目必须提交
└─ dist/              构建输出，不提交到 git
```

- `<type>` 只能是 `templates`、`components`、`motion`、`styles` 之一。
- `<slug>` 必须是小写 kebab-case（`^[a-z0-9]+(?:-[a-z0-9]+)*$`），等于目录名与 `meta.slug`，并且在**全站跨 type 全局唯一**（避免 CLI 参数、分支名与预览图冲突）。目录名以 `.` 或 `_` 开头会被忽略。

## 线上 URL 与仓库目录的对应关系

| 内容 | 线上地址（中文默认 / 英文） | 生成位置 |
| --- | --- | --- |
| 首页 | `https://vibe.baiwumm.com/`、`https://vibe.baiwumm.com/en/` | `_site/index.html`、`_site/en/index.html` |
| 分类列表页 | `https://vibe.baiwumm.com/<type>/`、`.../en/<type>/` | `_site/<type>/index.html`、`_site/en/<type>/index.html` |
| 条目全屏演示 | `https://vibe.baiwumm.com/<type>/<slug>/` | `_site/<type>/<slug>/` |

一期 `/<type>/<slug>/` 直接是全屏演示，不做额外详情页包装；旧的根路径 `/<slug>` 不生成跳转页。`styles` 条目的 `DESIGN.md` 与 `tokens.json` 也会发布到 `/styles/<slug>/DESIGN.md` 和 `/styles/<slug>/tokens.json`，供风格列表页直接复制/下载，并在 `/styles/` 下方横向聚合具有相同 `style` 标签的模板、组件与动效。

## meta.json

静态模板示例：

```json
{
  "$schema": "../../../schema/template.schema.json",
  "type": "templates",
  "slug": "aurora-landing",
  "title": "Aurora Landing",
  "description": "A crisp launch page for a developer tool, with an interactive terminal and a pricing toggle.",
  "category": "landing-page",
  "style": "aurora",
  "tags": ["saas", "developer-tools", "dark"],
  "createdAt": "2026-12-18",
  "stack": ["html", "css", "javascript"],
  "models": ["ZCode:GLM-5.4"],
  "source": { "type": "original" },
  "license": "MIT",
  "entry": "index.html",
  "preview": "preview.webp"
}
```

`styles` 类型示例（省略 `category`，`style` 默认取 `slug`）：

```json
{
  "$schema": "../../../schema/template.schema.json",
  "type": "styles",
  "slug": "swiss",
  "title": "Swiss International Style — Grid & Grotesque System",
  "description": "A strict Swiss International Style specimen with a 12-column grid, signal red accent, and exportable DESIGN.md and tokens.",
  "style": "swiss",
  "tags": ["swiss", "grid", "design-system"],
  "createdAt": "2026-12-25",
  "stack": ["html", "css", "javascript", "design-tokens"],
  "source": { "type": "original" },
  "license": "MIT",
  "entry": "index.html",
  "preview": "preview.webp"
}
```

项目型条目额外声明 `"buildOutput": "dist"`（默认值，可不写）。

### 字段

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `$schema` | string | 否 | 推荐填 `"../../../schema/template.schema.json"`（注意 `collections/<type>/<slug>` 是三层深度） |
| `type` | string | 是 | `templates` / `components` / `motion` / `styles`，必须与所在目录 `collections/<type>/` 一致 |
| `slug` | string | 是 | 小写 kebab-case，等于目录名，全站全局唯一 |
| `title` | string | 是 | 2～80 字符 |
| `description` | string | 是 | 20～240 字符，说明用途和关键特征 |
| `i18n` | object | 否 | 本地化卡片文案，目前仅支持 `i18n.zh: { title, description }`；中文站卡片优先展示，根 `title`/`description` 作英文与默认兜底（见下方 `i18n` 说明） |
| `category` | string | 除 `styles` 外必填 | 只能从该 `type` 对应的子分类表中选一个；`styles` 可选填（填了需为 kebab-case） |
| `style` | string | 除 `styles` 外必填 | 主风格标签（小写 kebab-case，如 `swiss`、`minimal`、`warm-paper`）；`styles` 省略时构建自动取 `slug` |
| `tags` | string[] | 是 | 1～8 个，不能重复，必须是小写 kebab-case |
| `createdAt` | string | 是 | `YYYY-MM-DD`，有效日期 |
| `updatedAt` | string | 否 | `YYYY-MM-DD`，不能早于 `createdAt` |
| `stack` | string[] | 是 | 1～8 个，不能重复，每项 1～40 字符 |
| `models` | string[] | 否 | **初版开发模型**列表，`host:model` 格式（见下方 `models` 说明） |
| `source` | object | 是 | 来源声明，见下方 |
| `license` | string | 是 | 只能是允许的许可证列表中的值 |
| `entry` | string | 是 | 演示入口相对路径；静态条目相对条目目录，项目型相对 `buildOutput` |
| `preview` | string | 是 | 预览图相对路径，扩展名 `.webp` / `.png` / `.jpg` / `.jpeg`（`.avif` 不作为条目预览格式，截图脚本不写 avif） |
| `buildOutput` | string | 否 | 项目型条目的构建输出目录，默认 `dist`；静态条目不要填写 |
| `featured` | boolean | 否 | `true` 时排序优先并显示精选角标；默认 `false` |

未知字段会导致校验失败。`entry`、`preview`、`buildOutput` 只允许字母数字与 `._-` 路径段（与 schema `safePath` 一致，不能含空格、`#`、`?`、中文等会破坏 URL 的字符），不允许绝对路径、反斜杠、空路径段、`.` 或 `..`。

### `styles` 的 `tokens.json` 结构

`tokens.json` 必须是 JSON 对象，并采用统一的 DTCG 风格结构，保证跨风格规范可用同一个解析器消费：

- 叶子令牌必须写成 `{ "$value": ... }` 对象（例如 `"paper": { "$value": "#FFFFFF" }`），不能直接写裸字符串（`"paper": "#FFFFFF"` 会报错）。
- `color` 组在组级声明 `"$type": "color"`（组内所有 `$value` 为 CSS 颜色字符串，支持 `#hex`、`rgb()`、`rgba()`）。
- 只允许 `$type`、`$value`、`$description`、`$extensions`、`$deprecated` 这几个标准 `$` 前缀属性；自定义 `$schema_note` 之类的键会被拒绝。
- `color` 下每个令牌的 `$value` 都必须出现在同目录 `DESIGN.md` 的颜色定义中（忽略大小写与空白差异后匹配），`validate` 强制检查，防止令牌与规范漂移。`tokens` 与 `DESIGN.md` 的键命名保持同一风格（现有规范使用 `snake_case` 与 YAML frontmatter 对应）。

### 维度说明：`type` vs `category` vs `style`

- **`type`（交付形态）**：决定源码在 `collections/` 下的子目录、列表页路由 `/<type>/` 和演示 URL 第一段，以及卡片左上角形态徽标。新增形态是共享改动，完整接入清单见 `docs/workflow.md` 第 6 节（`ITEM_TYPES`、`CATEGORIES_BY_TYPE`、schema `allOf`、语言文件与导航、`readme-index.mjs` 计数文案、`404.html`、Issue 表单与测试）。
- **`category`（用途/结构子分类）**：按 `type` 分别校验（各词表上限 12 个，测试强制），列表页分类筛选栏只展示当前有内容的子分类。
- **`style`（视觉风格，横切维度）**：自由的小写 kebab-case 风格标签，不设固定枚举，方便随时引入新美学流派；同一 `style` 的所有类型作品会在 `/styles/` 页自动聚合。站点展示名来自 `site/locales/zh.mjs` 与 `en.mjs` 的 `styleLabels`（未配置时回退为 slug 的首字母大写形式），新增风格标签时顺手补上中文/英文展示名。

#### `templates` 的 `category`（沿用原 8 类）

| `category` | 展示名 | 适用范围 |
| --- | --- | --- |
| `landing-page` | Landing page | 落地页、产品首页、开源项目主页、活动页 |
| `portfolio` | Portfolio | 作品集、个人主页、简历/CV |
| `saas` | SaaS | SaaS 产品界面、订阅工具、状态与服务页 |
| `dashboard` | Dashboard | 仪表盘、数据看板、后台管理工作台 |
| `ecommerce` | E-commerce | 电商店铺、商品列表与详情页 |
| `presentation` | Presentation | 演示文稿、课件与幻灯片 |
| `blog` | Blog | 博客、内容资讯与阅读型页面 |
| `interactive` | Interactive / 3D | 互动小工具、小游戏、实验性交互与 3D/WebGL 体验 |

#### `components` 的 `category`

| `category` | 展示名 | 适用范围 |
| --- | --- | --- |
| `cards` | Cards | 卡片、名片、内容面板 |
| `forms` | Forms | 表单、输入框、选择器、日期与滑块控件 |
| `navigation` | Navigation | 导航栏、菜单、面包屑、标签页、分页 |
| `overlays` | Overlays | 弹窗、抽屉、Toast、悬浮层、命令面板 |
| `feedback` | Feedback | 进度、加载、空态、错误与状态反馈组件 |
| `data-display` | Data display | 表格、指标卡、时间线、手风琴、徽标与数据展示 |
| `buttons` | Buttons | 按钮与按钮组、分裂按钮、开关组 |
| `widgets` | Widgets | 对比滑块、取色器、计算器、多合一小组件工具 |

#### `motion` 的 `category`

| `category` | 展示名 | 适用范围 |
| --- | --- | --- |
| `text` | Typography | 文字遮罩揭示、乱码解码、逐字动效、动态标题 |
| `transition` | Transitions | 页面/场景切换、擦除、分镜过渡特效 |
| `shader` | Shaders | WebGL 着色器背景、流体、噪波材质、粒子场 |
| `scroll` | Scroll | 滚动驱动动画、视差、滚动堆叠 |
| `data-viz` | Data visualization | 动态数字里程表、图表揭示、指标飙升动效 |
| `loader` | Loaders | 加载器、骨架动效、进度循环 |
| `hover` | Hover | 卡片悬停、磁性跟随、3D 倾斜与光泽 |
| `intro` | Intros | 品牌片头、Logo 动画、开场揭示 |

一期 `motion` 只做**网页实时交互动效**（实时预览 + 源码/Prompt 复用），不做 60fps 视频 WebM 离线渲染导出流水线。

### models

`models` 只记录**初版（首次验收定稿的那一版）开发时使用的模型**，后续修 bug、调样式等小幅迭代不会追加：

- 格式为 `host:model`（例如 `Doubao:Kimi K3.2 Flash`、`WorkBuddy:Kimi K3.2 Flash`）：冒号两侧不能有空格，整项首尾不能有空格，每项 3～100 字符。
- 数量 1～8 个且不重复；纯人工构建或无法确认初版模型时**省略 `models` 字段**，不要写 `[]`。
- 卡片底部链接行右侧展示短模型名（该品牌已注册徽标时带内联品牌 Logo，未注册时仅显示文字短模型名），并支持按模型名搜索；`catalog.json` 与 `templates.json` 也会带上该字段。
- **品牌 Logo 按模型系列匹配、按需可选维护**：统一内联在 `scripts/lib/model-brands.mjs`。新条目使用未收录的模型品牌时**无需修改共享脚本**（卡片自动以纯文字短模型名展示，CI 也不会因此全量重建所有演示）；后续如需补 Logo 再添加内联 SVG 即可，但**只给仓库中实际有用到的品牌注册 Logo，不要提前加未用到的 Logo**。`test/model-brands.test.mjs` 校验徽标 SVG 结构并强制“无未使用 Logo”。

### i18n

`i18n` 为卡片提供中文本地化标题与描述，**可选**；根 `title` 与 `description` 始终是英文文案和默认兜底：

```json
"i18n": {
  "zh": {
    "title": "Aurora 上线预告页（Ferrywheel）",
    "description": "虚构产品的单屏深色上线预告页：流动的 CSS 极光背景、实时倒计时、纯本地邮箱收集演示、三个特性标签与克制的微型页脚。"
  }
}
```

- 目前 `i18n` 仅允许 `zh` 一个键（`additionalProperties: false`，不支持再填 `en` 或 `fr`——英文直接用根字段）；`i18n.zh` 内 `title` 与 `description` **都必填**且不接受其他字段。
- 长度与 trim 规则和根字段完全一致：`title` 2～80 字符、`description` 20～240 字符，首尾不能有空格。描述应是对根 `description` 的忠实中文表述，不要写入与条目不符的夸张宣传。
- **展示规则**：中文站（`/`）卡片标题、描述与封面 `alt` 优先取 `i18n.zh`，未填 `i18n` 时回退根字段；英文站（`/en/`）始终使用根 `title`/`description`。
- **搜索与导出**：卡片 `data-search` 同时收录中英文标题和描述（中文站也能用英文产品名搜到，英文站也能用中文关键词搜到）；`catalog.json` 与 `templates.json` 在条目填写 `i18n` 时原样带出。
- 只新增或修改 `meta.i18n` 不会改变演示本身的内容，因此**不需要**为此重新生成 `preview.webp`（画廊页面在 `build` 时按最新 `meta.json` 重渲染）。

### source 与允许的许可证

`source.type` 只能是 `original`（无 url/license）、`inspired-by`（必填 `url`）、`adapted`（必填 `url` + `license` + 目录内 `CREDITS.md`）。规则与提示词来源判定见 [licensing.md](licensing.md)。

`license` 和 `source.license` 允许：`MIT`、`Apache-2.0`、`BSD-2-Clause`、`BSD-3-Clause`、`ISC`、`0BSD`、`CC0-1.0`、`CC-BY-4.0`、`Unlicense`。非 `MIT` 时条目目录必须包含完整许可证正文的 `LICENSE` 文件。

**商业站规范红线**：VibeFather 等平台的免费 `DESIGN.md`、prompt 与 tokens 多为 CC BY-NC 4.0，与本仓库 MIT 再分发不兼容。`styles` 条目的 `DESIGN.md` 与 `tokens.json` 必须原创撰写，只可参考导出格式标准（如 W3C DTCG `$value`/`$type` 结构），绝不能复制或改写对方的规范文本。

## 两种构建模式

### 静态条目

- 没有 `package.json`，条目目录就是演示内容，`entry` 指向其中的 HTML 文件。
- 构建脚本复制目录内容，排除 `meta.json`、`README.md`、`prompt.md`、`CREDITS.md`、预览图与开发元文件；`DESIGN.md` 与 `tokens.json` 会保留并可被直接访问（项目型 `styles` 也会额外复制这两个文件）。

### 项目型条目

- 必须有 `package.json`（含 `scripts.build`）与同步的 `package-lock.json`。
- 构建时执行 `npm ci` 与 `npm run build`，复制 `buildOutput`（默认 `dist`）到 `_site/<type>/<slug>/`。
- **子路径部署很关键**：演示位于 `https://vibe.baiwumm.com/<type>/<slug>/`（比根路径深两层），构建产物本地资源必须用相对路径，禁止 `/assets/...` 根绝对路径。Vite 设置 `base: './'`，其他框架做等效配置。
- 不要提交 `node_modules/` 和构建输出目录。

## Tailwind 类名规范化

有精确规范类名时禁止写方括号任意值：`max-w-[210px]` → `max-w-52.5`、`bg-white/[0.06]` → `bg-white/6`、`rotate-[-4deg]` → `-rotate-4`、`active:scale-[0.98]` → `active:scale-98`、`z-[70]` → `z-70`。颜色、阴影、grid 模板、字号、圆角、缓动曲线等没有精确等价物的值继续用方括号。

## 预览图

- 1440×900（16:10），截取自己构建的演示首屏（含组件舞台或风格样板首屏），推荐 WebP（目标 1 MB 以内：1～2 MB 警告，超过 2 MB 报错；CI `--verify-preview` 也会检查已提交预览是否与当前构建一致）。
- 用脚本生成，不要手工截图或裁剪：

  ```bash
  npm install                                   # 首次，安装截图工具 playwright-core
  npm run build -- --slug <type>/<slug>
  npm run screenshot -- --slug <type>/<slug>
  # 也支持一次多个 --slug，或全量构建后 npm run screenshot -- --all
  ```

  脚本打开 `http://127.0.0.1:<port>/<type>/<slug>/<entry>`（带尾斜杠保证相对资源解析正确），视口 1440×900、强制减少动态效果；页面报错、控制台 error、资源加载失败、任何外部域名网络请求（非 `127.0.0.1`/`localhost`）或横向溢出都会直接失败。截图成功后会同时写入条目目录的 `preview` 和 `_site/previews/<type>/<slug>.<ext>`，因此**无需重新构建**即可在画廊卡片看到新封面。

  只读验收（不写任何文件）可加上 `--check --verify-preview`：除了 1440/768/390 三档渲染检查外，还会把已提交的预览图与当前构建新截的 1440×900 画面做双准则新鲜度比对（满足其一即视为新鲜，否则判定预览过期）：
  1. **空间块结构匹配**：双方各自缩放到 `30×18` 块均值网格（每格为 `48×50` 区域平均色），单块平均色通道差超过 **60** 的差异块占比不超过 **2%**（消除字形抗锯齿与局部噪点，对卡片/布局变动敏感）；
  2. **全局配色分布匹配**：针对未打包系统字体（跨 OS 字距回退导致线条微移）或嵌套 domain-warp WebGL shader（不同 GPU 浮点精度放大导致相位偏移）的画面，要求 `8×8×8` 粗色桶直方图的全变差距离（TV distance）不超过 **0.08**，且全局平均块色差不超过 **16**（对换肤、改配色、换卡片布局敏感，但对规则线位移与 shader 相位差免疫）。

  全程只读，绝不改写已提交封面。

## README.md 与 prompt.md

- `README.md` 至少说明：定位与适用范围、结构与关键交互、本地运行/构建方式、素材与字体/图标来源、已知限制。不能保留脚手架里的 `TODO` 占位小节（`validate` 会拒绝未替换的占位标记）。
- `prompt.md` 描述**最终验收版本**的目标、受众、结构、视觉方向、关键交互、约束与验收标准；UI 或交互微调后必须按成品重新生成并在条目 README 记录。`prompt.md` 会被直接复制到仓库外的工具里使用，因此不要写 `../../docs/...` 这类仓库相对链接，改用完整 GitHub 链接或直接内联规则。`styles` 的 `prompt.md` 也应包含交付 `DESIGN.md` 与 `tokens.json` 的要求。

## 生成文件

`npm run build` 生成（全部在 `_site/`，不要手改或提交）：

- `_site/index.html`、`_site/en/index.html`：主站首页（中文默认在根路径，英文在 `/en/`；四形态入口、精选/最新混合流、风格色卡探索、流程说明）
- `_site/<type>/index.html`、`_site/en/<type>/index.html`：四个分类列表页（支持 `?style=<slug>` 等查询参数）
- `_site/<type>/<slug>/`：各条目全屏演示（`styles` 目录下含 `DESIGN.md` 与 `tokens.json`）
- `_site/previews/<type>/<slug>.<ext>`：卡片封面预览图
- `_site/prompts/<type>/<slug>.md`：供卡片「复制 Prompt」按钮按需 `fetch` 的纯文本
- `_site/catalog.json`：全量机器可读目录（含 `type`、`counts` 计数、`style`、`demoUrl`、`designUrl`/`tokensUrl` 等）
- `_site/templates.json`：兼容别名（内容与 `catalog.json` 一致并额外带 `templates` 字段指向全量 `items`）
- `_site/sitemap.xml`、`_site/robots.txt`、`_site/404.html`、`favicon.svg`、`og*.png` 等静态资源

- **默认（不带参数）**：全量构建，清空重建 `_site`，对全部条目严格校验（含 README showcase 与 dependabot 同步、已提交预览尺寸）后输出完整演示与页面。
- **`--slug`（可重复多次）**：只重建指定条目的演示目录（删除该条目的旧演示目录再构建），**保留 `_site` 中其他条目已构建的演示**；同时所有画廊页面、`catalog.json`、预览图副本和 prompt 文本始终按全量条目生成。局部构建允许 README showcase / dependabot 暂未 `sync` 或新条目尚无预览，方便内循环；未在本次或之前本地构建过的其他条目，其演示链接在局部 `_site` 中暂不可用。提交前仍需跑一次完整 `npm run build`。
- **`--pages-only`**：不运行任何条目的 `npm ci` / `npm run build`，只按全量 `meta.json` 生成画廊页面、`catalog.json`、预览与 prompt 静态文件，供 CI 在纯文档/仅删除条目 PR 上快速验收画廊本身（可配合 `npm run check:gallery`）。
