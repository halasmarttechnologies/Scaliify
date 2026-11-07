import React from "react";

interface CompanyLogoProps {
  id: string;
  className?: string;
  alt?: string;
}

const REAL_COMPANY_LOGOS: Record<string, { src: string; alt: string }> = {
  softwareone: { src: "/companies/logo-1.png", alt: "SoftwareONE" },
  krones: { src: "/companies/logo-2.png", alt: "KRONES" },
  westbridge: { src: "/companies/logo-3.png", alt: "Westbridge" },
  symrise: { src: "/companies/logo-4.png", alt: "Symrise" },
  audi: { src: "/companies/logo-5.png", alt: "Audi" },
  tscnet: { src: "/companies/logo-6.png", alt: "TSCNET Services" },
  "think-cell": { src: "/companies/logo-7.png", alt: "think-cell" },
  thinkcell: { src: "/companies/logo-7.png", alt: "think-cell" },
  "trb-chemedica": { src: "/companies/logo-8.png", alt: "TRB Chemedica" },
  trb: { src: "/companies/logo-8.png", alt: "TRB Chemedica" },
  icig: { src: "/companies/logo-9.png", alt: "ICIG" },
  harrer: { src: "/companies/logo-10.png", alt: "Harrer Ingenieure" },
  amsilk: { src: "/companies/logo-11.png", alt: "AMSilk" },
  armedangels: { src: "/companies/logo-13.png", alt: "ARMEDANGELS" },
  idnow: { src: "/companies/logo-14.png", alt: "IDnow" },
};

export const CompanyLogo = React.memo(function CompanyLogo({
  id,
  className = "w-6 h-6 flex-shrink-0",
  alt,
}: CompanyLogoProps) {
  const normalizedId = id.toLowerCase().replace(/[^a-z0-9-]/g, "");
  const realLogo = REAL_COMPANY_LOGOS[normalizedId] || REAL_COMPANY_LOGOS[id.toLowerCase()];

  if (realLogo) {
    return (
      <span className={`relative inline-flex items-center justify-center shrink-0 ${className}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={realLogo.src}
          alt={alt || realLogo.alt}
          className="w-full h-full object-contain"
          loading="lazy"
        />
      </span>
    );
  }

  // Fallback for takkt / tiemeyer with official typography & branding
  switch (normalizedId) {
    case "takkt":
      return (
        <span className={`inline-flex items-center justify-center font-extrabold tracking-tight text-[#00A396] text-xs px-1.5 py-0.5 rounded bg-teal-50 border border-teal-200/50 ${className}`}>
          TAKKT
        </span>
      );
    case "tiemeyer":
      return (
        <span className={`inline-flex items-center justify-center font-black tracking-wider text-[#E11D48] text-xs px-1.5 py-0.5 rounded bg-rose-50 border border-rose-200/50 ${className}`}>
          TIEMEYER
        </span>
      );
    default:
      return (
        <span className={`inline-flex items-center justify-center font-bold text-gray-700 text-xs px-1.5 py-0.5 rounded bg-gray-100 ${className}`}>
          {id.slice(0, 3).toUpperCase()}
        </span>
      );
  }
});
