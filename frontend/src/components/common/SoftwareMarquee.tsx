import { softwareTools } from "@/data/softwareTools";
import { LogoMarqueeRow } from "./LogoMarqueeRow";

/**
 * Scrolling strip of the HR tools Scaliify works with, shared by the HR IT
 * selection, integrations and implementation pages. Only the label differs.
 */
export function SoftwareMarquee({ label }: { label: string }) {
  return (
    <section className="w-full bg-white py-7 sm:py-9 border-y border-gray-100 overflow-hidden select-none">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 mb-3 sm:mb-4 text-center">
        <p className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.18em] text-gray-500">{label}</p>
      </div>
      <div className="relative w-full overflow-hidden">
        <LogoMarqueeRow
          tools={softwareTools}
          chipClassName="px-4 sm:px-5 py-2 rounded-full bg-gray-50 border border-gray-200/80 hover:border-[#81D8D0] hover:bg-white transition-all shadow-2xs"
        />
      </div>
    </section>
  );
}
