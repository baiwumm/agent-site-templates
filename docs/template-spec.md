# 模板规范

每个模板位于 `templates/<slug>/`，由 `meta.json` 声明身份和构建方式，由校验脚本强制执行。

## 目录布局

```text
templates/<slug>/
├─ meta.json          必填，元数据
├─ README.md          必填，模板说明
├─ prompt.md          必填，可复现最终验收版本的 brief
├─ preview.webp       必填，预览图（也支持 png / jpg / jpeg / avif）
├─ CREDITS.md         当 source.type 为 "adapted" 时必填
├─ index.html         静态模板入口（示例）
├─ styles.css         静态模板样式（示例）
├─ package.json       项目模板才需要，且必须有 build 脚本
├─ package-lock.json  项目模板必须提交
└─ dist/              构建输出，不提交到 git
```

`<slug>` 必须是小写 kebab-case（例如 `aurora-landing`），并与 `meta.json` 中的 `slug` 完全一致。目录名以 `.` 或 `_` 开头会被忽略。

## meta.json

静态模板示例：

```json
{
  "$schema": "../../schema/template.schema.json",
  "slug": "aurora-landing",
  "title": "Aurora Landing",
  "description": "A crisp launch page for a developer tool, with an interactive terminal and a pricing toggle.",
  "category": "landing-page",
  "tags": ["saas", "developer-tools", "dark"],
  "createdAt": "2026-12-18",
  "stack": ["html", "css", "javascript"],
  "models": ["ZCode:GLM-5.4"],
  "source": {
    "type": "original"
  },
  "license": "MIT",
  "entry": "index.html",
  "preview": "preview.webp"
}
```

项目型模板额外声明构建输出：

```json
{
  "$schema": "../../schema/template.schema.json",
  "slug": "orbit-studio",
  "title": "Orbit Studio",
  "description": "An interactive studio portfolio with a WebGL background, project index, and case-study overlay.",
  "category": "portfolio",
  "tags": ["portfolio", "three.js", "dark"],
  "createdAt": "2026-12-18",
  "stack": ["vite", "react", "three.js"],
  "models": ["Doubao:Kimi K3.2 Flash"],
  "source": {
    "type": "original"
  },
  "license": "MIT",
  "entry": "index.html",
  "preview": "preview.webp",
  "buildOutput": "dist"
}
```

### 字段

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `$schema` | string | 否 | 推荐填 `"../../schema/template.schema.json"` |
| `slug` | string | 是 | 小写 kebab-case，必须等于目录名 |
| `title` | string | 是 | 2～80 字符 |
| `description` | string | 是 | 20～240 字符，说明模板用途和关键特征 |
| `category` | string | 是 | 只能从下方分类表中选择一个 |
| `tags` | string[] | 是 | 1～8 个，不能重复，必须是小写 kebab-case |
| `createdAt` | string | 是 | `YYYY-MM-DD`，有效日期 |
| `updatedAt` | string | 否 | `YYYY-MM-DD`，有效日期，不能早于 `createdAt`；用于 Gallery 的"最近更新"和 sitemap 的 `lastmod` |
| `stack` | string[] | 是 | 1～8 个，不能重复，每项 1～40 字符 |
| `models` | string[] | 否 | **初版开发模型**列表，1～8 个不重复，每项为 `host:model` 格式（见下方 `models` 说明）；不填表示未记录或纯人工构建 |
| `source` | object | 是 | 来源声明，见下方 |
| `license` | string | 是 | 只能是允许的许可证列表中的值 |
| `entry` | string | 是 | 演示入口的相对路径；静态模板相对于模板目录，项目模板相对于 `buildOutput` |
| `preview` | string | 是 | 预览图相对路径，扩展名只能是 `.webp`、`.png`、`.jpg`、`.jpeg`、`.avif` |
| `buildOutput` | string | 否 | 项目模板的构建输出目录，默认 `dist`；静态模板不要填写 |
| `featured` | boolean | 否 | 为 `true` 时在 Gallery 中优先排序；默认 `false` |

未知字段会导致校验失败。`entry`、`preview`、`buildOutput` 不允许使用绝对路径、反斜杠、空路径段、`.` 或 `..`。

### 分类

`category` 只能从以下 **8 个固定分类**中选一个（分类总数上限为 8，由测试锁定，避免分类过多过碎；Gallery 筛选栏只显示当前有模板的分类）：

| `category` | 展示名 | 适用范围 |
| --- | --- | --- |
| `landing-page` | Landing page | 落地页、产品首页、开源项目主页、活动页 |
| `portfolio` | Portfolio | 作品集、个人主页、个人名片、简历/CV（原 `resume` 已并入） |
| `saas` | SaaS | SaaS 产品界面、订阅工具、状态与服务页 |
| `dashboard` | Dashboard | 仪表盘、数据看板、后台管理工作台 |
| `ecommerce` | E-commerce | 电商店铺、商品列表与详情页 |
| `presentation` | Presentation | 演示文稿、课件与幻灯片 |
| `blog` | Blog | 博客、内容资讯与阅读型页面 |
| `interactive` | Interactive / 3D | 互动小工具、实验性交互与 3D/WebGL 体验（原 `3d-webgl` 已并入） |

### models

`models` 只记录**模板初版（首次验收定稿的那一版）开发时使用的模型**，后续的修 bug、调样式、改交互等小幅迭代**不会**追加到这个字段里。

- 格式为 `host:model`，与首版提交 trailer 里的 `Assisted-by` 原串一致（例如 `Doubao:Kimi K3.2 Flash`、`ZCode:GLM-5.4`）：
  - `host` 是宿主工具或平台名（冒号前部分），允许含空格（如 `DeepSeek Harness`）；
  - `model` 是模型名（第一个冒号之后的部分），必须与用户或界面确认的真实模型名一致，不能编造或写成 `unknown`；
  - 冒号两侧不能有空格，整项首尾不能有空格，每项 3～100 字符。
- 数量 1～8 个且不重复；初版由多个模型协作完成时（如首版提交有多个 `Assisted-by`），按实际使用的顺序全部列出。
- 纯人工构建或无法确认初版模型时，**直接省略 `models` 字段**，不要写 `[]` 或占位字符串。
- `npm run add` 会询问初版模型（默认取 `--models` 或 `--assisted-by` 的值，直接回车可跳过），也可以事后手工补进 `meta.json`。
- Gallery 卡片在底部链接行右侧展示紧凑模型徽标（品牌 Logo + 短模型名；去掉 `loomy/` 这类命名空间前缀，多个模型时显示首个徽标加 `+n`，悬停可见完整 `host:model` 列表），并支持按模型名或宿主名搜索；`templates.json` 也会带上该字段。
- **品牌 Logo 按模型系列匹配、按需增量维护**：统一内联在 `scripts/lib/model-brands.mjs`（本地 SVG，不加载外链图片）。按 `model` 部分识别品牌（例如 `Doubao:Kimi K3.2 Flash` 配 Kimi Logo）。每次引入新模型品牌时在 `scripts/lib/model-brands.mjs` 补上它的内联 SVG Logo，**不要提前一次性加当前没用到的 Logo**；`test/model-brands.test.mjs` 会同时强制“模板用到的品牌必须已登记 Logo”和“Logo 表不能含有未使用的品牌”。

### source

`source.type` 只能是以下三种：

| 类型 | 必填字段 | 含义 |
| --- | --- | --- |
| `original` | 无 | 从原创 brief 构建；自己写的提示词或没有提示词、自己完成的模板也按此声明，提示词来源按 [licensing.md](licensing.md) 第 4 节处理。不要写 `url` 或 `license` 字段 |
| `inspired-by` | `url` | 只把某个网站作为高层灵感来源；实现、布局、文案、素材必须原创。初稿由第三方 prompt 生成时也按此声明，并遵循 [licensing.md](licensing.md) 第 4 节 |
| `adapted` | `url` + `license` | 基于可再分发许可的来源修改；还必须提供 `CREDITS.md`，第三方提示词若明确允许再分发和改编也按此处理 |

`url` 必须是 `http://` 或 `https://` 地址。`adapted` 的来源许可证必须在下方允许列表中。商业模板站的付费 prompt、源码、Build Kit、截图和品牌素材不能作为任何类型的来源。完整规则见 [licensing.md](licensing.md)。

### 允许的许可证

`license` 和 `source.license` 只接受：

- `MIT`
- `Apache-2.0`
- `BSD-2-Clause`
- `BSD-3-Clause`
- `ISC`
- `0BSD`
- `CC0-1.0`
- `CC-BY-4.0`
- `Unlicense`

原创模板推荐使用 `MIT`。第三方依赖的许可证由依赖自身声明，不要求与本列表一致，但你必须确认它们可以随模板分发。`license` 不是 `MIT` 时，模板目录必须带一个 `LICENSE`（或 `LICENSE.md` / `LICENSE.txt`）文件，包含完整的许可证正文；`validate` 会检查它是否存在。

## 两种构建模式

### 静态模板

- 没有 `package.json`。
- 模板根目录就是演示内容；`entry` 指向其中的 HTML 文件。
- 构建脚本会复制根目录内容，并排除 `meta.json`、`README.md`、`prompt.md`、`CREDITS.md`、预览图和开发元文件。
- 不需要 `package-lock.json`。

### 项目模板

- 必须有 `package.json` 和 `package-lock.json`。
- `package.json` 必须定义 `scripts.build`。
- 构建时在模板目录执行 `npm ci`，再执行 `npm run build`。
- `meta.entry` 相对于 `buildOutput`（默认 `dist`）必须存在。
- 构建产物中的所有本地资源路径必须是相对路径，因为演示会部署在站点根目录下的 `/<slug>`（当前为 `https://templates.baiwumm.com/<slug>`）。使用 Vite 时设置 `base: './'`；其他框架也需正确配置。
- `node_modules/` 和构建输出目录不要提交到 git。
- 使用 `npm` 作为包管理器，并提交 `package-lock.json`。

## Tailwind 类名规范化

模板使用 Tailwind 时，如果某个方括号任意值有精确的规范类名，必须写成规范类名；`npm run validate` 会拒绝可自动改写的情况。

| 任意值 | 规范写法 | 规则 |
| --- | --- | --- |
| `max-w-[210px]` | `max-w-52.5` | 间距按 `px / 4` 换算 |
| `min-h-[205px]` | `min-h-51.25` | 允许小数步长 |
| `bg-white/[0.06]` | `bg-white/6` | 透明度小数换算为整数百分比 |
| `rotate-[-4deg]` | `-rotate-4` | 负值保留前缀 `-` |
| `active:scale-[0.98]` | `active:scale-98` | 缩放换算为百分比数字 |
| `z-[70]` | `z-70` | z-index 使用整数 |

颜色、阴影、grid 模板、字号、圆角、缓动曲线等没有精确规范类名的值继续使用方括号，例如 `text-[13px]`、`rounded-[18px]`、`grid-cols-[64px_1fr]`、`shadow-[...]`。

## 预览图

- 必须是 1440×900（16:10），截取自己构建后的演示首屏。校验器会读取图片头检查尺寸，尺寸不符直接失败，读不出尺寸则警告。
- 用脚本生成，不要手工截图或裁剪：

  ```bash
  npm install                               # 首次，安装截图工具 playwright-core
  npm run build -- --slug <slug>
  npm run screenshot -- --slug <slug>
  # 全量构建后可用 npm run screenshot -- --all 重新生成所有模板的预览图
  ```

  脚本用本机 Chrome 或 Edge 无头打开 `/<slug>`，视口 1440×900、强制减少动态效果；页面报错或资源加载失败会直接失败。它按 `meta.preview` 的扩展名写入 WebP / PNG / JPEG，WebP 超过 1 MB 会自动降低质量重编码。`--all` 会逐个检查全量构建结果，并在最后汇总失败的模板。不写 AVIF，但校验仍接受手工提供且尺寸正确的 AVIF。
- 推荐 WebP，也可用 PNG / JPEG。
- 建议不超过 1 MB；硬性上限 2 MB。超过 1 MB 会产生警告，超过 2 MB 校验失败。
- 不能使用参考网站的截图、付费模板预览图或设计稿代替实际构建。

## README.md

每个模板的 README 应至少说明：

- 模板定位与适用范围
- 页面 section 和关键交互
- 本地运行 / 构建方法
- 素材、字体、图标和第三方库的来源
- 已知限制

不要写密钥、令牌、内网地址、本机绝对路径或他人隐私信息；截图同样需要清理这些内容。

## prompt.md

`prompt.md` 是复现**最终验收版本**的可执行 brief，不是空泛占位，也不是过期的初稿。它应该：

- 包含目标、受众、结构、视觉方向、关键交互和约束
- 描述最终验收通过的 UI、交互、响应式行为和状态，而不是中途被替换的方案
- 能被另一个 Agent 用来复现同样的最终模板
- 不包含密钥、私人信息或对受限素材的引用
- 不复制商业模板站的付费 prompt

提示词来自自己、其他平台或没有提示词时的处理方式见 [licensing.md](licensing.md) 第 4 节；`original` 模板不写 `source.url`，用第三方 prompt 产出初稿则按 `inspired-by` 声明且不得收录原 prompt。

### 验收后重新生成

构建过程中允许先有初稿提示词，再微调 UI 或交互；**完成验收后必须根据验收标准和最终实际成品重新生成或重写 `prompt.md`**，让只读这份提示词的 Agent 能复现验收通过的版本，而不是早期草稿。至少核对：

- 布局、视觉细节、文案结构、关键交互和状态是否与最终 demo 一致
- 响应式、可访问性、动效、`prefers-reduced-motion` 等验收约束是否写入
- 验收过程中改过的内容是否已替换掉旧描述
- 若初稿来自第三方 prompt，重写时仍不得复述或翻译原 prompt

相对初稿有实质变更时，在模板 `README.md` 的 Build history（或 Prompt revisions）中简要记录已按验收结果更新。校验器只检查 `prompt.md` 存在且达到最低内容长度，不判断内容是否与成品一致；一致性由作者和评审负责。

## 生成文件

`npm run build` 会生成：

- `_site/index.html`：Gallery
- `_site/<slug>/`：模板演示（旧的 `_site/templates/<slug>/` 仅保留跳转页）
- `_site/previews/<slug>.<ext>`：预览图
- `_site/templates.json`：机器可读的目录，包含演示、源码、prompt、初版模型（`models`）和预览链接
- `_site/sitemap.xml`、`_site/robots.txt`、`_site/404.html`：站点级 SEO 与错误页
- `_site/og.png`：社交分享卡片，来自 `site/public/`

不要手动修改这些生成文件。

只构建一个模板时使用 `npm run build -- --slug <slug>`：其他模板会被跳过，Gallery 和 `templates.json` 也只列出这一个，适合本地内循环；提交前仍要跑完整的 `npm run build`。
