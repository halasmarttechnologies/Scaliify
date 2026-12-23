export interface AssessmentAnswers {
  /** 1–100, 101–999, 1,000+ (the four older values stay valid for saved results). */
  companySize: "size_1_100" | "size_101_999" | "size_1000_plus" | "size_startup" | "size_sme" | "size_midmarket" | "size_enterprise";
  regions: string[];
  currentStatus: "status_scratch" | "status_replace_hris" | "status_dedicated_ats" | "status_dedicated_perf";
  coreHrNeeds: string[];
  /** Absent when the goal skips the payroll question (ATS or performance only). */
  payrollModel?: "payroll_datev" | "payroll_tax_advisor" | "payroll_local_eu" | "payroll_global_eor" | "payroll_internal";
  recruitingNeeds: string[];
  performanceNeeds: string[];
  timeAttendanceNeeds: string[];
  integrations: string[];
}

export interface LeadContact {
  firstName: string;
  lastName: string;
  email: string;
  companyName: string;
  jobTitle: string;
  phone?: string;
  comments?: string;
  /** Required "I agree" tick; the API rejects anything but true. */
  privacyConsent?: boolean;
  /** Optional monthly newsletter tick. */
  newsletterOptIn?: boolean;
  /** Optional Tool Finder tick: share the details with the recommended vendors. */
  vendorSharingOptIn?: boolean;
  /** Site language the form was sent from. */
  locale?: "en" | "de";
}

export interface ToolRecommendation {
  toolId: string;
  name: string;
  slug: string;
  category: string;
  categoryLabel: string;
  matchPercentage: number;
  badge: string;
  shortDescription: string;
  whyRecommended: string;
  matchedFeatures: string[];
  strengths: string[];
  websiteUrl: string;
  /** The client's demo or referral link (Tools tab of the ranking spreadsheet); falls back to websiteUrl. */
  demoUrl?: string | null;
  pricingTier?: string | null;
}

export interface ToolFinderResponse {
  success: boolean;
  data?: {
    submissionId: string;
    leadId: string;
    assessmentSummary: {
      primaryFocus: string;
      teamSize: string;
      regionsCount: number;
    };
    answers?: AssessmentAnswers;
    topRecommendations: ToolRecommendation[];
    secondaryRecommendations?: ToolRecommendation[];
    createdAt?: string;
  };
  error?: string;
}
