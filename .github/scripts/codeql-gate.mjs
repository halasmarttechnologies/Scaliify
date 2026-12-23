// Reads the SARIF files CodeQL wrote and fails on security findings.
//
// The repository is private without GitHub Code Security, so results cannot be
// uploaded to the Security tab. The workflow keeps them as an artifact instead,
// and this script turns them into annotations: security findings fail the job,
// code-quality findings are shown as warnings only.
//
// Usage: node .github/scripts/codeql-gate.mjs <directory with .sarif files>
import { appendFileSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const dir = process.argv[2] ?? "sarif-results";
const findings = [];

for (const name of readdirSync(dir).filter((f) => f.endsWith(".sarif"))) {
  const sarif = JSON.parse(readFileSync(join(dir, name), "utf8"));
  for (const run of sarif.runs ?? []) {
    const rules = new Map();
    for (const component of [run.tool?.driver, ...(run.tool?.extensions ?? [])]) {
      for (const rule of component?.rules ?? []) rules.set(rule.id, rule);
    }
    for (const result of run.results ?? []) {
      if (result.suppressions?.length) continue;
      const rule = rules.get(result.ruleId ?? result.rule?.id);
      const location = result.locations?.[0]?.physicalLocation;
      findings.push({
        rule: result.ruleId ?? result.rule?.id ?? "unknown",
        security: (rule?.properties?.tags ?? []).includes("security"),
        severity: rule?.properties?.["security-severity"],
        file: location?.artifactLocation?.uri ?? "unknown",
        line: location?.region?.startLine ?? 1,
        message: (result.message?.text ?? "").replace(/\s+/g, " ").trim(),
      });
    }
  }
}

const escape = (text) => String(text).replace(/%/g, "%25").replace(/\r/g, "%0D").replace(/\n/g, "%0A");
for (const f of findings) {
  const level = f.security ? "error" : "warning";
  const title = `${f.rule}${f.severity ? ` (severity ${f.severity})` : ""}`;
  console.log(`::${level} file=${f.file},line=${f.line},title=${escape(title)}::${escape(f.message)}`);
}

const security = findings.filter((f) => f.security).length;
const quality = findings.length - security;
const summary = `### CodeQL\n\n${security} security finding(s), ${quality} code-quality note(s). Full report: the **codeql-sarif** artifact of this run.\n`;
console.log(summary);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary);

process.exit(security > 0 ? 1 : 0);
