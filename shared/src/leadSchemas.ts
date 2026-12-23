import { z } from "zod";

// ─────────────────────────────────────────────────────────────
// Shared safe-string patterns
// ─────────────────────────────────────────────────────────────

/** Letters in any script (incl. Arabic, accents), spaces, hyphens, straight and curly apostrophes, dots */
const namePattern = /^[\p{L}\p{M}\s'’.-]+$/u;

/** Phone: optional leading +, then digits, spaces, dashes, dots, slashes and brackets anywhere, e.g. "+49 (0)30 1234567" */
const phonePattern = /^\+?[0-9\s().\/-]+$/;

/**
 * Removes HTML from free text. Repeats until nothing changes, so nested input
 * such as "<scr<script>ipt>" cannot reassemble into a tag, then drops any
 * stray angle brackets.
 */
function stripTags(value: string): string {
  let previous: string;
  let current = value;
  do {
    previous = current;
    current = current.replace(/<[^>]*>/g, "");
  } while (current !== previous);
  return current.replace(/[<>]/g, "").trim();
}

// ─────────────────────────────────────────────────────────────
// Strict enum sets — MUST exactly match the frontend wizard option IDs
// in frontend/src/data/toolFinderQuestions.ts
// ─────────────────────────────────────────────────────────────

// The three bands asked today, plus the four earlier values so saved results stay valid.
const COMPANY_SIZE_VALUES = [
  "size_1_100",
  "size_101_999",
  "size_1000_plus",
  "size_startup",
  "size_sme",
  "size_midmarket",
  "size_enterprise",
] as const;

const REGION_VALUES = ["region_dach", "region_uk_europe", "region_global", "region_north_america", "region_mena"] as const;

const CURRENT_STATUS_VALUES = [
  "status_scratch",
  "status_replace_hris",
  "status_dedicated_ats",
  "status_dedicated_perf",
] as const;

const CORE_HR_NEEDS_VALUES = [
  "core_digital_records",
  "core_onboarding",
  "core_compliance",
  "core_signatures",
  "core_org_charts",
  "core_self_service",
] as const;

const PAYROLL_MODEL_VALUES = [
  "payroll_datev",
  "payroll_tax_advisor",
  "payroll_local_eu",
  "payroll_global_eor",
  "payroll_internal",
] as const;

const RECRUITING_NEEDS_VALUES = [
  "ats_multiposting",
  "ats_structured_hiring",
  "ats_candidate_experience",
  "ats_talent_pool",
  "ats_advanced_analytics",
  "ats_templates_signatures",
] as const;

const PERFORMANCE_NEEDS_VALUES = [
  "perf_starting_fresh",
  "perf_360_reviews",
  "perf_okrs",
  "perf_continuous_1on1",
  "perf_compensation",
] as const;

const TIME_ATTENDANCE_VALUES = [
  "time_bag_compliant",
  "time_compliant",
  "time_absence",
  "time_shift_planning",
  "time_project_tracking",
] as const;

const INTEGRATIONS_VALUES = [
  "int_datev",
  "int_payroll",
  "int_expenses",
  "int_active_directory",
  "int_comms",
  "int_slack_teams",
  "int_google_ms",
  "int_erp",
  "int_custom_api",
] as const;

// ─────────────────────────────────────────────────────────────
// Assessment Answers Schema (strict enums matching wizard)
// ─────────────────────────────────────────────────────────────

export const assessmentAnswersSchema = z.object({
  // Step 1
  companySize: z.enum(COMPANY_SIZE_VALUES, {
    errorMap: () => ({ message: "Please select a valid organization size" }),
  }),

  // Step 2 — at least 1, max 5 regions
  regions: z
    .array(z.enum(REGION_VALUES, { errorMap: () => ({ message: "Invalid region value" }) }))
    .min(1, "Please select at least one region")
    .max(5, "Maximum 5 regions allowed"),

  // Step 3
  currentStatus: z.enum(CURRENT_STATUS_VALUES, {
    errorMap: () => ({ message: "Please select a valid HR status" }),
  }),

  // Step 4 — strict enum array
  coreHrNeeds: z
    .array(z.enum(CORE_HR_NEEDS_VALUES, { errorMap: () => ({ message: "Invalid core HR need value" }) }))
    .max(5, "Maximum 5 core HR needs allowed")
    .default([]),

  // Step 5 — not asked when the goal is an ATS or performance tool only
  payrollModel: z
    .enum(PAYROLL_MODEL_VALUES, {
      errorMap: () => ({ message: "Please select a valid payroll model" }),
    })
    .optional(),

  // Step 6 — strict enum array
  recruitingNeeds: z
    .array(z.enum(RECRUITING_NEEDS_VALUES, { errorMap: () => ({ message: "Invalid recruiting need value" }) }))
    .max(5, "Maximum 5 recruiting needs allowed")
    .default([]),

  // Step 7 — strict enum array
  performanceNeeds: z
    .array(z.enum(PERFORMANCE_NEEDS_VALUES, { errorMap: () => ({ message: "Invalid performance need value" }) }))
    .max(4, "Maximum 4 performance needs allowed")
    .default([]),

  // Step 8 — strict enum array
  timeAttendanceNeeds: z
    .array(z.enum(TIME_ATTENDANCE_VALUES, { errorMap: () => ({ message: "Invalid time & attendance value" }) }))
    .max(4, "Maximum 4 time & attendance needs allowed")
    .default([]),

  // Step 9 — strict enum array
  integrations: z
    .array(z.enum(INTEGRATIONS_VALUES, { errorMap: () => ({ message: "Invalid integration value" }) }))
    .max(5, "Maximum 5 integrations allowed")
    .default([]),
});

// ─────────────────────────────────────────────────────────────
// Lead Contact Schema
// ─────────────────────────────────────────────────────────────

export const leadContactSchema = z.object({
  firstName: z
    .string({ required_error: "First name is required" })
    .trim()
    .min(1, "First name is required")
    .max(50, "First name must be under 50 characters")
    .regex(namePattern, "First name contains invalid characters"),

  lastName: z
    .string()
    .trim()
    .max(50, "Last name must be under 50 characters")
    .refine((val) => !val || namePattern.test(val), "Last name contains invalid characters")
    .optional()
    .or(z.literal("")),

  email: z
    .string({ required_error: "Email is required" })
    .trim()
    .email("Please enter a valid work email address")
    .max(100, "Email must be under 100 characters")
    .toLowerCase()
    // Block known disposable email domains
    .refine(
      (email) => {
        const blockedDomains = [
          "mailinator.com",
          "guerrillamail.com",
          "10minutemail.com",
          "tempmail.com",
          "throwam.com",
          "yopmail.com",
          "trashmail.com",
          "fakeinbox.com",
        ];
        const domain = email.split("@")[1]?.toLowerCase();
        return !blockedDomains.includes(domain);
      },
      { message: "Please use a valid work email address" }
    ),

  companyName: z
    .string({ required_error: "Company name is required" })
    .trim()
    .min(2, "Company name must be at least 2 characters")
    .max(100, "Company name must be under 100 characters"),

  jobTitle: z
    .string()
    .trim()
    .min(2, "Job title must be at least 2 characters")
    .max(80, "Job title must be under 80 characters")
    .optional()
    .or(z.literal("")),

  phone: z
    .string()
    .trim()
    .max(30, "Phone number is too long")
    .refine((val) => !val || phonePattern.test(val), "Invalid phone number format")
    .optional()
    .or(z.literal("")),

  comments: z
    .string()
    .trim()
    .max(3000, "Your message must be under 3000 characters")
    .transform(stripTags)
    .optional()
    .or(z.literal("")),

  source: z.string().trim().max(100).optional(),

  // GDPR: every form has a required "I agree" tick; the newsletter tick is
  // separate and optional (it is never implied by the privacy consent).
  privacyConsent: z.literal(true, {
    errorMap: () => ({ message: "Please accept the privacy policy to continue" }),
  }),
  newsletterOptIn: z.boolean().optional(),
  // Tool Finder only, optional and unticked: may the lead be passed to the
  // vendors we recommended? Never assumed from the privacy tick.
  vendorSharingOptIn: z.boolean().optional(),
  /** Site language the form was sent from; emails to the lead use it. */
  locale: z.enum(["en", "de"]).optional(),
});

// ─────────────────────────────────────────────────────────────
// Combined Tool Finder Assessment Submission
// ─────────────────────────────────────────────────────────────

export const toolFinderAssessmentSubmissionSchema = z.object({
  answers: assessmentAnswersSchema,
  lead: leadContactSchema,
});

// Alias for direct lead routes (contact page, lets-talk)
export const directLeadBodySchema = leadContactSchema;

// ─────────────────────────────────────────────────────────────
// Newsletter signup (monthly HR insights)
// ─────────────────────────────────────────────────────────────

export const newsletterSignupSchema = z.object({
  firstName: leadContactSchema.shape.firstName,
  email: leadContactSchema.shape.email,
  privacyConsent: leadContactSchema.shape.privacyConsent,
  source: z.string().trim().max(100).optional(),
  locale: leadContactSchema.shape.locale,
});

// ─────────────────────────────────────────────────────────────
// Exported TypeScript types
// ─────────────────────────────────────────────────────────────

export type AssessmentAnswers = z.infer<typeof assessmentAnswersSchema>;
export type LeadContact = z.infer<typeof leadContactSchema>;
export type ToolFinderAssessmentSubmission = z.infer<typeof toolFinderAssessmentSubmissionSchema>;
export type NewsletterSignup = z.infer<typeof newsletterSignupSchema>;
