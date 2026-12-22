import type { CSSProperties } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  ArrowUp,
  ArrowUpDown,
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
import { DIAGRAM, HR_MODULES, type HrModule, type HrModuleFlow, type HrModuleId } from "@/data/hrModules";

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

export interface HrSetupLabels {
  ariaLabel: string;
  core: { title: string; desc: string; kicker: string };
  modules: Record<HrModuleId, string>;
  flows: Record<HrModuleFlow, string>;
  legend: Record<HrModuleFlow, string>;
}

/** Into HR Core = teal, out of HR Core = brand dark; a two-way module gets one lane of each. */
const COLOR = { in: "#0FA597", out: "#05434B" } as const;

type Point = [number, number];
type Lane = { from: Point; to: Point; color: keyof typeof COLOR };

const { width: W, height: H, core, module: card, columnX, rowGap } = DIAGRAM;

/** Card centre for the i-th of n cards in a column. */
const rowY = (i: number, n: number) => H / 2 + (i - (n - 1) / 2) * rowGap;
/** Where the i-th of n lanes meets HR Core's edge (spread so lines don't bunch). */
const coreY = (i: number, n: number) => H / 2 + (i - (n - 1) / 2) * 44;

interface PlacedModule extends HrModule {
  x: number;
  y: number;
  /** Point on the card edge facing HR Core, and the matching point on HR Core. */
  cardEdge: Point;
  coreEdge: Point;
}

function place(): PlacedModule[] {
  const columns = { left: HR_MODULES.filter((m) => m.side === "left"), right: HR_MODULES.filter((m) => m.side === "right") };
  return (["left", "right"] as const).flatMap((side) =>
    columns[side].map((m, i, list) => {
      const y = rowY(i, list.length);
      const yc = coreY(i, list.length);
      const sign = side === "left" ? 1 : -1;
      const x = columnX[side];
      return {
        ...m,
        x,
        y,
        cardEdge: [x + sign * (card.width / 2 + 6), y] as Point,
        coreEdge: [core.x - sign * (core.width / 2 + 10), yc] as Point,
      };
    })
  );
}

function lanes(m: PlacedModule): Lane[] {
  const shift = (p: Point, dy: number): Point => [p[0], p[1] + dy];
  if (m.flow === "in") return [{ from: m.cardEdge, to: m.coreEdge, color: "in" }];
  if (m.flow === "out") return [{ from: m.coreEdge, to: m.cardEdge, color: "out" }];
  return [
    { from: shift(m.cardEdge, -8), to: shift(m.coreEdge, -8), color: "in" },
    { from: shift(m.coreEdge, 8), to: shift(m.cardEdge, 8), color: "out" },
  ];
}

/** Smooth S-curve, the same shape as the original "circuit" connectors. */
function curve([x1, y1]: Point, [x2, y2]: Point): string {
  const mx = (x1 + x2) / 2;
  return `M${x1} ${y1} C${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`;
}

/** Places an element by its centre, in % of the canvas, so it scales with the SVG. */
const centred = (x: number, y: number, w: number): CSSProperties => ({
  left: `${(x / W) * 100}%`,
  top: `${(y / H) * 100}%`,
  width: `${(w / W) * 100}%`,
  transform: "translate(-50%, -50%)",
});

/** Arrow on a card's flow badge, pointing the way data moves relative to HR Core. */
function flowIcon(m: HrModule): LucideIcon {
  if (m.flow === "both") return ArrowLeftRight;
  const towardsCore = m.side === "left" ? ArrowRight : ArrowLeft;
  const awayFromCore = m.side === "left" ? ArrowLeft : ArrowRight;
  return m.flow === "in" ? towardsCore : awayFromCore;
}

const MOBILE_FLOW_ICON: Record<HrModuleFlow, LucideIcon> = { in: ArrowUp, out: ArrowDown, both: ArrowUpDown };

const CARD =
  "rounded-2xl bg-gradient-to-br from-brand-dark to-[#032d32] text-white border border-white/10 shadow-[0_14px_34px_rgba(5,67,75,0.32)] p-3 flex flex-col items-start gap-2 transition-transform duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_rgba(5,67,75,0.42)]";

const DOT_GRID: CSSProperties = {
  backgroundImage: "radial-gradient(circle, rgba(5,67,75,0.10) 1px, transparent 1.2px)",
  backgroundSize: "20px 20px",
};

function CoreCard({ labels }: { labels: HrSetupLabels }) {
  const Icon = MODULE_ICONS.core;
  return (
    <div className="relative">
      <div aria-hidden="true" className="absolute -inset-5 rounded-[2rem] bg-[#81D8D0]/40 blur-2xl animate-pulse" />
      <div className="relative rounded-3xl bg-white border-2 border-brand-teal shadow-[0_24px_60px_rgba(5,67,75,0.25)] p-5 sm:p-6 text-left">
        <span className="text-[10px] font-black uppercase tracking-[0.18em] text-[#0FA597]">{labels.core.kicker}</span>
        <span className="flex items-center gap-3 mt-2 mb-2.5">
          <span className="w-11 h-11 rounded-2xl bg-brand-dark text-brand-teal flex items-center justify-center shrink-0 shadow-md">
            <Icon className="w-5.5 h-5.5" aria-hidden="true" />
          </span>
          <span className="text-2xl font-extrabold text-gray-950 tracking-tight">{labels.core.title}</span>
        </span>
        <span className="block text-xs sm:text-[13px] text-gray-600 leading-relaxed">{labels.core.desc}</span>
      </div>
    </div>
  );
}

function ModuleCard({ m, labels, icon: FlowIcon }: { m: HrModule; labels: HrSetupLabels; icon: LucideIcon }) {
  const Icon = MODULE_ICONS[m.id];
  return (
    <div className={CARD}>
      <span className="flex items-center gap-2.5 min-w-0">
        <span className="w-8 h-8 rounded-xl bg-white/10 ring-1 ring-white/15 text-brand-teal flex items-center justify-center shrink-0">
          <Icon className="w-4 h-4" aria-hidden="true" />
        </span>
        <span className="text-sm font-bold leading-tight">{labels.modules[m.id]}</span>
      </span>
      <span className="inline-flex max-w-full items-center gap-1 rounded-full bg-white/10 px-2 py-0.5 text-[10.5px] font-semibold text-[#81D8D0] whitespace-nowrap overflow-hidden text-ellipsis">
        <FlowIcon className="w-3 h-3 shrink-0" aria-hidden="true" />
        {labels.flows[m.flow]}
      </span>
    </div>
  );
}

function Legend({ labels }: { labels: HrSetupLabels }) {
  const sample = (color: string, two?: boolean) => (
    <svg width="48" height="18" viewBox="0 0 48 18" aria-hidden="true">
      {two ? (
        <>
          <path d="M2 4H40" stroke={COLOR.in} strokeWidth="2" strokeDasharray="5 4" markerEnd="url(#hr-arrow-in)" />
          <path d="M46 14H8" stroke={COLOR.out} strokeWidth="2" strokeDasharray="5 4" markerEnd="url(#hr-arrow-out)" />
        </>
      ) : (
        <path d="M2 9H40" stroke={color} strokeWidth="2" strokeDasharray="5 4" markerEnd={`url(#hr-arrow-${color === COLOR.in ? "in" : "out"})`} />
      )}
    </svg>
  );
  return (
    <ul className="flex flex-wrap items-center justify-center gap-x-7 gap-y-2 text-xs font-semibold text-gray-700">
      <li className="flex items-center gap-2">{sample(COLOR.in)}{labels.legend.in}</li>
      <li className="flex items-center gap-2">{sample(COLOR.out)}{labels.legend.out}</li>
      <li className="flex items-center gap-2">{sample("", true)}{labels.legend.both}</li>
    </ul>
  );
}

/**
 * Recommended HR IT setup. Desktop: HR Core in the centre, modules in two
 * columns either side, joined by animated S-curve flow lines — dashes and a
 * glowing dot travel the way data moves; two-way modules get two lanes.
 * The SVG and the %-placed cards share one aspect ratio, so they scale
 * together. Mobile: HR Core on top, modules down a dashed spine.
 * Motion stops for visitors who prefer reduced motion (globals.css).
 */
export function HrSetupDiagram({ labels }: { labels: HrSetupLabels }) {
  const placed = place();

  return (
    <figure aria-label={labels.ariaLabel} className="w-full">
      <div
        className="hidden lg:block mx-auto w-full max-w-[1040px] rounded-[2rem] bg-white/75 backdrop-blur-sm border border-white shadow-[0_30px_80px_rgba(5,67,75,0.18)] px-5 pt-5 pb-6"
        style={DOT_GRID}
      >
        <div className="relative w-full" style={{ aspectRatio: `${W} / ${H}` }}>
          <svg className="absolute inset-0 w-full h-full overflow-visible" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
            <defs>
              {(["in", "out"] as const).map((k) => (
                <marker key={k} id={`hr-arrow-${k}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto">
                  <path d="M0 0L10 5L0 10z" fill={COLOR[k]} />
                </marker>
              ))}
              <filter id="hr-glow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {placed.flatMap((m, i) =>
              lanes(m).map((lane, j) => {
                const d = curve(lane.from, lane.to);
                const color = COLOR[lane.color];
                return (
                  <g key={`${m.id}-${j}`}>
                    <path d={d} fill="none" stroke={color} strokeOpacity="0.14" strokeWidth="5" strokeLinecap="round" />
                    <path d={d} fill="none" stroke={color} strokeWidth="2" className="hr-flow-dash" markerEnd={`url(#hr-arrow-${lane.color})`} />
                    <circle r="4.5" fill={color} filter="url(#hr-glow)" className="hr-flow-dot">
                      <animateMotion dur="2.6s" repeatCount="indefinite" begin={`-${(i * 0.35 + j * 1.3).toFixed(2)}s`} path={d} />
                    </circle>
                  </g>
                );
              })
            )}
          </svg>

          <div className="absolute" style={centred(core.x, core.y, core.width)}>
            <CoreCard labels={labels} />
          </div>

          {placed.map((m) => (
            <div key={m.id} className="absolute" style={centred(m.x, m.y, card.width)}>
              <ModuleCard m={m} labels={labels} icon={flowIcon(m)} />
            </div>
          ))}
        </div>

        <div className="mt-2">
          <Legend labels={labels} />
        </div>
      </div>

      {/* Mobile / tablet: HR Core, then the modules down a dashed spine */}
      <div className="lg:hidden max-w-xl mx-auto">
        <CoreCard labels={labels} />
        <ul className="relative mt-6 ml-5 pl-7 border-l-2 border-dashed border-brand-dark/30 space-y-3">
          {HR_MODULES.map((m) => (
            <li key={m.id} className="relative">
              <span aria-hidden="true" className="absolute -left-[37px] top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-brand-teal ring-4 ring-white shadow" />
              <ModuleCard m={m} labels={labels} icon={MOBILE_FLOW_ICON[m.flow]} />
            </li>
          ))}
        </ul>
      </div>
    </figure>
  );
}
