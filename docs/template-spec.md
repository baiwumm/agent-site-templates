# 模板规范

每个模板位于 `templates/<slug>/`，由 `meta.json` 声明身份和构建方式，由校验脚本强制执行。

## 目录布局

```text
templates/<slug>/
├─ meta.json          必填，元数据
├─ README.md          必填，模板说明
├─ prompt.md          必填，真实使用的 brief / prompt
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
| `stack` | string[] | 是 | 1～8 个，不能重复，每项 1～40 字符 |
| `source` | object | 是 | 来源声明，见下方 |
| `license` | string | 是 | 只能是允许的许可证列表中的值 |
| `entry` | string | 是 | 演示入口的相对路径；静态模板相对于模板目录，项目模板相对于 `buildOutput` |
| `preview` | string | 是 | 预览图相对路径，扩展名只能是 `.webp`、`.png`、`.jpg`、`.jpeg`、`.avif` |
| `buildOutput` | string | 否 | 项目模板的构建输出目录，默认 `dist`；静态模板不要填写 |
| `featured` | boolean | 否 | 为 `true` 时在 Gallery 中优先排序；默认 `false` |

未知字段会导致校验失败。`entry`、`preview`、`buildOutput` 不允许使用绝对路径、反斜杠、空路径段、`.` 或 `..`。

### 分类

| `category` | 展示名 |
| --- | --- |
| `landing-page` | Landing page |
| `portfolio` | Portfolio |
| `saas` | SaaS |
| `dashboard` | Dashboard |
| `ecommerce` | E-commerce |
| `mobile-app` | Mobile app |
| `presentation` | Presentation |
| `resume` | Resume |
| `blog` | Blog |
| `3d-webgl` | 3D / WebGL |
| `interactive` | Interactive |
| `other` | Other |

### source

`source.type` 只能是以下三种：

| 类型 | 必填字段 | 含义 |
| --- | --- | --- |
| `original` | 无 | 从原创 brief 构建；不要写 `url` 或 `license` 字段 |
| `inspired-by` | `url` | 只把某个网站作为高层灵感来源；实现、布局、文案、素材必须原创 |
| `adapted` | `url` + `license` | 基于可再分发许可的来源修改；还必须提供 `CREDITS.md` |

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

原创模板推荐使用 `MIT`。第三方依赖的许可证由依赖自身声明，不要求与本列表一致，但你必须确认它们可以随模板分发。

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
- 构建产物中的所有本地资源路径必须是相对路径，因为演示会部署在站点根目录下的 `/<slug>/`（当前为 `https://templates.baiwumm.com/<slug>/`）。使用 Vite 时设置 `base: './'`；其他框架也需正确配置。
- `node_modules/` 和构建输出目录不要提交到 git。
- 使用 `npm` 作为包管理器，并提交 `package-lock.json`。

## 预览图

- 截取自己构建后的演示首屏，推荐 1440×900（16:10）。
- 推荐 WebP，也可用 PNG / JPEG / AVIF。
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

`prompt.md` 保存实际构建这个模板时使用的需求或提示词。它应该：

- 包含目标、受众、结构、视觉方向、关键交互和约束
- 能被另一个 Agent 用来复现同样的模板
- 不包含密钥、私人信息或对受限素材的引用
- 不复制商业模板站的付费 prompt

## 生成文件

`npm run build` 会生成：

- `_site/index.html`：Gallery
- `_site/<slug>/`：模板演示（旧的 `_site/templates/<slug>/` 仅保留跳转页）
- `_site/previews/<slug>.<ext>`：预览图
- `_site/templates.json`：机器可读的目录，包含演示、源码、prompt 和预览链接
- `_site/sitemap.xml`、`_site/robots.txt`、`_site/404.html`：站点级 SEO 与错误页
- `_site/og.png`：社交分享卡片，来自 `site/public/`

不要手动修改这些生成文件。
