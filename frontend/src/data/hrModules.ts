/**
 * The recommended HR IT setup shown on the Tool Finder page: HR Core in the
 * middle, every other module connected to it.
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
  /** Card centre on the 960×600 desktop diagram canvas. */
  position: { x: number; y: number };
}

/** Clockwise from the top, around an ellipse centred on HR Core. */
export const HR_MODULES: HrModule[] = [
  { id: "recruiting", flow: "in", position: { x: 480, y: 80 } },
  { id: "performance", flow: "both", position: { x: 764, y: 165 } },
  { id: "time", flow: "both", position: { x: 829, y: 353 } },
  { id: "payroll", flow: "both", position: { x: 626, y: 506 } },
  { id: "workforce", flow: "both", position: { x: 334, y: 506 } },
  { id: "analytics", flow: "out", position: { x: 131, y: 353 } },
  { id: "learning", flow: "both", position: { x: 196, y: 165 } },
];

export const DIAGRAM = {
  width: 960,
  height: 600,
  core: { x: 480, y: 300, width: 290, height: 176 },
  module: { width: 206, height: 76 },
} as const;
