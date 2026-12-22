// Points git at the repo's .githooks folder (runs on `npm install`).
// Does nothing on CI, on Vercel, or outside a git checkout, so installs there
// can never fail because of it.
import { execSync } from "node:child_process";
import { existsSync } from "node:fs";

if (process.env.CI || process.env.VERCEL || !existsSync(".git")) process.exit(0);

try {
  execSync("git config core.hooksPath .githooks", { stdio: "ignore" });
  console.log("git hooks installed (.githooks/pre-push runs lint, type-check and unit tests)");
} catch {
  // git not available: hooks are optional, CI still enforces the same checks
}
