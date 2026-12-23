export const STATUS_LABELS: Record<string, string> = {
  status_scratch: "STARTING FROM SCRATCH",
  status_replace_hris: "REPLACING HRIS",
  status_dedicated_ats: "DEDICATED ATS",
  status_dedicated_perf: "DEDICATED PERFORMANCE",
};

export const SIZE_LABELS: Record<string, string> = {
  size_1_100: "1–100 EMPLOYEES",
  size_101_999: "101–999 EMPLOYEES",
  size_1000_plus: "1,000+ EMPLOYEES",
  // Earlier four-size answers, still accepted from saved results.
  size_startup: "1–25 EMPLOYEES",
  size_sme: "26–100 EMPLOYEES",
  size_midmarket: "101–500 EMPLOYEES",
  size_enterprise: "500+ EMPLOYEES",
};
