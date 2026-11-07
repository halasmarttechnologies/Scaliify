import { CompanyLogo } from "@/components/ui/CompanyLogo";

// ─────────────────────────────────────────────────────────────
// Data
// ─────────────────────────────────────────────────────────────

const COMPANIES = [
  { id: "softwareone", name: "SoftwareOne", url: "https://www.softwareone.com", colSpan: false },
  { id: "westbridge",  name: "Westbridge",  url: "https://www.westbridge-advisory.com", colSpan: false },
  { id: "krones",      name: "KRONES AG",   url: "https://www.krones.com", colSpan: false },
  { id: "symrise",     name: "Symrise",     url: "https://www.symrise.com", colSpan: false },
  { id: "think-cell",  name: "think-cell",  url: "https://www.think-cell.com", colSpan: true  },
] as const;


// ─────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────

export function HeroTrustBar() {
  return (
    <div className="mt-14 sm:mt-16 w-full max-w-5xl grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6 sm:gap-8 pt-8 border-t border-white/10 text-center items-center justify-items-center">
      {COMPANIES.map(({ id, name, url, colSpan }) => (
        <div
          key={id}
          className={colSpan ? "flex items-center justify-center col-span-2 sm:col-span-1" : "flex items-center justify-center"}
        >
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            title={`Visit ${name}`}
            className="flex items-center gap-2.5 opacity-85 hover:opacity-100 hover:scale-105 transition-all cursor-pointer group"
          >
            <CompanyLogo id={id} className="w-5 h-5 sm:w-6 sm:h-6" />
            <span className="font-bold text-base sm:text-lg tracking-tight text-white group-hover:text-brand-teal transition-colors">
              {name}
            </span>
          </a>
        </div>
      ))}
    </div>
  );
}
