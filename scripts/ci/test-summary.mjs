// Turns JUnit XML reports into a Markdown table for the GitHub job summary
// ("notify of test outcome"). Usage: node scripts/ci/test-summary.mjs "<title>" <report.xml>...
// Missing files are reported, not fatal, so the summary still prints when a
// suite crashed before writing its report.
import { appendFileSync, existsSync, readFileSync } from "node:fs";

const [title, ...files] = process.argv.slice(2);
const count = (xml, re) => (xml.match(re) || []).length;

const rows = files.map((file) => {
  if (!existsSync(file)) return { file, missing: true };
  const xml = readFileSync(file, "utf8");
  const total = count(xml, /<testcase\b/g);
  const failed = count(xml, /<failure\b/g) + count(xml, /<error\b/g);
  const skipped = count(xml, /<skipped\b/g);
  return { file, total, failed, skipped, passed: total - failed - skipped };
});

const lines = [`### ${title}`, "", "| Report | Passed | Failed | Skipped |", "| --- | ---: | ---: | ---: |"];
for (const r of rows) {
  lines.push(r.missing ? `| \`${r.file}\` | – | report missing | – |` : `| \`${r.file}\` | ${r.passed} | ${r.failed} | ${r.skipped} |`);
}
const failed = rows.some((r) => r.missing || r.failed > 0);
lines.push("", failed ? "**Result: failing tests — see the job log.**" : "**Result: all tests passed.**", "");

const out = lines.join("\n");
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, out + "\n");
console.log(out);
