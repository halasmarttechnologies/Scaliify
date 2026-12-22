import {
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  BarChart3,
  Clock,
  CreditCard,
  Database,
  GraduationCap,
  LineChart,
  Target,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import { DIAGRAM, HR_MODULES, type HrModuleFlow, type HrModuleId } from "@/data/hrModules";

export const MODULE_ICONS: Record<HrModuleId | "core", LucideIcon> = {
  core: Database,
  recruiting: Target,
  performance: LineChart,
  time: Clock,
  payroll: CreditCard,
  workforce: UsersRound,
  analytics: BarChart3,
  learning: GraduationCap,
};

/** Read as "this module → HR Core", next to the module name. */
const FLOW_ICONS: Record<HrModuleFlow, LucideIcon> = { in: ArrowRight, out: ArrowLeft, both: ArrowLeftRight };

export interface HrSetupLabels {
  ariaLabel: string;
  core: { title: string; desc: string; kicker: string };
  modules: Record<HrModuleId, string>;
  flows: Record<HrModuleFlow, string>;
}

type Point = [number, number];

/** Point where the line from a box's centre towards `target` leaves the box, plus a small gap. */
function edgePoint(cx: number, cy: number, w: number, h: number, target: Point, gap = 8): Point {
  const dx = target[0] - cx;
  const dy = target[1] - cy;
  const scale = Math.min(dx ? w / 2 / Math.abs(dx) : Infinity, dy ? h / 2 / Math.abs(dy) : Infinity);
  const len = Math.hypot(dx, dy) || 1;
  return [cx + dx * scale + (dx / len) * gap, cy + dy * scale + (dy / len) * gap];
}

/** Offsets a segment sideways, so two-way flows render as two parallel lanes. */
function offset([a, b]: [Point, Point], by: number): [Point, Point] {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const nx = (-(b[1] - a[1]) / len) * by;
  const ny = ((b[0] - a[0]) / len) * by;
  return [
    [a[0] + nx, a[1] + ny],
    [b[0] + nx, b[1] + ny],
  ];
}

/** Places a box (centre + size in canvas units) as percentages of the canvas. */
const box = (cx: number, cy: number, w: number, h: number) => ({
  left: `${((cx - w / 2) / DIAGRAM.width) * 100}%`,
  top: `${((cy - h / 2) / DIAGRAM.height) * 100}%`,
  width: `${(w / DIAGRAM.width) * 100}%`,
  height: `${(h / DIAGRAM.height) * 100}%`,
});

const d = ([a, b]: [Point, Point]) => `M${a[0].toFixed(1)} ${a[1].toFixed(1)} L${b[0].toFixed(1)} ${b[1].toFixed(1)}`;

/** Animated lanes for one module; dashes and arrowheads point the way data moves. */
function FlowLines({ flow, moduleEdge, coreEdge }: { flow: HrModuleFlow; moduleEdge: Point; coreEdge: Point }) {
  const intoCore: [Point, Point] = [moduleEdge, coreEdge];
  const outOfCore: [Point, Point] = [coreEdge, moduleEdge];
  const lanes = flow === "both" ? [offset(intoCore, 4), offset(outOfCore, 4)] : [flow === "in" ? intoCore : outOfCore];

  return (
    <>
      {lanes.map((lane, i) => (
        <g key={i}>
          <path d={d(lane)} stroke="#05434B" strokeOpacity="0.18" strokeWidth="1.5" fill="none" />
          <path
            d={d(lane)}
            stroke="#05434B"
            strokeWidth="2"
            fill="none"
            className="hr-flow-dash"
            markerEnd="url(#hr-flow-arrow)"
          />
        </g>
      ))}
    </>
  );
}

/**
 * Desktop: HR Core in the centre with every module around it on a 960×600
 * canvas that scales to the available width; cards are placed in % of it.
 * Mobile: HR Core first, then a list of modules with their flow direction.
 */
export function HrSetupDiagram({ labels }: { labels: HrSetupLabels }) {
  const { core, module } = DIAGRAM;
  const CoreIcon = MODULE_ICONS.core;

  return (
    <figure aria-label={labels.ariaLabel} className="w-full">
      {/* Desktop hub-and-spoke */}
      <div
        className="hidden lg:block relative mx-auto w-full rounded-[2rem] bg-white/70 backdrop-blur-sm border border-white shadow-[0_30px_80px_rgba(5,67,75,0.18)]"
        style={{ maxWidth: DIAGRAM.width, aspectRatio: `${DIAGRAM.width} / ${DIAGRAM.height}` }}
      >
        {/* Container and viewBox share one aspect ratio, so the SVG scales
            uniformly and stays aligned with the %-positioned cards. */}
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none"
          viewBox={`0 0 ${DIAGRAM.width} ${DIAGRAM.height}`}
          aria-hidden="true"
        >
          <defs>
            <marker id="hr-flow-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
              <path d="M0 0 L10 5 L0 10 z" fill="#05434B" />
            </marker>
          </defs>
          {HR_MODULES.map((m) => {
            const target: Point = [m.position.x, m.position.y];
            const coreEdge = edgePoint(core.x, core.y, core.width, core.height, target);
            const moduleEdge = edgePoint(m.position.x, m.position.y, module.width, module.height, [core.x, core.y]);
            return <FlowLines key={m.id} flow={m.flow} moduleEdge={moduleEdge} coreEdge={coreEdge} />;
          })}
        </svg>

        <div
          className="absolute rounded-3xl bg-white border-2 border-brand-teal shadow-[0_20px_50px_rgba(5,67,75,0.25)] p-5 flex flex-col justify-center text-left"
          style={box(core.x, core.y, core.width, core.height)}
        >
          <span className="text-[10px] font-black uppercase tracking-[0.18em] text-[#4FB8AA] mb-1.5">{labels.core.kicker}</span>
          <span className="flex items-center gap-2.5 mb-2">
            <span className="w-9 h-9 rounded-xl bg-brand-dark text-brand-teal flex items-center justify-center shrink-0">
              <CoreIcon className="w-5 h-5" aria-hidden="true" />
            </span>
            <span className="text-xl font-extrabold text-gray-950 tracking-tight">{labels.core.title}</span>
          </span>
          <span className="text-xs text-gray-600 leading-relaxed">{labels.core.desc}</span>
        </div>

        {HR_MODULES.map((m) => {
          const Icon = MODULE_ICONS[m.id];
          const FlowIcon = FLOW_ICONS[m.flow];
          return (
            <div
              key={m.id}
              className="absolute rounded-2xl bg-brand-dark text-white border border-white/20 shadow-lg px-4 flex items-center gap-3"
              style={box(m.position.x, m.position.y, module.width, module.height)}
            >
              <span className="w-8 h-8 rounded-lg bg-white/10 text-brand-teal flex items-center justify-center shrink-0">
                <Icon className="w-4 h-4" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-bold leading-tight">{labels.modules[m.id]}</span>
                <span className="mt-0.5 flex items-center gap-1 text-[11px] text-gray-300 font-medium">
                  <FlowIcon className="w-3 h-3 shrink-0" aria-hidden="true" />
                  {labels.flows[m.flow]}
                </span>
              </span>
            </div>
          );
        })}
      </div>

      {/* Mobile / tablet list */}
      <div className="lg:hidden flex flex-col items-stretch gap-3 max-w-xl mx-auto">
        <div className="rounded-3xl bg-white border-2 border-brand-teal shadow-lg p-5">
          <span className="text-[10px] font-black uppercase tracking-[0.18em] text-[#4FB8AA]">{labels.core.kicker}</span>
          <span className="flex items-center gap-2.5 mt-1.5 mb-1.5">
            <span className="w-9 h-9 rounded-xl bg-brand-dark text-brand-teal flex items-center justify-center shrink-0">
              <CoreIcon className="w-5 h-5" aria-hidden="true" />
            </span>
            <span className="text-lg font-extrabold text-gray-950">{labels.core.title}</span>
          </span>
          <p className="text-xs text-gray-600 leading-relaxed">{labels.core.desc}</p>
        </div>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {HR_MODULES.map((m) => {
            const Icon = MODULE_ICONS[m.id];
            const FlowIcon = FLOW_ICONS[m.flow];
            return (
              <li key={m.id} className="rounded-2xl bg-brand-dark text-white border border-white/20 px-4 py-3 flex items-center gap-3">
                <Icon className="w-4 h-4 text-brand-teal shrink-0" aria-hidden="true" />
                <span className="min-w-0">
                  <span className="block text-sm font-bold">{labels.modules[m.id]}</span>
                  <span className="flex items-center gap-1 text-[11px] text-gray-300">
                    <FlowIcon className="w-3 h-3" aria-hidden="true" />
                    {labels.flows[m.flow]}
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </figure>
  );
}
