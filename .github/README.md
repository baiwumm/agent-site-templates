# GitHub configuration

- `workflows/ci.yml` — validates every template and builds the gallery on pushes and pull requests.
- `workflows/pages.yml` — builds `_site/` on `main` and deploys it to GitHub Pages.
- `ISSUE_TEMPLATE/template-idea.yml` — the issue form for proposing a new template.
- `PULL_REQUEST_TEMPLATE.md` — the PR checklist a template must pass.

Before the first deployment, set **Settings → Pages → Source** to **GitHub Actions**
(one-time, since `configure-pages` needs a personal access token to enable Pages
automatically). After that, every push to `main` publishes the gallery.
