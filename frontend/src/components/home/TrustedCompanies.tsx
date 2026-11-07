"use client";

import { useTranslations } from "next-intl";
import Image from "next/image";
import { companies } from "@/data/companies";
import { motion } from "framer-motion";
import { FADE_UP } from "@/lib/motion";

export function TrustedCompanies() {
  const t = useTranslations("trustedCompanies");
  return (
    <section
      id="companies"
      className="w-full bg-white py-14 sm:py-20 px-4 sm:px-6 md:px-8 lg:px-12 xl:px-16"
    >
      <div className="max-w-6xl mx-auto flex flex-col items-center">
        {/* Section Heading */}
        <motion.div
          {...FADE_UP}
          whileInView={FADE_UP.animate}
          viewport={FADE_UP.viewport}
          className="text-center mb-8 sm:mb-14 px-2"
        >
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-[40px] font-bold tracking-tight text-gray-900 leading-tight">
            {t("heading")}
          </h2>
        </motion.div>

        {/* Clean Logo Grid with 10 official partner logos */}
        <motion.div
          {...FADE_UP}
          whileInView={FADE_UP.animate}
          viewport={FADE_UP.viewport}
          className="w-full grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4.5 max-w-[1200px]"
        >
          {companies.map((company) => (
            <a
              key={company.id}
              href={company.websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              title={`Visit ${company.name}`}
              aria-label={`Visit official ${company.name} website`}
              className="bg-white rounded-xl sm:rounded-2xl border border-gray-200/80 hover:border-[#81D8D0] hover:shadow-md transition-all duration-300 py-4 px-4 sm:py-5 sm:px-6 flex items-center justify-center cursor-pointer select-none group min-h-[70px] sm:min-h-[82px] relative overflow-hidden"
            >
              <div className="relative w-full h-8 sm:h-10 flex items-center justify-center">
                <Image
                  src={company.logoUrl}
                  alt={`${company.name} logo`}
                  fill
                  loading="lazy"
                  className="object-contain transition-transform duration-300 ease-out group-hover:scale-105"
                  sizes="(max-width: 640px) 45vw, (max-width: 1024px) 25vw, 18vw"
                />
              </div>
            </a>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
