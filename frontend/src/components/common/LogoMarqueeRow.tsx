import type { SoftwareTool } from "@/data/softwareTools";
import { ToolLogo } from "@/components/ui/ToolLogo";

interface LogoMarqueeRowProps {
  tools: SoftwareTool[];
  direction?: "left" | "right";
  /** Classes for each logo chip (background, border, height, padding). */
  chipClassName: string;
  /** Height utility for the logo inside a chip. */
  logoClassName?: string;
  sizes?: string;
}

/**
 * One infinitely scrolling row of brand logos.
 *
 * The list is rendered twice and the track moves by exactly half its width.
 * Each pass carries its own trailing gap (pr-*), so the loop point lands on a
 * gap boundary and the animation never jumps. The second pass is decorative
 * and hidden from assistive tech. Hover pauses the row; reduced-motion users
 * get a static row (see globals.css).
 */
export function LogoMarqueeRow({
  tools,
  direction = "left",
  chipClassName,
  logoClassName = "h-5 sm:h-6",
  sizes = "140px",
}: LogoMarqueeRowProps) {
  return (
    <div className={`${direction === "left" ? "animate-marquee-left" : "animate-marquee-right"} py-1`}>
      {[false, true].map((hidden) => (
        <ul
          key={String(hidden)}
          aria-hidden={hidden || undefined}
          className="flex items-center gap-3 sm:gap-4 pr-3 sm:pr-4 shrink-0"
        >
          {tools.map((tool) => (
            <li key={tool.id} className={`${chipClassName} flex items-center justify-center gap-2 shrink-0`}>
              <ToolLogo id={tool.id} className={logoClassName} sizes={sizes} />
              {tool.symbolOnly && (
                <span className="text-xs sm:text-sm font-bold text-gray-800 tracking-tight">{tool.name}</span>
              )}
            </li>
          ))}
        </ul>
      ))}
    </div>
  );
}
