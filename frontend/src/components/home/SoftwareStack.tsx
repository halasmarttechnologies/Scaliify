"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { softwareTools } from "@/data/softwareTools";
import { ToolLogo } from "@/components/ui/ToolLogo";
import { withUtm } from "@/lib/utm";

const CARD =
  "bg-white rounded-xl sm:rounded-2xl h-[58px] sm:h-[68px] px-3 sm:px-4 flex items-center justify-center gap-2 select-none outline-none";

export function SoftwareStack() {
  const t = useTranslations("softwareStack");

  return (
    <section id="software" className="w-full bg-white py-10 sm:py-16 px-3.5 sm:px-6 md:px-8 lg:px-12">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-15%" }}
        transition={{ duration: 0.9, ease: "easeOut" }}
        className="max-w-[1280px] mx-auto bg-brand-dark rounded-2xl sm:rounded-3xl lg:rounded-none text-white py-10 sm:py-16 md:py-24 px-4 sm:px-10 md:px-14 lg:px-16 flex flex-col items-center shadow-sm"
      >
        <div className="flex flex-col items-center text-center">
          <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-300 font-medium mb-3 sm:mb-5">
            <span className="w-1.5 h-1.5 rounded-full bg-white" />
            <span>{t("kicker")}</span>
          </div>

          <h2 className="text-2xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white text-center max-w-3xl leading-[1.15] mb-3 sm:mb-4 flex flex-col items-center justify-center mx-auto gap-1">
            <span>{t("headingPart1")}</span>
            <span>{t("headingPart2")}</span>
          </h2>

          <p className="text-gray-300 max-w-2xl text-center text-xs sm:text-base md:text-lg mb-8 sm:mb-12 leading-relaxed font-normal px-2 sm:px-0">
            {t("subtitle")}
          </p>
        </div>

        {/* Logo grid. Cards share a fixed height and the logo files share a
            canvas, so every mark is centred on the same baseline. Each card
            links to the vendor with Scaliify UTM parameters. */}
        <ul className="w-full max-w-4xl grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3.5">
          {softwareTools.map((tool) => {
            const content = (
              <>
                <ToolLogo
                  id={tool.id}
                  className={tool.symbolOnly ? "h-5 sm:h-6" : "h-6 sm:h-7"}
                  sizes="(max-width: 640px) 120px, 160px"
                />
                {tool.symbolOnly && (
                  <span className="font-semibold text-[11px] sm:text-xs text-gray-900 tracking-tight">{tool.name}</span>
                )}
              </>
            );
            return (
              <li key={tool.id}>
                {tool.websiteUrl ? (
                  <a
                    href={withUtm(tool.websiteUrl, "software_grid", tool.id)}
                    target="_blank"
                    // No noreferrer: partners should see the visit came from Scaliify.
                    rel="noopener"
                    aria-label={t("visitPartner", { name: tool.name })}
                    className={`${CARD} hover:ring-2 hover:ring-brand-teal hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-brand-teal transition-all`}
                  >
                    {content}
                  </a>
                ) : (
                  <div className={CARD}>{content}</div>
                )}
              </li>
            );
          })}
        </ul>
      </motion.div>
    </section>
  );
}
