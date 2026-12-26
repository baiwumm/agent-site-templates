# Security Policy

This repository publishes executable front-end code, builds it in CI, and serves the result from
EdgeOne Makers. It has no backend, no accounts, no database, and no user data — but template code does
run in a visitor's browser, and project templates install dependencies during a build. Security
reports are taken seriously.

## Reporting a vulnerability

**Do not open a public issue, discussion, or pull request for a security problem.**

Use GitHub private vulnerability reporting:

https://github.com/baiwumm/vibe-kit/security/advisories/new

If you cannot use that form, email **me@baiwumm.com** with the same details and say that private
reporting was unavailable.

Please include:

- the affected component — gallery site, validator/build scripts, CI or deployment workflow, or a
  specific template slug;
- the commit or the date you tested, and the URL if it is deployed;
- reproduction steps and the impact you expect — what an attacker gains, and who is exposed;
- a proof of concept using fake data only.

Do not include real credentials, tokens, personal data, or another person's private information.

This is a volunteer-maintained project, so responses are best-effort. You will get an acknowledgement
when the report is reviewed. Please allow time for a fix before public disclosure, and coordinate the
timing with the maintainer if the issue is remotely exploitable.

## Scope

In scope:

- **Gallery site** — `site/page.html`, `site/app.js`, `site/styles.css`, and the generated gallery
  markup: injection through template metadata, DOM-based XSS, unsafe link or attribute handling.
- **Build and validation scripts** — `scripts/build-site.mjs`, `scripts/lib/repo.mjs`,
  `scripts/validate.mjs`, `scripts/serve.mjs`: path traversal when copying templates, writes outside
  `_site/`, unsafe handling of untrusted `meta.json` values.
- **CI and deployment** — `.github/workflows/ci.yml` and `automerge.yml`: permission escalation,
  artifact poisoning, injection through workflow inputs or event fields, action or toolchain
  integrity.
- **Template build path** — a project template runs `npm ci` and `npm run build` in CI, which executes
  `package.json` lifecycle scripts from a pull request: lockfile tampering, dependency confusion,
  install scripts that reach the network or the runner's filesystem.
- **Template code served to visitors** — XSS, open redirects, mixed content, unexpected third-party
  requests, attempts to read or exfiltrate anything from the visitor's browser, hidden analytics.
- **Secrets in the repository** — committed keys, tokens, `.env` files, or credentials, including in
  history.

Out of scope:

- Template design quality, copy, placeholder figures, and broken outbound links — use the bug report
  form.
- Licensing or provenance disputes — see [`docs/licensing.md`](docs/licensing.md); report the file,
  source, and basis and the content will be reviewed and, if needed, removed.
- Vulnerabilities in a third-party library that only affect you, with no impact on the deployed demo;
  report those upstream. Tell us if a template should bump the dependency.
- Problems that require a compromised maintainer or GitHub account, or a compromised browser.
- Missing security headers. They are configurable through `edgeone.json`, so propose the change in a
  pull request instead of reporting it.
- Findings only reproducible against a modified fork, or with browser security features disabled.

## How this repository handles risk

- The site is static: EdgeOne Makers serves the pre-built files that CI uploads. There is no
  server-side code, no login, no form submission, and no data collection.
- The gallery loads no third-party scripts, fonts, or trackers. Templates are expected to follow the
  same rule; a template that phones home is a security issue, not a style issue.
- Workflows run with `permissions: contents: read`. The only credential is the EdgeOne deploy token,
  stored as an environment secret that only `deploy-edgeone` reads; that job runs on pushes to `main`,
  checks out nothing, and downloads only the verified artifact, so pull-request runs never reach a job
  that holds it.
- Template code and its dependency install are treated as untrusted input. Review happens before
  merge, and a project template's `package-lock.json` is part of that review.
- Demos are static snapshots of `main`. There is no user-generated content, no cookies, and no
  personal data to leak.

## Supported versions

There are no versioned releases. Security fixes land on `main` and in the next EdgeOne Makers
deployment; the live gallery always reflects the current `main`. Old commits and forks do not receive
fixes.

## Disclosure and credit

The maintainer will confirm receipt, assess severity, prepare a fix, and publish the advisory after a
fix is available or after an agreed embargo. Reporters are credited in the advisory unless they ask
not to be.

## Safe harbor

Good-faith research is welcome if it avoids:

- accessing, modifying, or deleting data that is not yours;
- degrading the deployed site or GitHub infrastructure (no load testing, no automated scanning that
  generates sustained traffic);
- social engineering, phishing, or physical attacks;
- publishing details before a fix is available.

Stick to these boundaries and the maintainer will not pursue action for the research itself.

---

## 中文说明

本仓库发布的是可执行的前端代码，由 CI 构建后直接上传部署到 EdgeOne Makers：没有后端、没有账号体系、
没有数据库，也不收集访问数据。但模板代码会在访问者浏览器里运行，项目型模板的构建还会安装依赖，
因此安全问题按真实风险处理。

### 报告方式

- **不要**开公开 issue、discussion 或 PR 披露漏洞细节。
- 优先使用 GitHub 私密报告：
  https://github.com/baiwumm/vibe-kit/security/advisories/new
- 无法使用该入口时，发送邮件至 **me@baiwumm.com**，并说明私密报告入口不可用。

报告中请写清：受影响的组件（Gallery、校验/构建脚本、CI 工作流、某个模板 slug）、测试时的提交或日期、
复现步骤、你预期的危害，以及只用伪造数据的 PoC。请勿附带真实凭据、令牌或他人隐私信息。

### 范围

在范围内：Gallery 的注入与 XSS、构建脚本的路径穿越、CI 权限与产物投毒、模板构建时执行不可信
`package.json` 脚本、模板代码对访问者的 XSS/外链/隐藏统计、仓库中的密钥泄漏。

不在范围内：模板设计或文案问题、授权与来源争议（按 `docs/licensing.md` 处理）、仅影响你自己的第三方
依赖漏洞、需要已失陷的维护者账号才能成立的问题、缺失的安全响应头（可通过 `edgeone.json` 配置，请直接提 PR 建议）。

### 处理方式

本仓库没有版本化发布，修复只落在 `main` 与下一次 EdgeOne Makers 部署。维护者会确认收到、评估影响、准备修复，
并在修复可用或约定期满后发布 advisory；除非报告者要求匿名，否则会在 advisory 中致谢。

### 善意研究

欢迎善意安全研究，但不得访问或修改非你所有的数据、不得压测或对线上站点与 GitHub 基础设施造成压力、
不得社工或物理攻击、不得在修复前公开细节。遵守这些边界，维护者不会就研究行为本身追责。
