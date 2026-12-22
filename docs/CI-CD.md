# CI/CD pipeline

Every change goes through the same eight stages before it reaches www.scaliify.com.

```mermaid
flowchart LR
  A["1 · Commit change<br/>pre-push hook:<br/>lint, type-check, unit tests"] --> B["2 · Trigger build<br/>push to main,<br/>pull request, manual"]
  B --> C["3 · Build<br/>install, lint, type-check,<br/>Next.js + backend build"]
  C --> D["4 · Notify build outcome<br/>job summary"]
  D --> E["5 · Run tests<br/>unit · end-to-end on the build<br/>· security audit · CodeQL"]
  E --> F["6 · Notify test outcome<br/>summary · PR comment<br/>· chat webhook"]
  F --> G["7 · Deliver to environment<br/>pull request → preview URL<br/>+ smoke test"]
  G --> H["8 · Deploy where necessary<br/>main → production after CI<br/>(+ approval) + smoke test"]
```

| Stage | Where | What runs | Fails when |
|---|---|---|---|
| 1 Commit change | `.githooks/pre-push` (installed by `npm install`) | lint, type-check, all unit tests | any check fails; the push is stopped |
| 2 Trigger build | `.github/workflows/ci.yml` | on every push to `main`, every pull request, or "Run workflow" | — |
| 3 Build | CI → **Build** | `npm ci`, lint, type-check (shared, backend, frontend), Next.js production build, backend build; the build is passed to the test stage | lint, type or build error |
| 4 Notify build outcome | CI → **Build** summary | pass/fail and build size in the run summary | — |
| 5 Run tests | CI → **Unit tests**, **End-to-end tests**, **Security audit**; `codeql.yml` | 131 unit tests (backend + frontend); 40 Playwright tests on desktop and mobile Chrome against the production build; `npm audit` (critical), committed-secret scan; CodeQL code scanning | any test fails, a critical advisory, a secret in the code |
| 6 Notify test outcome | CI → **Notify pipeline outcome** | results table in the run summary and on the pull request; optional chat message (Slack, Teams, Google Chat) | any earlier stage failed |
| 7 Deliver build to environment | `.github/workflows/deploy.yml` → **Deliver preview build** | pull request → Vercel preview deployment, smoke-tested, link posted on the pull request | preview build or smoke test fails |
| 8 Deploy where necessary | `deploy.yml` → **Deploy to production**; `smoke-test.yml` | `main` → production only after CI passed (optionally after an approval), then the smoke test and a notification | deploy or smoke test fails (roll back: see below) |

Dependabot opens weekly dependency-update pull requests (`.github/dependabot.yml`); each runs the whole pipeline.

## Running the checks locally

```bash
npm run verify     # lint + type-check + unit tests + production build
npm run test:e2e   # Playwright end-to-end tests (first time: npx playwright install chromium)
```

The pre-push hook runs lint, type-check and unit tests automatically. Skip it once in an emergency with `git push --no-verify` (CI still runs everything).

## One-time setup (repository admin)

What works today without any setup: stages 1–6, CodeQL, Dependabot, and the smoke test after every production deployment. Vercel's Git integration still deploys on every push, so production does not yet wait for CI. To gate it:

### 1. Protect `main`
GitHub → Settings → Branches → add a rule for `main`:
- Require a pull request before merging
- Require these status checks: **Build**, **Unit tests**, **End-to-end tests**, **Security audit**

### 2. Gate production deploys on CI (pick one)

**Option A: keep Vercel's Git integration (simplest).**
Vercel → Project → Settings → Deployment Checks → add the CI checks above. Vercel builds every push but promotes it to production only once CI is green.

**Option B: deploy from GitHub Actions (stages 7–8 as written).**
1. Create a token at vercel.com/account/tokens.
2. GitHub → Settings → Secrets and variables → Actions:
   - Secrets: `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` (both IDs are in `.vercel/project.json` after `vercel link`).
   - Variable: `DEPLOY_VIA_ACTIONS` = `true`
3. Stop Vercel deploying by itself: Vercel → Project → Settings → Git → Ignored Build Step → "Don't build anything" (or `"git": { "deploymentEnabled": false }` in `vercel.json`).
4. Optional approval gate: GitHub → Settings → Environments → **Production** → Required reviewers.

### 3. Chat notifications (optional)
Add a repository secret `CI_NOTIFY_WEBHOOK` with a Slack, Microsoft Teams or Google Chat incoming-webhook URL. You then get a message for every run on `main`, every failure, every production deploy, and every failed smoke test.

## Rolling back
- Vercel dashboard → Deployments → pick the last good deployment → **Instant Rollback**, or
- with option B: Actions → **Deploy** → Run workflow → enter the commit or tag to deploy.

## Production environment variables (Vercel)

| Variable | Needed for |
|---|---|
| `RESEND_API_KEY` | Every form: contact, Let's Talk, Tool Finder, newsletter, guides. Without it, forms show an error instead of capturing the lead. |
| `NOTIFICATION_EMAIL` | Who receives leads (comma-separated). Defaults to `info@scaliify.com`. |
| `RESEND_FROM_EMAIL` | Sender address (must be a verified Resend domain). |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Rate limiting. Without them the form endpoints are not rate-limited (a warning is logged). |
| `BACKEND_URL` | Optional. Only if the Express backend is deployed; otherwise leave unset. |

## What the smoke test checks
`scripts/ci/smoke-test.sh <url>` requests `/en`, `/de`, the Tool Finder (EN and DE), contact, Let's Talk, partnerships, privacy, `sitemap.xml` and `robots.txt` (all must return 200), sends an empty body to the three form endpoints (must be rejected with 422, so no lead or email is ever created), and fails if `robots.txt` blocks `/_next/`.
