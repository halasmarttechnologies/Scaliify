import { getTranslations } from "next-intl/server";
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { softwareTools } from "@/data/softwareTools";
import { integrationTools } from "@/data/integrationTools";
import { LogoMarqueeRow } from "@/components/common/LogoMarqueeRow";

const CHIP =
  "h-12 sm:h-14 px-4 sm:px-5 rounded-xl sm:rounded-2xl bg-white border border-gray-200/80 shadow-xs";

/** Integrations (top row) and the HR software we work with (bottom row), as real brand logos. */
export async function ToolFinderIntegrationsMarquee() {
  const t = await getTranslations("toolFinder.integrations");

  return (
    <section className="w-full bg-white py-16 sm:py-20 overflow-hidden flex flex-col items-center justify-center">
      <div className="text-center max-w-2xl px-4 sm:px-6 mb-10 flex flex-col items-center">
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-gray-900 mb-3 leading-tight">
          {t("headingPart1")} <br className="hidden sm:inline" />
          {t("headingPart2")}
        </h2>
        <Link
          href="/services/hr-it-integrations"
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-brand-dark hover:text-black transition-colors"
        >
          <span>{t("link")}</span>
          <ArrowRight className="w-4 h-4 text-brand-dark" aria-hidden="true" />
        </Link>
      </div>

      <div className="w-full overflow-hidden flex flex-col gap-3.5 select-none">
        <LogoMarqueeRow tools={integrationTools} chipClassName={CHIP} logoClassName="h-6 sm:h-7" sizes="160px" />
        <LogoMarqueeRow
          tools={softwareTools}
          direction="right"
          chipClassName={CHIP}
          logoClassName="h-6 sm:h-7"
          sizes="160px"
        />
      </div>
    </section>
  );
}
