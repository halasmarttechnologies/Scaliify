"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { GuideRequestCard } from "./support/GuideRequestCard";
import { NewsletterCard } from "./support/NewsletterCard";

interface SupportFromDayOneProps {
  className?: string;
}

const TEAM_AVATARS = [
  { src: "/avatars/catherine.jpg", alt: "Catherine" },
  { src: "/avatars/silvia.jpg", alt: "Silvia" },
  { src: "/avatars/felix.jpg", alt: "Felix" },
];

/** "Support from day one" section: tailored HR guides + monthly newsletter. */
export function SupportFromDayOne({ className = "" }: SupportFromDayOneProps) {
  const t = useTranslations("supportFromDayOne");

  return (
    <section className={`w-full bg-white pb-20 sm:pb-28 px-4 sm:px-6 lg:px-8 border-t border-gray-100 ${className}`}>
      <div className="max-w-6xl mx-auto">
        <div className="text-center pt-16 sm:pt-20 mb-10 sm:mb-14 flex flex-col items-center">
          <p className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.2em] text-[#4FB8AA] mb-3">{t("kicker")}</p>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-gray-950 mb-4">{t("heading")}</h2>
          <p className="text-xs sm:text-sm md:text-base text-gray-600 max-w-2xl mx-auto leading-relaxed mb-6">{t("subtitle")}</p>
          <Link
            href="/lets-talk"
            className="inline-flex items-center justify-center bg-black text-white text-xs sm:text-sm font-bold px-6 sm:px-7 py-3 rounded-full hover:bg-gray-900 transition-all shadow-md active:scale-95 cursor-pointer"
          >
            {t("bookConsultation")}
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 items-stretch mb-12">
          <GuideRequestCard />
          <NewsletterCard />
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-8 pt-4 select-none">
          <div className="flex items-center gap-2">
            <div className="flex items-center -space-x-2">
              {TEAM_AVATARS.map((avatar) => (
                <div key={avatar.src} className="relative w-6 h-6 rounded-full overflow-hidden border border-white shadow-2xs">
                  <Image src={avatar.src} alt={avatar.alt} fill sizes="24px" className="object-cover" />
                </div>
              ))}
            </div>
            <span className="text-xs font-semibold text-gray-700">{t("dedicatedTeam")}</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-semibold text-gray-700">{t("prioritySupport")}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
