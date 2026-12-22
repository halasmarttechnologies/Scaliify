# CI/CD pipeline

```
commit → push / pull request
        │
        ▼
  CI (.github/workflows/ci.yml)
  ├─ quality:  lint · type-check (shared, backend, frontend) · unit tests
  ├─ security: npm audit (critical = fail) · committed-secret scan
  └─ build:    Next.js production build · backend build   (needs both above)
        │  passes on main
        ▼
  Deploy (.github/workflows/deploy.yml)      ← off until switched on (below)
        │  Vercel production deployment
        ▼
  Smoke test (.github/workflows/smoke-test.yml)
     key pages + sitemap/robots return 200, form endpoints reject bad input
```

Run the same checks locally before pushing:

```bash
npm run verify        # lint + type-check + unit tests + production build
```

## One-time setup (repository admin)

### 1. Protect `main`
GitHub → Settings → Branches → add a rule for `main`:
- Require a pull request before merging
- Require status checks to pass: **Lint, type-check & unit tests**, **Dependency & secret audit**, **Production build**

With this, nothing reaches `main` (and therefore production) without passing CI.

### 2. Gate production deploys on CI (pick one)

**Option A: keep Vercel's Git integration (simplest).**
Vercel → Project → Settings → Deployment Checks → add the three CI checks above.
Vercel then builds every push but only promotes it to production once CI is green.

**Option B: deploy from GitHub Actions.**
1. Create a token at vercel.com/account/tokens.
2. GitHub → Settings → Secrets and variables → Actions:
   - Secrets: `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` (both IDs are in `.vercel/project.json` after `vercel link`, or in Vercel project settings).
   - Variable: `DEPLOY_VIA_ACTIONS` = `true`
3. Stop Vercel deploying `main` by itself, so production is only deployed by the workflow:
   Vercel → Project → Settings → Git → Ignored Build Step → "Don't build anything" for production,
   or add `"git": { "deploymentEnabled": { "main": false } }` to `vercel.json`.

Until step 2 is done the deploy workflow is skipped, and Vercel keeps deploying as it does today.

## Production environment variables (Vercel)

| Variable | Needed for |
|---|---|
| `RESEND_API_KEY` | Every form: contact, Let's Talk, Tool Finder, newsletter, guides. Without it, forms show an error instead of capturing the lead. |
| `NOTIFICATION_EMAIL` | Who receives leads (comma-separated). Defaults to `info@scaliify.com`. |
| `RESEND_FROM_EMAIL` | Sender address (must be a verified Resend domain). |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Rate limiting. Without them the form endpoints are not rate-limited (a warning is logged). |
| `BACKEND_URL` | Optional. Only if the Express backend is deployed; otherwise leave unset. |

## What the smoke test checks
After every successful production deployment it requests `/en`, `/de`, the Tool Finder, contact, Let's Talk, partnerships, privacy, `sitemap.xml` and `robots.txt` (all must return 200), sends an empty body to the three form endpoints (must be rejected with 422, so no fake lead is created), and fails if `robots.txt` blocks `/_next/`. It can also be run by hand from the Actions tab.
