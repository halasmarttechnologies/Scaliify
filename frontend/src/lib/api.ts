export type { AssessmentAnswers, LeadContact, ToolRecommendation, ToolFinderResponse } from "@scaliify/shared";
import type { AssessmentAnswers, LeadContact, ToolFinderResponse } from "@scaliify/shared";

/**
 * All API calls go through Next.js server-side proxy routes (/api/proxy/*).
 * This ensures the real backend URL is NEVER exposed in client JavaScript
 * bundles or visible in browser DevTools.
 */
const API_BASE = "/api/proxy";

/** Language of the page the form is on (<html lang>), sent so emails to the visitor match it. */
function pageLocale(): "en" | "de" {
  return typeof document !== "undefined" && document.documentElement.lang === "de" ? "de" : "en";
}

export function isSafeHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch (e) {
    console.warn("isSafeHttpUrl: malformed URL rejected:", url, e);
    return false;
  }
}

/** Picks the most useful message from an API error body (first field error, then the general error). */
function apiErrorMessage(body: { error?: string; message?: string; fields?: Record<string, string[]> } | null, status: number): string {
  const firstFieldError = body?.fields ? Object.values(body.fields).flat()[0] : undefined;
  return firstFieldError || body?.error || body?.message || `Request failed (${status})`;
}

/** `validationError` is true when the API rejected the input (422), so its message is field-specific. */
export type ToolFinderSubmitResult = ToolFinderResponse & { validationError?: boolean };

export async function submitToolFinderAssessment(
  answers: AssessmentAnswers,
  lead: LeadContact
): Promise<ToolFinderSubmitResult> {
  try {
    const response = await fetch(`${API_BASE}/assess`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ answers, lead: { ...lead, locale: pageLocale() } }),
    });
    const body = await response.json().catch(() => null);

    if (response.ok && body?.success && body.data) {
      return body as ToolFinderResponse;
    }
    return {
      success: false,
      validationError: response.status === 422,
      error: body
        ? apiErrorMessage(body, response.status)
        : "We could not submit your assessment right now. Please try again in a moment.",
    };
  } catch {
    return { success: false, error: "Network error. Please check your connection and try again." };
  }
}

export interface SubmissionFetchResult {
  /** LOCAL_ONLY: the result was never stored server-side; keep the browser cache. */
  status: "SUCCESS" | "NOT_FOUND" | "NETWORK_ERROR" | "LOCAL_ONLY";
  data?: NonNullable<ToolFinderResponse["data"]>;
}

export async function fetchToolFinderSubmissionResult(
  submissionId: string
): Promise<SubmissionFetchResult> {
  if (!submissionId || typeof submissionId !== "string") {
    return { status: "NOT_FOUND" };
  }

  if (submissionId.startsWith("local_")) {
    return { status: "LOCAL_ONLY" };
  }

  try {
    const response = await fetch(`${API_BASE}/submissions/${encodeURIComponent(submissionId)}`, {
      method: "GET",
      headers: { Accept: "application/json" },
    });

    if (response.status === 404) {
      return { status: "NOT_FOUND" };
    }

    if (response.ok) {
      const result: ToolFinderResponse = await response.json();
      if (result && result.success && result.data) {
        return { status: "SUCCESS", data: result.data };
      }
    }

    return { status: "NETWORK_ERROR" };
  } catch (error) {
    console.warn("Backend API unreachable for submission verification:", error);
    return { status: "NETWORK_ERROR" };
  }
}


export interface LeadSubmitResult {
  success: boolean;
  error?: string;
}

export async function submitLead(data: {
  firstName: string;
  lastName: string;
  email: string;
  companyName: string;
  jobTitle?: string;
  phone?: string;
  comments?: string;
  source?: "contact_page" | "lets_talk" | "tool_finder" | "hr_it_audit" | "implementation_call" | string;
  /** The required "I agree" tick; the API rejects the lead without it. */
  privacyConsent: boolean;
  newsletterOptIn?: boolean;
}): Promise<LeadSubmitResult> {
  try {
    const response = await fetch(`${API_BASE}/leads`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...data, locale: pageLocale() }),
    });

    if (response.ok) {
      return { success: true };
    }

    const body = await response.json().catch(() => null);
    return { success: false, error: apiErrorMessage(body, response.status) };
  } catch {
    return { success: false, error: "Network error. Please try again." };
  }
}

export async function subscribeToNewsletter(data: {
  firstName: string;
  email: string;
  privacyConsent: boolean;
  source?: string;
}): Promise<LeadSubmitResult> {
  try {
    const response = await fetch(`${API_BASE}/newsletter`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...data, locale: pageLocale() }),
    });
    if (response.ok) return { success: true };
    const body = await response.json().catch(() => null);
    return { success: false, error: apiErrorMessage(body, response.status) };
  } catch {
    return { success: false, error: "Network error. Please try again." };
  }
}
