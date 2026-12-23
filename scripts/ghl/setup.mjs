// One-time GoHighLevel setup: `npm run ghl:setup` (see docs/GHL-SETUP.md).
//
// Reads frontend/.env.local, then:
//   1. checks the Private Integration token and Location ID work,
//   2. creates the "Scaliify website" folder and every custom field the website
//      writes (frontend/src/lib/ghl/custom-fields.json) that does not exist yet,
//   3. finds the "Tool Finder leads" pipeline + "New lead" stage and Sarah's user,
//   4. appends the IDs it found (and a newsletter signing secret) to
//      frontend/.env.local, never overwriting a value that is already there.
// Safe to run again: existing fields and values are left alone. The token is
// never printed.
import { appendFileSync, readFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
// Imported as a module (not read from disk at run time) so the field
// definitions are part of the script itself.
import definitions from "../../frontend/src/lib/ghl/custom-fields.json" with { type: "json" };

const ENV_PATH = "frontend/.env.local";
const API = "https://services.leadconnectorhq.com";
const PIPELINE_NAME = "tool finder leads";
const STAGE_NAME = "new lead";

const fail = (message) => {
  console.error(`\n✖ ${message}\n`);
  process.exit(1);
};

// Read once, without checking first (no gap between a check and the read).
let envText = "";
try {
  envText = readFileSync(ENV_PATH, "utf8");
} catch {
  fail(`${ENV_PATH} not found. Create it with the values from docs/GHL-SETUP.md, step 7.`);
}
const env = Object.fromEntries(
  envText
    .split(/\r?\n/)
    .map((line) => line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/))
    .filter(Boolean)
    .map(([, key, value]) => [key, value.replace(/^["']|["']$/g, "")])
);

const token = env.GHL_PRIVATE_TOKEN;
const locationId = env.GHL_LOCATION_ID;
if (!token) fail("GHL_PRIVATE_TOKEN is missing in frontend/.env.local (step 3 of the guide).");
if (!locationId) fail("GHL_LOCATION_ID is missing in frontend/.env.local (step 2 of the guide).");

async function ghl(method, path, body) {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      Version: "v4",
      Accept: "application/json",
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, data };
}

const explain = (res, scope) =>
  res.status === 401 || res.status === 403
    ? `GHL refused (${res.status}). Check the token is pasted completely, belongs to this sub-account, and has the "${scope}" scope.`
    : `GHL answered ${res.status}: ${JSON.stringify(res.data?.message ?? res.data).slice(0, 200)}`;

console.log("\nScaliify → GoHighLevel setup\n");

// 1. Token + location
const location = await ghl("GET", `/locations/${locationId}`);
if (!location.ok) fail(`Cannot read the sub-account. ${explain(location, "locations.readonly")}`);
const loc = location.data.location ?? location.data;
console.log(`✔ Connected to sub-account "${loc.name ?? locationId}"`);

// 2. Custom fields
const { folder: folderName, fields } = definitions;
const existing = await ghl("GET", "/custom-fields/?objectKey=contact&limit=1000");
if (!existing.ok) fail(`Cannot list custom fields. ${explain(existing, "locations/customFields.readonly")}`);
const existingFields = existing.data.customFields ?? [];
const existingKeys = new Set(existingFields.map((f) => String(f.fieldKey ?? "").replace(/^contact\./, "")));

// Reuse the folder if it is already there, otherwise create it.
let folderId = existingFields.find((f) => f.documentType === "FOLDER" && f.name === folderName)?.id;
if (!folderId) {
  const folder = await ghl("POST", "/custom-fields/", { objectKey: "contact", documentType: "FOLDER", name: folderName });
  folderId = folder.data?.field?.id ?? folder.data?.id ?? folder.data?.customField?.id;
  if (!folder.ok || !folderId) fail(`Cannot create the "${folderName}" field folder. ${explain(folder, "locations/customFields.write")}`);
}

let created = 0;
for (const field of fields) {
  if (existingKeys.has(field.key)) continue;
  const res = await ghl("POST", "/custom-fields/", {
    objectKey: "contact",
    name: field.name,
    fieldKey: `contact.${field.key}`,
    dataType: field.dataType,
    parentId: folderId,
    showInForms: false,
  });
  if (!res.ok) fail(`Cannot create field "${field.name}". ${explain(res, "locations/customFields.write")}`);
  created++;
}
console.log(`✔ Custom fields: ${created} created, ${fields.length - created} already there (folder "${folderName}")`);

// 3. Pipeline, stage, Sarah's user
const found = {};
const pipelines = await ghl("GET", "/opportunities/pipelines");
if (!pipelines.ok) {
  console.warn(`! Could not list pipelines (${explain(pipelines, "opportunities.readonly")}). Opportunities will be skipped.`);
} else {
  const pipeline = (pipelines.data.pipelines ?? []).find((p) => String(p.name).trim().toLowerCase() === PIPELINE_NAME);
  if (!pipeline) {
    console.warn(`! No pipeline named "Tool Finder leads" yet (guide step 5). Opportunities will be skipped until it exists.`);
  } else {
    found.GHL_PIPELINE_ID = pipeline.id;
    const stage = (pipeline.stages ?? []).find((s) => String(s.name).trim().toLowerCase() === STAGE_NAME) ?? pipeline.stages?.[0];
    if (stage) found.GHL_PIPELINE_STAGE_ID = stage.id;
    console.log(`✔ Pipeline "${pipeline.name}", stage "${stage?.name ?? "—"}"`);
  }
}

if (env.GHL_ASSIGNEE_EMAIL) {
  const companyId = loc.companyId;
  const users = await ghl(
    "GET",
    `/users/search?companyId=${encodeURIComponent(companyId ?? "")}&locationId=${encodeURIComponent(locationId)}&query=${encodeURIComponent(env.GHL_ASSIGNEE_EMAIL)}`
  );
  const user = (users.data?.users ?? []).find((u) => String(u.email).toLowerCase() === env.GHL_ASSIGNEE_EMAIL.toLowerCase());
  if (user) {
    found.GHL_ASSIGNEE_USER_ID = user.id;
    console.log(`✔ Follow-up tasks will be assigned to ${user.name ?? user.email}`);
  } else {
    console.warn(`! No GHL user with the email in GHL_ASSIGNEE_EMAIL (${users.ok ? "not found" : explain(users, "users.readonly")}). Tasks will be skipped.`);
  }
} else {
  console.warn("! GHL_ASSIGNEE_EMAIL not set: follow-up tasks will not be created (guide step 6).");
}

if (!env.NEWSLETTER_SIGNING_SECRET) found.NEWSLETTER_SIGNING_SECRET = randomBytes(32).toString("hex");
if (!env.GHL_EMAIL_FROM) console.warn("! GHL_EMAIL_FROM not set: GHL will use the sub-account's default sender.");

// 4. Write what was found
const additions = Object.entries(found).filter(([key]) => !env[key]);
if (additions.length) {
  appendFileSync(ENV_PATH, `\n# Added by npm run ghl:setup (${new Date().toISOString().slice(0, 10)})\n${additions.map(([k, v]) => `${k}=${v}`).join("\n")}\n`);
  console.log(`✔ Added to ${ENV_PATH}: ${additions.map(([k]) => k).join(", ")}`);
} else {
  console.log(`✔ ${ENV_PATH} already has every value`);
}

console.log("\nDone. Restart the dev server so it picks up the new values.\n");
