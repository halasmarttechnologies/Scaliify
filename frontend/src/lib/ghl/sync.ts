import type { AssessmentAnswers, RecommendationEngineOutput } from "@scaliify/shared";
import { goalCategory } from "@scaliify/shared";
import { answerFor, describeAnswers } from "@/lib/toolFinderEmail";
import { ghlRequest, getGhlConfig, type GhlConfig } from "./client";
import {
  buildNewsletterConfirmEmail,
  buildPartnerApplicationEmail,
  buildResultsEmail,
  type EmailLocale,
} from "./emails";
import { canSignNewsletterLinks, signContactId } from "./newsletterToken";
import fieldDefinitions from "./custom-fields.json";

/** Which website form a lead came from. Each becomes a GHL tag and the contact's source. */
export type LeadForm =
  | "tool_finder"
  | "contact"
  | "lets_talk"
  | "consultation"
  | "guide_request"
  | "template_request"
  | "partnership"
  | "newsletter"
  | "other";

const FORM_LABEL: Record<LeadForm, string> = {
  tool_finder: "Tool Finder",
  contact: "Contact form",
  lets_talk: "Let's Talk",
  consultation: "Consultation booking",
  guide_request: "48h guide request",
  template_request: "Template request",
  partnership: "Partnership application",
  newsletter: "Newsletter signup",
  other: "Website form",
};

/** Maps the `source` the forms already send onto a lead form. */
export function leadFormFromSource(source?: string): LeadForm {
  const s = (source ?? "").toLowerCase();
  if (s.includes("tool_finder")) return "tool_finder";
  if (s.includes("contact")) return "contact";
  if (s.includes("lets_talk")) return "lets_talk";
  if (s.includes("guide")) return "guide_request";
  if (s.includes("template")) return "template_request";
  if (s.includes("partnership")) return "partnership";
  if (s.includes("newsletter")) return "newsletter";
  if (s.includes("consult") || s.includes("call") || s.includes("audit")) return "consultation";
  return "other";
}

export interface SyncLead {
  firstName: string;
  lastName?: string;
  email: string;
  companyName?: string;
  jobTitle?: string;
  phone?: string;
  comments?: string;
  privacyConsent?: boolean;
  newsletterOptIn?: boolean;
  vendorSharingOptIn?: boolean;
  locale?: string;
}

export interface SyncInput {
  form: LeadForm;
  lead: SyncLead;
  toolFinder?: { answers: AssessmentAnswers; result: RecommendationEngineOutput };
  /** Site origin for links in emails (e.g. https://www.scaliify.com or http://localhost:3000). */
  origin: string;
}

export interface SyncResult {
  status: "skipped" | "synced" | "failed";
  contactId?: string;
  /** Steps after the contact that did not work (the lead itself is captured). */
  warnings: string[];
}

const CATEGORY_LABEL = { hris: "HRIS", recruiting: "Recruiting (ATS)", performance: "Performance" } as const;
/**
 * Public sender for emails GHL sends to leads. access@ is a private login
 * address and must never be used here; GHL_EMAIL_FROM can override this.
 */
export const DEFAULT_EMAIL_FROM = "info@scaliify.com";
const FIELD_CACHE_MS = 10 * 60 * 1000;
let fieldCache: { at: number; ids: Map<string, string> } | null = null;

/** Custom field key → GHL id for the fields created by `npm run ghl:setup` (cached for 10 minutes). */
async function contactFieldIds(config: GhlConfig): Promise<Map<string, string>> {
  if (fieldCache && Date.now() - fieldCache.at < FIELD_CACHE_MS) return fieldCache.ids;
  const res = await ghlRequest<{ customFields?: { id: string; fieldKey?: string }[] }>(
    config,
    "GET",
    `/locations/${encodeURIComponent(config.locationId)}/customFields?model=contact`
  );
  const ids = new Map<string, string>();
  for (const field of res.data?.customFields ?? []) {
    if (field.fieldKey) ids.set(field.fieldKey.replace(/^contact\./, ""), field.id);
  }
  if (res.ok) fieldCache = { at: Date.now(), ids };
  return ids;
}

/** For tests: forget cached field ids. */
export function resetGhlFieldCache() {
  fieldCache = null;
}

function fieldValues(input: SyncInput, now: string): Record<string, string> {
  const { lead, form, toolFinder } = input;
  const values: Record<string, string> = {
    website_form: FORM_LABEL[form],
    website_language: lead.locale === "de" ? "German" : "English",
    consent_privacy_at: lead.privacyConsent ? now : "",
    consent_newsletter: lead.newsletterOptIn || form === "newsletter" ? "Requested, awaiting confirmation" : "",
  };
  if (lead.comments) values.website_message = lead.comments;
  if (lead.vendorSharingOptIn !== undefined) values.consent_vendor_sharing = lead.vendorSharingOptIn ? "Yes" : "No";

  if (toolFinder) {
    const { answers, result } = toolFinder;
    Object.assign(values, {
      tool_finder_goal: answerFor(answers, "currentStatus"),
      tool_finder_category: CATEGORY_LABEL[goalCategory(answers.currentStatus)],
      tool_finder_company_size: answerFor(answers, "companySize"),
      tool_finder_regions: answerFor(answers, "regions"),
      tool_finder_core_hr_needs: answerFor(answers, "coreHrNeeds"),
      tool_finder_payroll: answerFor(answers, "payrollModel"),
      tool_finder_recruiting_needs: answerFor(answers, "recruitingNeeds"),
      tool_finder_performance_needs: answerFor(answers, "performanceNeeds"),
      tool_finder_time_needs: answerFor(answers, "timeAttendanceNeeds"),
      tool_finder_integrations: answerFor(answers, "integrations"),
      tool_finder_recommendations: result.topRecommendations
        .map((rec, i) => `${i + 1}. ${rec.name} (${rec.categoryLabel}, ${rec.matchPercentage}%)`)
        .join("\n"),
      tool_finder_submitted_at: now,
    });
  }
  return values;
}

function tagsFor(input: SyncInput): string[] {
  const tags = ["website-lead", FORM_LABEL[input.form].toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")];
  if (input.toolFinder) tags.push(`tool-finder-${goalCategory(input.toolFinder.answers.currentStatus)}`);
  if (input.lead.newsletterOptIn || input.form === "newsletter") tags.push("newsletter-pending");
  if (input.lead.vendorSharingOptIn) tags.push("vendor-sharing-ok");
  return tags;
}

function noteBody(input: SyncInput): string | null {
  const { toolFinder, lead, form } = input;
  if (toolFinder) {
    const answers = describeAnswers(toolFinder.answers).map((a) => `• ${a.question}\n  ${a.answer}`).join("\n");
    const recs = toolFinder.result.topRecommendations
      .map((rec, i) => `${i + 1}. ${rec.name} — ${rec.matchPercentage}% (${rec.whyRecommended})`)
      .join("\n");
    const also = toolFinder.result.secondaryRecommendations.map((rec) => rec.name).join(", ");
    return `HR Tool Finder assessment\n\nTop recommendations:\n${recs}${also ? `\n\nAlso suggested: ${also}` : ""}\n\nAnswers:\n${answers}`;
  }
  if (lead.comments) return `${FORM_LABEL[form]}\n\n${lead.comments}`;
  return null;
}

function taskBody(input: SyncInput): string {
  if (input.toolFinder) {
    return `Top pick: ${input.toolFinder.result.topRecommendations[0]?.name ?? "—"}. See the note for all answers.`;
  }
  if (input.form === "partnership") {
    const track = input.lead.jobTitle ? ` (${input.lead.jobTitle})` : "";
    return `New partnership application${track}. The applicant was told we respond within 48 hours. See the note for details.`;
  }
  return `New ${FORM_LABEL[input.form].toLowerCase()} lead from the website.`;
}

/** Next working day, 10:00 UTC (follow-up task due date). */
function nextWorkingDay(from = new Date()): string {
  const due = new Date(from);
  do {
    due.setUTCDate(due.getUTCDate() + 1);
  } while (due.getUTCDay() === 0 || due.getUTCDay() === 6);
  due.setUTCHours(10, 0, 0, 0);
  return due.toISOString();
}

function consultationUrl(origin: string, locale: EmailLocale): string {
  return process.env.NEXT_PUBLIC_CONSULTATION_URL?.trim() || `${origin}/${locale}/lets-talk`;
}

async function upsertContact(config: GhlConfig, input: SyncInput, customFields: { id: string; fieldValue: string }[]) {
  const { lead, form } = input;
  const body: Record<string, unknown> = {
    locationId: config.locationId,
    firstName: lead.firstName,
    lastName: lead.lastName || undefined,
    email: lead.email,
    phone: lead.phone || undefined,
    companyName: lead.companyName || undefined,
    source: `Website – ${FORM_LABEL[form]}`,
    customFields,
    // No `tags` here: on an existing contact, upsert would replace all of its tags.
  };
  let res = await ghlRequest<{ contact?: { id: string } }>(config, "POST", "/contacts/upsert", body);
  if (!res.ok && body.phone && (res.status === 400 || res.status === 422)) {
    // GHL rejects some phone formats; the contact matters more than the number.
    res = await ghlRequest<{ contact?: { id: string } }>(config, "POST", "/contacts/upsert", {
      ...body,
      phone: undefined,
      customFields: [...customFields],
    });
  }
  return res;
}

/**
 * Creates or updates the GHL contact for a website lead, then (in parallel)
 * tags it, adds a note, a follow-up task for Sarah, an opportunity, and the
 * results / partner-reply / newsletter-confirmation emails. Only the contact decides success;
 * every later step is best effort and reported as a warning.
 */
export async function syncLeadToGhl(input: SyncInput): Promise<SyncResult> {
  const config = getGhlConfig();
  if (!config) return { status: "skipped", warnings: [] };

  const now = new Date().toISOString();
  const locale: EmailLocale = input.lead.locale === "de" ? "de" : "en";
  const ids = await contactFieldIds(config);
  const customFields = Object.entries(fieldValues(input, now))
    .filter(([key, value]) => value !== "" && ids.has(key))
    .map(([key, value]) => ({ id: ids.get(key)!, fieldValue: value }));

  const upsert = await upsertContact(config, input, customFields);
  const contactId = upsert.data?.contact?.id;
  if (!upsert.ok || !contactId) return { status: "failed", warnings: [`contact: ${upsert.error ?? "no id"}`] };

  const assignee = process.env.GHL_ASSIGNEE_USER_ID?.trim();
  const emailFrom = process.env.GHL_EMAIL_FROM?.trim() || DEFAULT_EMAIL_FROM;
  const steps: Record<string, Promise<{ ok: boolean; status: number; error?: string; data?: unknown }>> = {};

  steps.tags = ghlRequest(config, "POST", `/contacts/${contactId}/tags`, { tags: tagsFor(input) });

  const note = noteBody(input);
  if (note) {
    // The note's first line is its title (the contact notes endpoint has no title field).
    steps.note = ghlRequest(config, "POST", `/contacts/${contactId}/notes`, { body: note });
  }

  const name = [input.lead.firstName, input.lead.lastName].filter(Boolean).join(" ");
  if (assignee && input.form !== "newsletter") {
    steps.task = ghlRequest(config, "POST", `/contacts/${contactId}/tasks`, {
      title: `Follow up: ${FORM_LABEL[input.form]} – ${name}${input.lead.companyName ? ` (${input.lead.companyName})` : ""}`,
      body: taskBody(input),
      dueDate: nextWorkingDay(),
      completed: false,
      assignedTo: assignee,
    });
  }

  const pipelineId = process.env.GHL_PIPELINE_ID?.trim();
  if (input.toolFinder && pipelineId) {
    const category = CATEGORY_LABEL[goalCategory(input.toolFinder.answers.currentStatus)];
    steps.opportunity = ghlRequest<{ code?: string }>(config, "POST", "/opportunities/", {
      locationId: config.locationId,
      pipelineId,
      pipelineStageId: process.env.GHL_PIPELINE_STAGE_ID?.trim() || undefined,
      name: `${input.lead.companyName || name} – Tool Finder (${category})`,
      status: "open",
      contactId,
      assignedTo: assignee || undefined,
      source: "Website – Tool Finder",
    }).then((res) =>
      // One opportunity per contact and pipeline: a returning lead already has one.
      !res.ok && JSON.stringify(res.data ?? "").includes("OPPORTUNITY_NO_DUPLICATE") ? { ...res, ok: true } : res
    );
  }

  if (input.toolFinder && process.env.GHL_SEND_RESULTS_EMAIL !== "false") {
    const email = buildResultsEmail({
      firstName: input.lead.firstName,
      locale,
      top: input.toolFinder.result.topRecommendations,
      secondary: input.toolFinder.result.secondaryRecommendations,
      consultationUrl: consultationUrl(input.origin, locale),
    });
    steps.resultsEmail = ghlRequest(config, "POST", "/conversations/messages", {
      type: "Email",
      contactId,
      subject: email.subject,
      html: email.html,
      emailFrom,
    });
  }

  if (input.form === "partnership") {
    const email = buildPartnerApplicationEmail({ firstName: input.lead.firstName, locale });
    steps.partnerReplyEmail = ghlRequest(config, "POST", "/conversations/messages", {
      type: "Email",
      contactId,
      subject: email.subject,
      html: email.html,
      emailFrom,
    });
  }

  if ((input.lead.newsletterOptIn || input.form === "newsletter") && canSignNewsletterLinks()) {
    const confirmUrl = `${input.origin}/api/newsletter/confirm?c=${encodeURIComponent(contactId)}&l=${locale}&s=${signContactId(contactId)}`;
    const email = buildNewsletterConfirmEmail({ firstName: input.lead.firstName, locale, confirmUrl });
    steps.newsletterEmail = ghlRequest(config, "POST", "/conversations/messages", {
      type: "Email",
      contactId,
      subject: email.subject,
      html: email.html,
      emailFrom,
    });
  }

  const names = Object.keys(steps);
  const results = await Promise.all(Object.values(steps));
  const warnings = results
    .map((res, i) => (res.ok ? null : `${names[i]}: ${res.error ?? `HTTP ${res.status}`}`))
    .filter((w): w is string => w !== null);

  return { status: "synced", contactId, warnings };
}

/** Marks a newsletter subscription as confirmed (double opt-in link clicked). */
export async function confirmNewsletter(contactId: string): Promise<boolean> {
  const config = getGhlConfig();
  if (!config) return false;
  const ids = await contactFieldIds(config);
  const field = ids.get("consent_newsletter");
  const [added, , updated] = await Promise.all([
    ghlRequest(config, "POST", `/contacts/${contactId}/tags`, { tags: ["newsletter-confirmed"] }),
    ghlRequest(config, "DELETE", `/contacts/${contactId}/tags`, { tags: ["newsletter-pending"] }),
    field
      ? ghlRequest(config, "PUT", `/contacts/${contactId}`, {
          customFields: [{ id: field, fieldValue: `Confirmed ${new Date().toISOString()}` }],
        })
      : Promise.resolve({ ok: true, status: 200 }),
  ]);
  return added.ok && updated.ok;
}

export { fieldDefinitions };
