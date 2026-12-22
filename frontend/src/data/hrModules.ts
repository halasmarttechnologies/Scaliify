/**
 * The recommended HR IT setup shown on the Tool Finder page: HR Core in the
 * middle, every other module connected to it by a flow line.
 *
 * `flow` is the direction data moves between a module and HR Core:
 *   "in"   module → HR Core   (e.g. a hired candidate becomes an employee)
 *   "out"  HR Core → module   (e.g. analytics reads core data)
 *   "both" two-way sync
 *
 * Recruiting, Performance, Time Management and Payroll follow the client's
 * brief. Workforce Planning, Analytics and Learning & Development were not
 * specified; their flows are sensible defaults to confirm with the client.
 */
export type HrModuleFlow = "in" | "out" | "both";

export type HrModuleId =
  | "recruiting"
  | "performance"
  | "time"
  | "payroll"
  | "workforce"
  | "analytics"
  | "learning";

export interface HrModule {
  id: HrModuleId;
  flow: HrModuleFlow;
  /** Which column of the desktop diagram the module sits in. */
  side: "left" | "right";
}

/** Top to bottom within each column. */
export const HR_MODULES: HrModule[] = [
  { id: "recruiting", flow: "in", side: "left" },
  { id: "performance", flow: "both", side: "left" },
  { id: "time", flow: "both", side: "left" },
  { id: "payroll", flow: "both", side: "left" },
  { id: "workforce", flow: "both", side: "right" },
  { id: "analytics", flow: "out", side: "right" },
  { id: "learning", flow: "both", side: "right" },
];

/** Desktop canvas (SVG units). Cards are placed in % of it, so lines and cards scale together. */
export const DIAGRAM = {
  width: 1000,
  height: 560,
  core: { x: 500, y: 280, width: 290 },
  module: { width: 204 },
  /** Card centres of the two columns; the wide gaps leave room for long, sweeping flow lines. */
  columnX: { left: 112, right: 888 },
  /** Vertical gap between card centres in a column. */
  rowGap: 132,
} as const;
