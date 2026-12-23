import { Resend } from "resend";
import type { AssessmentAnswers, LeadContact, ToolRecommendation } from "@scaliify/shared";
import { questionStepsFor } from "@scaliify/shared";
import { TOOL_FINDER_QUESTIONS } from "@/data/toolFinderQuestions";
import { describeConsent, escapeHtml, getEmailConfig } from "./email";

/** Contact fields as validated by leadContactSchema (last name and job title are optional). */
export type ToolFinderLead = Pick<LeadContact, "firstName" | "email" | "companyName"> &
  Partial<Pick<LeadContact, "lastName" | "jobTitle" | "phone" | "privacyConsent" | "newsletterOptIn" | "vendorSharingOptIn">>;

export interface AnswerLine {
  question: string;
  answer: string;
}

/** One answer in the wording the visitor saw ("" when the question was not answered). */
export function answerFor(answers: AssessmentAnswers, field: keyof AssessmentAnswers): string {
  const question = TOOL_FINDER_QUESTIONS.find((q) => q.field === field);
  const raw = answers[field];
  const ids = Array.isArray(raw) ? raw : raw ? [raw] : [];
  return ids.map((id) => question?.options.find((o) => o.id === id)?.title ?? id).join(", ");
}

/** The questions this visitor was asked (their goal's path), in the wording they saw. */
export function describeAnswers(answers: AssessmentAnswers): AnswerLine[] {
  const asked = questionStepsFor(answers.currentStatus);
  return TOOL_FINDER_QUESTIONS.filter((q) => asked.includes(q.step)).map((q) => ({
    question: q.title,
    answer: answerFor(answers, q.field) || "Not answered",
  }));
}

function goalLabel(answers: AssessmentAnswers): string {
  const goal = TOOL_FINDER_QUESTIONS.find((q) => q.field === "currentStatus");
  return goal?.options.find((o) => o.id === answers.currentStatus)?.title ?? "Tool Finder";
}

export function buildToolFinderEmail(
  lead: ToolFinderLead,
  answers: AssessmentAnswers,
  topRecommendations: ToolRecommendation[]
): { subject: string; html: string; text: string } {
  const fullName = `${lead.firstName ?? ""} ${lead.lastName ?? ""}`.trim() || "Website visitor";
  const subject = `[Tool Finder] ${fullName} – ${lead.companyName || "Unknown company"} (${goalLabel(answers)})`;
  const answerLines = describeAnswers(answers);

  const contactRows: [string, string][] = [
    ["Name", fullName],
    ["Email", lead.email],
    ["Company", lead.companyName],
    ["Job title", lead.jobTitle || "Not specified"],
    ["Phone", lead.phone || "Not specified"],
    ["Consent", describeConsent(lead)],
  ];

  const row = (label: string, value: string) => `
    <tr>
      <td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;font-size:13px;color:#64748b;width:38%;vertical-align:top;">${escapeHtml(label)}</td>
      <td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;font-size:14px;color:#0f172a;">${escapeHtml(value)}</td>
    </tr>`;

  const table = (rows: string) =>
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e2e8f0;border-radius:8px;margin-bottom:24px;">${rows}</table>`;

  const heading = (text: string) =>
    `<h3 style="margin:0 0 8px;font-size:13px;text-transform:uppercase;letter-spacing:.5px;color:#475569;">${escapeHtml(text)}</h3>`;

  const recRows = topRecommendations
    .map((r, i) => row(`#${i + 1} ${r.categoryLabel}`, `${r.name} – ${r.matchPercentage}% match`))
    .join("");

  const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>${escapeHtml(subject)}</title></head>
<body style="margin:0;padding:24px 12px;background:#f3f6f8;font-family:Arial,Helvetica,sans-serif;color:#1e293b;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:640px;margin:0 auto;background:#fff;border-radius:12px;overflow:hidden;">
    <tr><td style="background:#05434B;padding:24px 28px;border-bottom:3px solid #c99b24;">
      <div style="font-size:20px;font-weight:700;color:#fff;">New Tool Finder lead</div>
      <div style="font-size:13px;color:#a5c7cc;margin-top:4px;">${escapeHtml(fullName)} · ${escapeHtml(lead.companyName)}</div>
    </td></tr>
    <tr><td style="padding:28px;">
      ${heading("Contact")}${table(contactRows.map(([l, v]) => row(l, v)).join(""))}
      ${heading("Top recommendations shown")}${table(recRows || row("Recommendations", "None"))}
      ${heading("Assessment answers")}${table(answerLines.map((a) => row(a.question, a.answer)).join(""))}
      <a href="mailto:${escapeHtml(lead.email)}?subject=${encodeURIComponent("Your HR Tool Finder results")}" style="display:inline-block;background:#05434B;color:#fff;text-decoration:none;font-weight:600;font-size:14px;padding:12px 22px;border-radius:8px;">Reply to ${escapeHtml(lead.firstName || fullName)} &rarr;</a>
    </td></tr>
    <tr><td style="background:#f8fafc;padding:16px 28px;font-size:12px;color:#94a3b8;text-align:center;">Sent automatically by the Scaliify website Tool Finder.</td></tr>
  </table>
</body></html>`;

  const text = [
    "NEW TOOL FINDER LEAD",
    "",
    ...contactRows.map(([l, v]) => `${l}: ${v}`),
    "",
    "TOP RECOMMENDATIONS SHOWN",
    ...(topRecommendations.length
      ? topRecommendations.map((r, i) => `#${i + 1} ${r.name} (${r.categoryLabel}) – ${r.matchPercentage}% match`)
      : ["None"]),
    "",
    "ASSESSMENT ANSWERS",
    ...answerLines.map((a) => `${a.question}\n  ${a.answer}`),
  ].join("\n");

  return { subject, html, text };
}

/**
 * Emails the full Tool Finder submission (contact, answers, recommendations)
 * to the team inbox. Resolves `success: false` instead of throwing.
 */
export async function sendToolFinderNotificationEmail(
  lead: ToolFinderLead,
  answers: AssessmentAnswers,
  topRecommendations: ToolRecommendation[]
): Promise<{ success: boolean; id?: string; error?: string }> {
  const config = getEmailConfig();
  if (!config) return { success: false, error: "RESEND_API_KEY missing" };

  const { subject, html, text } = buildToolFinderEmail(lead, answers, topRecommendations);

  try {
    const response = await new Resend(config.apiKey).emails.send({
      from: config.fromEmail,
      to: config.recipients,
      replyTo: lead.email,
      subject,
      html,
      text,
    });
    if (response.error) {
      console.error("[Email] Tool Finder notification failed:", response.error.message);
      return { success: false, error: response.error.message };
    }
    return { success: true, id: response.data?.id };
  } catch (err: unknown) {
    console.error("[Email] Tool Finder notification threw:", err);
    return { success: false, error: err instanceof Error ? err.message : "Unknown error" };
  }
}
