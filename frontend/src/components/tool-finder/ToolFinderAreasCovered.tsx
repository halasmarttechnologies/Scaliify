import { getTranslations } from "next-intl/server";
import { ArrowRight } from "lucide-react";
import { HR_MODULES, type HrModuleFlow, type HrModuleId } from "@/data/hrModules";
import { HrSetupDiagram, MODULE_ICONS, type HrSetupLabels } from "./HrSetupDiagram";

const MODULE_IDS = HR_MODULES.map((m) => m.id);
const FLOWS: HrModuleFlow[] = ["in", "out", "both"];

/**
 * "Areas covered": the recommended HR IT setup — HR Core in the middle with
 * every module around it — followed by a short description of each module.
 * Presented as Scaliify's recommended architecture, not as Scaliify software.
 */
export async function ToolFinderAreasCovered() {
  const t = await getTranslations("toolFinder.areas");

  const labels: HrSetupLabels = {
    ariaLabel: t("diagramLabel"),
    core: { title: t("modules.core.title"), desc: t("modules.core.desc"), kicker: t("coreKicker") },
    modules: Object.fromEntries(MODULE_IDS.map((id) => [id, t(`modules.${id}.title`)])) as Record<HrModuleId, string>,
    flows: Object.fromEntries(FLOWS.map((f) => [f, t(`flows.${f}`)])) as Record<HrModuleFlow, string>,
    legend: Object.fromEntries(FLOWS.map((f) => [f, t(`legend.${f}`)])) as Record<HrModuleFlow, string>,
  };

  const cards: (HrModuleId | "core")[] = ["core", ...MODULE_IDS];

  return (
    <section className="w-full relative overflow-hidden bg-white">
      <div className="w-full pt-16 sm:pt-20 pb-12 sm:pb-16 px-4 sm:px-6 md:px-8 lg:px-12 text-center max-w-4xl mx-auto flex flex-col items-center">
        <span className="text-gray-500 text-xs font-bold uppercase tracking-widest block mb-3">{t("kicker")}</span>
        <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-[50px] font-bold tracking-tight text-gray-900 leading-[1.15] mb-4">
          {t("headingLine1")} <br />
          {t("headingLine2")}
        </h2>
        <p className="text-gray-600 text-sm sm:text-base md:text-lg max-w-2xl leading-relaxed mb-6">{t("subtitle")}</p>
        <a
          href="#tool-finder-tool"
          className="inline-flex items-center gap-2 text-sm sm:text-base font-bold text-brand-dark hover:opacity-80 transition-opacity group"
        >
          <span>{t("cta")}</span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
        </a>
      </div>

      <div className="w-full relative bg-gradient-to-b from-white via-[#81D8D0]/40 to-brand-dark pt-4 sm:pt-8 pb-16 sm:pb-20 px-4 sm:px-6 md:px-8 lg:px-12 overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-[radial-gradient(circle,rgba(129,216,208,0.4)_0%,transparent_70%)] pointer-events-none blur-3xl" />

        <div className="max-w-[1240px] mx-auto flex flex-col items-center relative z-10">
          <HrSetupDiagram labels={labels} />

          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full max-w-5xl mt-14 mb-6 pt-10 border-t border-white/15">
            {cards.map((id) => {
              const Icon = MODULE_ICONS[id];
              return (
                <li key={id} className="bg-white rounded-2xl p-4.5 border border-gray-100 shadow-sm flex flex-col items-start text-left">
                  <div className="w-8 h-8 rounded-xl bg-[#81D8D0]/30 text-[#05434B] flex items-center justify-center mb-2.5 shadow-2xs">
                    <Icon className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
                  </div>
                  <h3 className="text-xs sm:text-sm font-extrabold text-black mb-1.5">{t(`modules.${id}.title`)}</h3>
                  <p className="text-[11px] text-black leading-relaxed font-medium">{t(`modules.${id}.desc`)}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
