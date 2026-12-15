"use client";

import { softwareTools } from "@/data/softwareTools";
import { ToolLogo } from "@/components/ui/ToolLogo";

/**
 * Scrolling strip of the HR tools Scaliify works with.
 *
 * Shared by the HR IT selection, integrations and implementation pages, which
 * previously each carried their own copy of this markup. Only the label above
 * the strip differs between them.
 */
export function SoftwareMarquee({ label }: { label: string }) {
  // The list is rendered twice so the animation can loop seamlessly; the
  // second pass is decorative and hidden from assistive tech.
  const passes = [
    { key: "a", hidden: false },
    { key: "b", hidden: true },
  ];

  return (
    <section className="w-full bg-white py-7 sm:py-9 border-y border-gray-100 overflow-hidden select-none">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 mb-3 sm:mb-4 text-center">
        <p className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.18em] text-gray-500">
          {label}
        </p>
      </div>

      <div className="relative w-full overflow-hidden">
        <div className="animate-marquee-left flex items-center gap-3.5 sm:gap-5 w-max py-1">
          {passes.map((pass) =>
            softwareTools.map((tool) => (
              <div
                key={`${pass.key}-${tool.id}`}
                aria-hidden={pass.hidden || undefined}
                className="flex items-center gap-2.5 px-4 sm:px-5 py-2 rounded-full bg-gray-50 border border-gray-200/80 hover:border-[#81D8D0] hover:bg-white transition-all shadow-2xs shrink-0"
              >
                <ToolLogo id={tool.id} className="h-5 sm:h-6" sizes="140px" />
                {tool.symbolOnly && (
                  <span className="text-xs sm:text-sm font-bold text-gray-800 tracking-tight">
                    {tool.name}
                  </span>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
