"use client";

import { useState } from "react";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { useLocale } from "next-intl";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Users,
  Layers,
  Scale,
  Sparkles,
  ShieldCheck,
  Building2,
  TrendingUp,
  Code2,
  ChevronDown,
  ExternalLink,
  Clock,
  Send,
  Loader2,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { AnimatedStatCounter } from "@/components/common/AnimatedStatCounter";
import { BookingLeadSection } from "@/components/common/BookingLeadSection";
import { BlogSection } from "@/components/home/BlogSection";
import { ToolLogo } from "@/components/ui/ToolLogo";
import { submitLead } from "@/lib/api";
import {
  formInput,
  formStack,
  formRow,
  formTextarea,
  formCheckbox,
  formCheckboxLabel,
  formError,
} from "@/lib/formStyles";

/* ========================================================================= */
/* TYPES & MOCKUP PARTNERSHIP DIRECTORY DATA                                 */
/* ========================================================================= */

type PartnerCategory = "all" | "software" | "specialists" | "legal_payroll" | "advisory_vc";

interface MockupPartner {
  id: string;
  name: string;
  category: "software" | "specialists" | "legal_payroll" | "advisory_vc";
  badgeEn: string;
  badgeDe: string;
  regionEn: string;
  regionDe: string;
  toolLogoId?: string;
  avatars?: string[];
  iconType?: "scale" | "building" | "trending" | "shield" | "code";
  descEn: string;
  descDe: string;
  tagsEn: string[];
  tagsDe: string[];
  websiteUrl?: string;
}

const mockupPartners: MockupPartner[] = [
  {
    id: "personio",
    name: "Personio",
    category: "software",
    badgeEn: "Certified Implementation Partner",
    badgeDe: "Zertifizierter Implementierungspartner",
    regionEn: "DACH & European Union",
    regionDe: "DACH & Europäische Union",
    toolLogoId: "personio",
    descEn:
      "Scaliify delivers unbiased client rollouts, bespoke DATEV payroll mappings, and automated employee lifecycle workflows for Personio clients.",
    descDe:
      "Scaliify übernimmt unabhängige Client-Rollouts, maßgeschneiderte DATEV-Lohnmappings und automatisierte Lifecycle-Workflows für Personio-Kunden.",
    tagsEn: ["Core HRIS", "DATEV Connect", "Absence & Attendance", "DACH Focus"],
    tagsDe: ["Core HRIS", "DATEV Connect", "Zeiterfassung & Abwesenheit", "DACH-Fokus"],
    websiteUrl: "https://www.personio.com",
  },
  {
    id: "hibob",
    name: "HiBob",
    category: "software",
    badgeEn: "Modern People Platform Partner",
    badgeDe: "Lösungspartner Moderne HR",
    regionEn: "Pan-European & Global",
    regionDe: "Europaweit & Global",
    toolLogoId: "tellent-manage",
    descEn:
      "Partnering to deploy multi-entity organizational charts, agile feedback cycles, and culture engagement modules across fast-scaling tech companies.",
    descDe:
      "Partnerschaft zur Implementierung von Multi-Entity-Strukturen, agilen Feedback-Zyklen und Kultur-Modulen für wachsende Tech-Unternehmen.",
    tagsEn: ["Global HRIS", "Multi-Entity", "Culture & Feedback", "Custom Webhooks"],
    tagsDe: ["Globales HRIS", "Multi-Entity", "Kultur & Feedback", "Eigene Webhooks"],
    websiteUrl: "https://www.hibob.com",
  },
  {
    id: "deel",
    name: "Deel",
    category: "software",
    badgeEn: "Global EOR & Payroll Alliance",
    badgeDe: "Globaler EOR- & Payroll-Partner",
    regionEn: "Global & UAE Hub",
    regionDe: "Global & Hub Dubai",
    toolLogoId: "deel",
    descEn:
      "Empowering scaleups expanding across European borders and the UAE with compliant international hiring, contractor management, and global payroll.",
    descDe:
      "Unterstützung von Scale-ups bei grenzüberschreitenden Einstellungen in Europa und den VAE mit compliantem EOR, Freelancer-Management und Payroll.",
    tagsEn: ["Global EOR", "Contractor Management", "UAE Expansion", "Cross-Border"],
    tagsDe: ["Globales EOR", "Freelancer-Management", "VAE-Expansion", "Cross-Border"],
    websiteUrl: "https://www.deel.com",
  },
  {
    id: "interim-leaders",
    name: "Interim People Leadership Guild",
    category: "specialists",
    badgeEn: "Vetted Executive Interim Network",
    badgeDe: "Geprüftes Interim-Führungsnetzwerk",
    regionEn: "Berlin • Munich • Zurich • Dubai",
    regionDe: "Berlin • München • Zürich • Dubai",
    avatars: ["/avatars/felix.jpg", "/avatars/maya.jpg"],
    descEn:
      "Fractional Chief People Officers and Interim VPs embedded within Series A to Pre-IPO scaleups during rapid growth or leadership transitions.",
    descDe:
      "Interim Chief People Officers und VPs People, die in Series-A- bis Pre-IPO-Unternehmen bei starkem Wachstum oder Umstrukturierungen führen.",
    tagsEn: ["Fractional CPO", "Interim VP People", "Series A-C", "Change Management"],
    tagsDe: ["Fractional CPO", "Interim VP People", "Series A-C", "Change Management"],
  },
  {
    id: "leapsome",
    name: "Leapsome",
    category: "software",
    badgeEn: "Performance & Enablement Partner",
    badgeDe: "Performance & Enablement Partner",
    regionEn: "DACH & European Union",
    regionDe: "DACH & Europäische Union",
    toolLogoId: "leapsome",
    descEn:
      "Collaborating on company-wide competency frameworks, structured 360 review cycles, and measurable OKR goal alignment systems.",
    descDe:
      "Gemeinsame Ausarbeitung von Kompetenzrastern, strukturierten 360-Grad-Reviews und messbaren OKR-Zielsystemen für wachsende Teams.",
    tagsEn: ["Performance Reviews", "360 Feedback", "OKRs", "Competency Matrix"],
    tagsDe: ["Performance Reviews", "360-Grad-Feedback", "OKRs", "Kompetenzraster"],
    websiteUrl: "https://www.leapsome.com",
  },
  {
    id: "vanguard-law",
    name: "Vanguard Employment Counsel",
    category: "legal_payroll",
    badgeEn: "Specialized Labor Law Alliance",
    badgeDe: "Spezialisierte Arbeitsrecht-Allianz",
    regionEn: "Germany & Austria",
    regionDe: "Deutschland & Österreich",
    iconType: "scale",
    descEn:
      "Strategic sparring on Works Council negotiations (§87 BetrVG), employment contracts, IP assignment, and regulatory workforce compliance.",
    descDe:
      "Strategisches Sparring bei Betriebsratverhandlungen (§ 87 BetrVG), Arbeitsverträgen, IP-Klauseln und arbeitsrechtlicher Compliance.",
    tagsEn: ["Arbeitsrecht", "Works Council §87", "Contract Design", "Compliance"],
    tagsDe: ["Arbeitsrecht", "Betriebsrat § 87", "Vertragsgestaltung", "Compliance"],
  },
  {
    id: "hris-engineers",
    name: "HRIS Integration & API Collective",
    category: "specialists",
    badgeEn: "Technical Architecture Experts",
    badgeDe: "Technische Architektur-Experten",
    regionEn: "Pan-European (Remote)",
    regionDe: "Europaweit (Remote)",
    avatars: ["/avatars/catherine.jpg", "/avatars/mo.jpg"],
    descEn:
      "Specialized engineers engineering custom REST API middleware, webhook synchronizations, and legacy database migrations between HRIS and ERPs.",
    descDe:
      "Spezialisierte Entwickler für individuelle REST-APIs, Webhook-Pipelines und Migrationen von Altdaten zwischen HRIS- und ERP-Systemen.",
    tagsEn: ["REST APIs", "Webhooks", "ERP Integration", "Data Migration"],
    tagsDe: ["REST APIs", "Webhooks", "ERP-Anbindung", "Datenmigration"],
  },
  {
    id: "workmotion",
    name: "Workmotion",
    category: "software",
    badgeEn: "European Hiring & EOR Alliance",
    badgeDe: "Europäische Hiring- & EOR-Allianz",
    regionEn: "Pan-European",
    regionDe: "Europaweit",
    toolLogoId: "workmotion",
    descEn:
      "Assisting European scaleups to onboard and manage cross-border team members seamlessly with localized employment agreements across 160+ countries.",
    descDe:
      "Unterstützung europäischer Scale-ups bei der rechtssicheren Einstellung internationaler Talente über lokale Arbeitsverträge in 160+ Ländern.",
    tagsEn: ["European EOR", "Remote Work", "Compliance", "Rapid Expansion"],
    tagsDe: ["Europäisches EOR", "Remote Work", "Compliance", "Schnelle Expansion"],
    websiteUrl: "https://www.workmotion.com",
  },
  {
    id: "datev-payroll",
    name: "DATEV & Tax Advisory Circle",
    category: "legal_payroll",
    badgeEn: "Certified Payroll Synchronisation",
    badgeDe: "Zertifizierte Lohnabrechnungs-Allianz",
    regionEn: "Germany",
    regionDe: "Deutschland",
    iconType: "building",
    descEn:
      "Seamless integration between modern HR systems and Steuerberater DATEV Lodas / Lohn & Gehalt accounts for zero-error monthly payroll execution.",
    descDe:
      "Nahtlose Verbindung moderner HR-Tools mit Steuerberater-DATEV (Lodas / Lohn & Gehalt) für fehlerfreie monatliche Gehaltsabrechnungen.",
    tagsEn: ["DATEV Lodas", "Lohn & Gehalt", "Steuerberater Link", "Zero-Error Payroll"],
    tagsDe: ["DATEV Lodas", "Lohn & Gehalt", "Steuerberater-Link", "Fehlerfreie Payroll"],
  },
  {
    id: "scaleup-vc-network",
    name: "European Scaleup Investor Network",
    category: "advisory_vc",
    badgeEn: "Preferred VC People Ops Partner",
    badgeDe: "Bevorzugter VC-People-Ops-Partner",
    regionEn: "Berlin • London • Zurich",
    regionDe: "Berlin • London • Zürich",
    iconType: "trending",
    descEn:
      "Providing Venture Capital and Private Equity portfolios with People Due Diligence, organizational health checks, and rapid post-funding scaling.",
    descDe:
      "Begleitung von Venture-Capital- und Private-Equity-Portfolios mit People Due Diligence, HR-Audits und schnellem Skalieren nach Finanzierungsrunden.",
    tagsEn: ["Portfolio Support", "People Due Diligence", "Post-Round Scaling", "Founder Sparring"],
    tagsDe: ["Portfolio-Support", "People Due Diligence", "Post-Funding-Scale", "Gründer-Sparring"],
  },
  {
    id: "scheinselbststaendigkeit-audit",
    name: "Contractor Status Assessment Alliance",
    category: "legal_payroll",
    badgeEn: "Statusfeststellung & DRV Risk Audit",
    badgeDe: "Statusfeststellung & DRV-Audit",
    regionEn: "DACH Region",
    regionDe: "DACH-Region",
    iconType: "shield",
    descEn:
      "Safeguarding clients and independent specialists through structured classification audits, DRV clearing procedures, and compliant service contracts.",
    descDe:
      "Schutz von Unternehmen und Freelancern durch strukturierte Statusprüfungen, DRV-Clearingverfahren und rechtssichere Dienstverträge.",
    tagsEn: ["Statusfeststellung", "DRV Compliance", "Freelance Audits", "Risk Mitigation"],
    tagsDe: ["Statusfeststellung", "DRV-Compliance", "Freelance-Audits", "Risikominimierung"],
  },
  {
    id: "comp-equity-collective",
    name: "Comp & Equity Architecture Guild",
    category: "specialists",
    badgeEn: "Compensation Benchmark Specialists",
    badgeDe: "Vergütungs- & Equity-Spezialisten",
    regionEn: "DACH & International",
    regionDe: "DACH & International",
    avatars: ["/avatars/silvia.jpg", "/avatars/pim.jpg"],
    descEn:
      "Architecting competitive salary bands, ESOP/VSOP phantom stock models, and European total reward strategies that attract top-tier global talent.",
    descDe:
      "Gestaltung wettbewerbsfähiger Gehaltsbänder, VSOP/ESOP-Beteiligungsmodelle und europäischer Vergütungsstrategien für Top-Talente.",
    tagsEn: ["VSOP / ESOP", "Salary Bands", "DACH Benchmarks", "Total Rewards"],
    tagsDe: ["VSOP / ESOP", "Gehaltsbänder", "DACH-Benchmarks", "Total Rewards"],
  },
];

/* ========================================================================= */
/* MAIN PARTNERSHIPS CLIENT COMPONENT                                        */
/* ========================================================================= */

export function PartnershipsClient() {
  const locale = useLocale();
  const isDe = locale === "de";

  // Selected filter in Mockup Showcase
  const [selectedCategory, setSelectedCategory] = useState<PartnerCategory>("all");

  // Track selection inside the application form
  const [selectedTrack, setSelectedTrack] = useState<string>("freelancer");

  // Lead Form State
  const [formState, setFormState] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    companyOrPractice: "",
    message: "",
    consent: true,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // FAQ open item
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Filtered mockup partners
  const filteredPartners =
    selectedCategory === "all"
      ? mockupPartners
      : mockupPartners.filter((p) => p.category === selectedCategory);

  // Pre-select track and scroll smoothly to form
  const handleSelectTrack = (trackId: string) => {
    setSelectedTrack(trackId);
    const formElement = document.getElementById("apply-form");
    if (formElement) {
      formElement.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleSubmitApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!formState.firstName || !formState.lastName || !formState.email) {
      setSubmitError(
        isDe
          ? "Bitte füllen Sie alle erforderlichen Felder aus."
          : "Please fill in all required fields."
      );
      return;
    }

    if (!formState.consent) {
      setSubmitError(
        isDe
          ? "Bitte bestätigen Sie die Datenschutzerklärung."
          : "Please consent to the privacy policy."
      );
      return;
    }

    setIsSubmitting(true);

    try {
      const trackLabel =
        selectedTrack === "freelancer"
          ? "Independent HR Specialist / Interim"
          : selectedTrack === "software"
          ? "HR Software / Platform Vendor"
          : selectedTrack === "alliance"
          ? "Legal, Accounting or VC Alliance"
          : "General Strategic Partnership";

      const combinedComments = [
        `[PARTNERSHIP APPLICATION]`,
        `Selected Track: ${trackLabel}`,
        `Company / Practice: ${formState.companyOrPractice || "Not specified"}`,
        `Phone: ${formState.phone || "Not provided"}`,
        `Details / Pitch: ${formState.message || "No additional message"}`,
      ].join("\n");

      const res = await submitLead({
        firstName: formState.firstName,
        lastName: formState.lastName,
        email: formState.email,
        companyName: formState.companyOrPractice || "Independent Partner",
        jobTitle: trackLabel,
        phone: formState.phone,
        comments: combinedComments,
        source: "partnerships_page_application",
      });

      if (res.success) {
        setSubmitted(true);
      } else {
        setSubmitError(
          res.error ||
            (isDe
              ? "Ein Fehler ist aufgetreten. Bitte versuchen Sie es erneut."
              : "An error occurred. Please try again.")
        );
      }
    } catch {
      setSubmitError(
        isDe
          ? "Netzwerkfehler. Bitte prüfen Sie Ihre Verbindung."
          : "Network error. Please check your connection."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const faqItems = [
    {
      qEn: "Does Scaliify charge freelancers any fee or take a cut of their billable rate?",
      qDe: "Verlangt Scaliify von Freelancern eine Gebühr oder einen Anteil am Tagessatz?",
      aEn: "No. We believe in honest, transparent, professional partnerships. Scaliify never charges freelance specialists any platform, membership, or finder fees. Project rates are agreed upon transparently, and you keep 100% of your agreed billable daily or hourly rate.",
      aDe: "Nein. Wir stehen für transparente und faire Partnerschaften. Scaliify erhebt weder Mitglieds- noch Vermittlungsgebühren von freien HR-Expert:innen. Die Tagessätze werden transparent vereinbart, und Sie behalten 100 % Ihres vereinbarten Honorars.",
    },
    {
      qEn: "Do you accept commissions or referral kickbacks from HR software vendors?",
      qDe: "Akzeptieren Sie Provisionen oder Kickbacks von HR-Softwareanbietern?",
      aEn: "Never. Vendor neutrality is the foundational principle of Scaliify. We do not accept referral kickbacks, sales commissions, or hidden affiliate bonuses from any software provider. Our recommendations in the HR Tool Finder and client projects are 100% impartial and based solely on the client's needs.",
      aDe: "Niemals. Herstellerunabhängigkeit ist das Fundament unserer Beratung. Wir nehmen keine Vertriebsprovisionen, Kickbacks oder Affiliate-Zahlungen von Softwareanbietern an. Alle Empfehlungen im HR Tool Finder und in Kundenprojekten sind zu 100 % unabhängig und orientieren sich rein an den Kundenanforderungen.",
    },
    {
      qEn: "What qualifications do freelance specialists need to join the Scaliify network?",
      qDe: "Welche Qualifikationen benötigen HR-Spezialist:innen für das Scaliify-Netzwerk?",
      aEn: "We collaborate with experienced People & Culture practitioners with 5+ years of operational track record in DACH or high-velocity international scaleups. Key disciplines include Interim Heads of People/VPs, HRIS implementation consultants, senior recruiters, and compensation/compliance specialists.",
      aDe: "Wir arbeiten mit erfahrenen People-&-Culture-Expert:innen zusammen, die mindestens 5 Jahre praktische Erfahrung im DACH-Raum oder in internationalen Scale-ups vorweisen können. Typische Rollen sind Interim Heads/VPs of People, HRIS-Berater:innen, Senior Recruiter:innen und Vergütungs- oder Arbeitsrechtsexpert:innen.",
    },
    {
      qEn: "How do you work with employment law firms, tax advisors, and VC funds?",
      qDe: "Wie arbeitet Scaliify mit Arbeitsrechtskanzleien, Steuerberatern und VCs zusammen?",
      aEn: "We act as the operational implementation bridge. When an employment lawyer designs a new contract matrix or Betriebsrat agreement, our specialists roll it out operationally and configure the HR systems. For tax advisors, we ensure automated, clean DATEV payroll exports. For VCs, we deliver rapid People Due Diligence and scaleup talent structures.",
      aDe: "Wir agieren als operative Brücke. Wenn eine Kanzlei neue Verträge oder Betriebsvereinbarungen aufsetzt, sorgen wir für die operative Umsetzung und Systemkonfiguration. Für Steuerberater stellen wir saubere DATEV-Exporte sicher, und für VCs führen wir People Due Diligence sowie Skalierungsprojekte im Portfolio durch.",
    },
    {
      qEn: "Can international or UAE-based companies and specialists partner with Scaliify?",
      qDe: "Können internationale oder in den VAE ansässige Partner mit Scaliify kooperieren?",
      aEn: "Yes, absolutely. While we maintain deep roots across Germany, Austria, and Switzerland, Scaliify is headquartered in Dubai and operates with an agile international footprint. We actively partner with global HR platforms, cross-border EOR providers, and bilingual specialists across both Europe and the Middle East.",
      aDe: "Ja, absolut. Neben unserer tiefen Verwurzelung im DACH-Raum hat Scaliify seinen globalen Hauptsitz in Dubai. Wir kooperieren intensiv mit globalen HR-Plattformen, EOR-Anbietern und bilingualen Spezialist:innen, die Unternehmen bei der Expansion zwischen Europa und den VAE unterstützen.",
    },
  ];

  return (
    <main className="w-full bg-white overflow-hidden text-black font-sans">
      {/* ============================================================ */}
      {/* 1. HERO SECTION                                              */}
      {/* ============================================================ */}
      <section className="w-full relative overflow-hidden bg-gradient-to-bl from-[#81D8D0]/35 via-white/80 to-white pt-28 sm:pt-36 lg:pt-40 pb-16 sm:pb-24 px-4 sm:px-6 lg:px-8 border-b border-gray-100">
        {/* Ambient Radial Tiffany Glows */}
        <div className="absolute -top-20 -right-20 sm:-top-28 sm:-right-28 w-[600px] sm:w-[800px] h-[500px] sm:h-[650px] bg-[radial-gradient(ellipse_at_top_right,rgba(129,216,208,0.85)_0%,rgba(129,216,208,0.55)_35%,rgba(91,199,188,0.25)_60%,transparent_80%)] pointer-events-none blur-3xl -z-0" />
        <div className="absolute top-0 right-1/4 w-[450px] h-[300px] bg-[radial-gradient(circle,rgba(129,216,208,0.45)_0%,transparent_70%)] pointer-events-none blur-2xl -z-0" />

        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center relative z-10">
          {/* Left Column: Heading, Value Props & Actions */}
          <div className="lg:col-span-7 flex flex-col items-start text-left">
            {/* Kicker Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/90 border border-[#81D8D0]/60 shadow-xs mb-4">
              <span className="w-2 h-2 rounded-full bg-[#00D2C4] animate-pulse" />
              <p className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.2em] text-[#05434B]">
                {isDe ? "PARTNERSCHAFTEN & ÖKOSYSTEM" : "PARTNERSHIPS & ALLIANCES"}
              </p>
            </div>

            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-black leading-[1.12] mb-5">
              {isDe
                ? "Gemeinsam wachsen: Das Scaliify-Ökosystem & strategische Partnerschaften"
                : "Scale Together: The Scaliify Ecosystem & Strategic Partnerships"}
            </h1>

            <p className="text-sm sm:text-base text-gray-700 leading-relaxed mb-6 max-w-xl">
              {isDe
                ? "Wir verbinden unabhängige HR-Spezialist:innen, führende Software-Plattformen und strategische Berater zu einem schlagkräftigen People-Operations-Ökosystem im DACH-Raum und weltweit."
                : "We bring independent HR specialists, modern software platforms, and strategic professional advisors into one high-impact People Operations ecosystem across DACH and globally."}
            </p>

            {/* 3 Core Highlight Pillars */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full mb-8">
              <div className="bg-white/90 rounded-2xl p-3 border border-gray-200/80 shadow-2xs">
                <div className="flex items-center gap-1.5 text-xs font-bold text-gray-900 mb-0.5">
                  <CheckCircle2 className="w-4 h-4 text-[#00D2C4] shrink-0" />
                  <span>{isDe ? "0 % Gebühr" : "0% Freelance Cut"}</span>
                </div>
                <p className="text-[11px] text-gray-600 leading-tight">
                  {isDe ? "100 % Ihres vereinbarten Tagessatzes" : "You keep 100% of your billable day rate"}
                </p>
              </div>

              <div className="bg-white/90 rounded-2xl p-3 border border-gray-200/80 shadow-2xs">
                <div className="flex items-center gap-1.5 text-xs font-bold text-gray-900 mb-0.5">
                  <ShieldCheck className="w-4 h-4 text-[#00D2C4] shrink-0" />
                  <span>{isDe ? "Herstellerneutral" : "100% Neutral"}</span>
                </div>
                <p className="text-[11px] text-gray-600 leading-tight">
                  {isDe ? "Keine Kickbacks oder Provisionen" : "Zero software kickbacks or commissions"}
                </p>
              </div>

              <div className="bg-white/90 rounded-2xl p-3 border border-gray-200/80 shadow-2xs">
                <div className="flex items-center gap-1.5 text-xs font-bold text-gray-900 mb-0.5">
                  <Clock className="w-4 h-4 text-[#00D2C4] shrink-0" />
                  <span>{isDe ? "48h-Turnaround" : "48h Match"}</span>
                </div>
                <p className="text-[11px] text-gray-600 leading-tight">
                  {isDe ? "Schnelles Projekt-Matching" : "Rapid client mandate alignment"}
                </p>
              </div>
            </div>

            {/* Hero Action Buttons */}
            <div className="flex flex-wrap items-center gap-3.5 sm:gap-4 w-full sm:w-auto">
              <a
                href="#apply-form"
                className="group relative w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 sm:px-8 py-3.5 rounded-full text-xs sm:text-sm font-extrabold text-brand-dark bg-gradient-to-b from-brand-teal-light via-brand-teal to-brand-teal-deep shadow-[0_4px_22px_rgba(129,216,208,0.65)] border border-white/80 hover:shadow-[0_6px_28px_rgba(129,216,208,0.95)] hover:scale-[1.03] active:scale-[0.98] transition-all duration-300 overflow-hidden cursor-pointer"
              >
                <span className="absolute inset-x-0 top-0 h-[48%] bg-gradient-to-b from-white/75 to-transparent rounded-t-full pointer-events-none" />
                <span className="relative z-10 tracking-tight font-extrabold">
                  {isDe ? "Als Partner bewerben" : "Apply for Partnership"}
                </span>
                <ArrowRight className="relative z-10 w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </a>

              <a
                href="#partnership-tracks"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-bold text-black border border-gray-300 hover:border-[#2B4C55] px-6 py-3.5 rounded-full transition-all hover:bg-gray-50 cursor-pointer"
              >
                <span>{isDe ? "Partnerschafts-Modelle erkunden" : "Explore Partnership Tracks"}</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#2B4C55]" />
              </a>
            </div>
          </div>

          {/* Right Column: Layered Interactive Ecosystem Showcase Card */}
          <div className="lg:col-span-5 relative flex items-center justify-center">
            <div className="w-full bg-white/95 backdrop-blur-md rounded-[28px] p-6 sm:p-7 border border-gray-200/90 shadow-[0_15px_45px_rgba(0,0,0,0.06)] relative">
              {/* Card Header Status */}
              <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-5">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#00D2C4] shadow-[0_0_8px_#00D2C4]" />
                  <span className="text-xs font-bold text-gray-900 tracking-tight">
                    {isDe ? "Scaliify Partner-Netzwerk" : "Scaliify Partner Network"}
                  </span>
                </div>
                <span className="inline-flex items-center text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#81D8D0]/20 text-[#05434B]">
                  {isDe ? "Aktiv & Offen" : "Live & Accepting"}
                </span>
              </div>

              {/* Network Stats & Specialist Preview Avatars */}
              <div className="bg-gradient-to-br from-gray-50 to-white rounded-2xl p-4 border border-gray-100 mb-5">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                      {isDe ? "Geprüfte Spezialist:innen" : "Vetted Specialists"}
                    </p>
                    <p className="text-2xl font-black text-black">150+</p>
                  </div>
                  {/* Diverse Avatar Cluster */}
                  <div className="flex items-center -space-x-2.5">
                    <div className="relative w-8 h-8 rounded-full border-2 border-white overflow-hidden shadow-xs">
                      <Image src="/avatars/felix.jpg" alt="Specialist Felix" fill className="object-cover" />
                    </div>
                    <div className="relative w-8 h-8 rounded-full border-2 border-white overflow-hidden shadow-xs">
                      <Image src="/avatars/catherine.jpg" alt="Specialist Catherine" fill className="object-cover" />
                    </div>
                    <div className="relative w-8 h-8 rounded-full border-2 border-white overflow-hidden shadow-xs">
                      <Image src="/avatars/mo.jpg" alt="Specialist Mo" fill className="object-cover" />
                    </div>
                    <div className="relative w-8 h-8 rounded-full border-2 border-white overflow-hidden shadow-xs">
                      <Image src="/avatars/silvia.jpg" alt="Specialist Silvia" fill className="object-cover" />
                    </div>
                    <div className="w-8 h-8 rounded-full bg-[#05434B] text-white text-[10px] font-bold flex items-center justify-center border-2 border-white shadow-xs">
                      +146
                    </div>
                  </div>
                </div>

                <div className="h-1.5 w-full bg-gray-200 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-[#81D8D0] to-[#05434B] w-[88%]" />
                </div>
                <div className="flex justify-between items-center text-[10px] text-gray-500 mt-1.5">
                  <span>{isDe ? "DACH & Europaweit" : "DACH & Pan-European"}</span>
                  <span className="font-semibold text-[#05434B]">{isDe ? "Interim & Fest" : "Fractional & Interim"}</span>
                </div>
              </div>

              {/* 3 Interactive Track Cards in Mini Format */}
              <div className="space-y-2.5 mb-5">
                <button
                  type="button"
                  onClick={() => handleSelectTrack("freelancer")}
                  className="w-full text-left p-3 rounded-xl border border-gray-200/80 hover:border-[#81D8D0] bg-white hover:bg-[#81D8D0]/5 transition-all flex items-center justify-between group cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-[#81D8D0]/20 text-[#05434B] flex items-center justify-center font-bold text-xs shrink-0">
                      <Users className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-gray-900 group-hover:text-[#05434B]">
                        {isDe ? "HR-Freelancer & Interim" : "Freelance HR & Interim"}
                      </p>
                      <p className="text-[10px] text-gray-500">
                        {isDe ? "0 % Gebühr • Direkte Projekt-Mandate" : "0% fee cut • Direct client mandates"}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-[#05434B] group-hover:translate-x-0.5 transition-all" />
                </button>

                <button
                  type="button"
                  onClick={() => handleSelectTrack("software")}
                  className="w-full text-left p-3 rounded-xl border border-gray-200/80 hover:border-[#81D8D0] bg-white hover:bg-[#81D8D0]/5 transition-all flex items-center justify-between group cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-[#81D8D0]/20 text-[#05434B] flex items-center justify-center font-bold text-xs shrink-0">
                      <Layers className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-gray-900 group-hover:text-[#05434B]">
                        {isDe ? "HR-Software & Plattformen" : "HR Software & Platforms"}
                      </p>
                      <p className="text-[10px] text-gray-500">
                        {isDe ? "Tool Finder • Zertifizierte Rollouts" : "Tool Finder • Certified rollouts"}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-[#05434B] group-hover:translate-x-0.5 transition-all" />
                </button>

                <button
                  type="button"
                  onClick={() => handleSelectTrack("alliance")}
                  className="w-full text-left p-3 rounded-xl border border-gray-200/80 hover:border-[#81D8D0] bg-white hover:bg-[#81D8D0]/5 transition-all flex items-center justify-between group cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-[#81D8D0]/20 text-[#05434B] flex items-center justify-center font-bold text-xs shrink-0">
                      <Scale className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-gray-900 group-hover:text-[#05434B]">
                        {isDe ? "Recht, Steuern & VCs" : "Legal, Accounting & VCs"}
                      </p>
                      <p className="text-[10px] text-gray-500">
                        {isDe ? "Betriebsrat • DATEV • Due Diligence" : "Works Council • DATEV • Due Diligence"}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-[#05434B] group-hover:translate-x-0.5 transition-all" />
                </button>
              </div>

              {/* Bottom Guarantee Pill */}
              <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-600">
                <span className="flex items-center gap-1.5 font-medium">
                  <Sparkles className="w-3.5 h-3.5 text-[#05434B]" />
                  {isDe ? "Reaktionszeit unter 48h" : "Fast-track response < 48h"}
                </span>
                <a
                  href="#apply-form"
                  className="font-bold text-[#05434B] hover:underline"
                >
                  {isDe ? "Jetzt bewerben →" : "Apply now →"}
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 2. STATS BAR SECTION                                         */}
      {/* ============================================================ */}
      <section className="w-full bg-white py-12 sm:py-16 border-b border-gray-100 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10 text-center">
            {/* Stat 1 */}
            <div className="flex flex-col items-center">
              <p className="text-3xl sm:text-4xl md:text-5xl font-black text-black leading-none mb-2 tracking-tight">
                <AnimatedStatCounter value={150} suffix="+" />
              </p>
              <p className="text-xs sm:text-sm text-gray-700 font-semibold">
                {isDe ? "Spezialist:innen im globalen Netzwerk" : "Specialists in global network"}
              </p>
            </div>

            {/* Stat 2 */}
            <div className="flex flex-col items-center">
              <p className="text-3xl sm:text-4xl md:text-5xl font-black text-black leading-none mb-2 tracking-tight">
                <AnimatedStatCounter value={20} suffix="+" />
              </p>
              <p className="text-xs sm:text-sm text-gray-700 font-semibold">
                {isDe ? "HR- & Tech-Plattformen im Benchmark" : "HR platforms benchmarked independently"}
              </p>
            </div>

            {/* Stat 3 */}
            <div className="flex flex-col items-center">
              <p className="text-3xl sm:text-4xl md:text-5xl font-black text-black leading-none mb-2 tracking-tight">
                <AnimatedStatCounter value={100} suffix="+" />
              </p>
              <p className="text-xs sm:text-sm text-gray-700 font-semibold">
                {isDe ? "betreute Scale-up- & Mittelstands-Mandate" : "Scaleup & enterprise client mandates"}
              </p>
            </div>

            {/* Stat 4 */}
            <div className="flex flex-col items-center">
              <p className="text-3xl sm:text-4xl md:text-5xl font-black text-black leading-none mb-2 tracking-tight">
                48h
              </p>
              <p className="text-xs sm:text-sm text-gray-700 font-semibold">
                {isDe ? "Matching- & Onboarding-Turnaround" : "Mandate matching turnaround"}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 3. THREE CORE PARTNERSHIP TRACKS                             */}
      {/* ============================================================ */}
      <section
        id="partnership-tracks"
        className="w-full bg-[#f8fafc]/80 py-16 sm:py-24 px-4 sm:px-6 lg:px-8 border-b border-gray-100"
      >
        <div className="max-w-6xl mx-auto">
          {/* Section Header */}
          <div className="text-center max-w-3xl mx-auto mb-14 sm:mb-16">
            <p className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.2em] text-[#05434B] mb-3">
              {isDe ? "ZUSAMMENARBEITS-MODELLE" : "COLLABORATION MODELS"}
            </p>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-black leading-tight mb-4">
              {isDe
                ? "Drei Wege zur Partnerschaft mit Scaliify"
                : "Three Strategic Tracks Built for Mutual Success"}
            </h2>
            <p className="text-sm sm:text-base text-gray-600 leading-relaxed max-w-2xl mx-auto">
              {isDe
                ? "Wählen Sie das Modell, das zu Ihrer Praxis, Ihrer HR-Software oder Ihrer Kanzlei passt. Alle Kooperationen basieren auf maximaler Transparenz und gegenseitigem Mehrwert."
                : "Choose the track that fits your practice, HR software, or advisory firm. Every partnership is built on complete transparency, high standards, and mutual growth."}
            </p>
          </div>

          {/* 3 Cards Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
            {/* Track 1: Independent HR Freelancers & Interim */}
            <div className="bg-white rounded-3xl p-7 sm:p-9 border border-gray-200/90 hover:border-[#81D8D0]/70 shadow-[0_4px_25px_rgba(0,0,0,0.03)] hover:shadow-lg transition-all duration-300 flex flex-col justify-between group">
              <div>
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#5BC7BC] via-[#81D8D0] to-[#A8F5EE] text-[#05434B] flex items-center justify-center shrink-0 shadow-xs border border-white/70 mb-6 group-hover:scale-105 transition-transform">
                  <Users className="w-6 h-6 stroke-[2.2]" />
                </div>

                <span className="inline-block bg-[#81D8D0]/20 text-[#05434B] text-[10px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider mb-2">
                  {isDe ? "Für HR-Expert:innen & Interim" : "For Independent Practitioners"}
                </span>

                <h3 className="text-xl sm:text-2xl font-extrabold text-black mb-3">
                  {isDe ? "HR-Freelancer & Interim Leaders" : "Independent HR Freelancers & Interim"}
                </h3>

                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed mb-6 font-medium">
                  {isDe
                    ? "Für erfahrene Interim Heads of People, HR Business Partner, Tech-Recruiter und Comp-&-Ben-Spezialist:innen. Direkter Zugriff auf hochkarätige Mandate ohne unbezahlten Akquise-Aufwand."
                    : "For seasoned Interim Heads of People, HR Business Partners, Technical Recruiters, and Comp & Ben specialists seeking vetted client mandates without unbillable business development overhead."}
                </p>

                <div className="space-y-3 mb-8 pt-4 border-t border-gray-100">
                  <div className="flex items-start gap-2.5 text-xs text-gray-700">
                    <Check className="w-4 h-4 text-[#00D2C4] shrink-0 mt-0.5" />
                    <span>
                      {isDe
                        ? "100 % transparenter Tagessatz: Wir ziehen keine Provision von Ihrem Honorar ab"
                        : "100% transparent day rates: zero placement fees taken from your billables"}
                    </span>
                  </div>
                  <div className="flex items-start gap-2.5 text-xs text-gray-700">
                    <Check className="w-4 h-4 text-[#00D2C4] shrink-0 mt-0.5" />
                    <span>
                      {isDe
                        ? "Direkte Projektvermittlung bei geprüften Tech-Startups & Mittelständlern"
                        : "Direct project placement with vetted tech scaleups & mid-market companies"}
                    </span>
                  </div>
                  <div className="flex items-start gap-2.5 text-xs text-gray-700">
                    <Check className="w-4 h-4 text-[#00D2C4] shrink-0 mt-0.5" />
                    <span>
                      {isDe
                        ? "Fachliches Sparring & Community mit über 150 Kolleg:innen"
                        : "Peer sparring & backup within our 150+ specialist community"}
                    </span>
                  </div>
                  <div className="flex items-start gap-2.5 text-xs text-gray-700">
                    <Check className="w-4 h-4 text-[#00D2C4] shrink-0 mt-0.5" />
                    <span>
                      {isDe
                        ? "Zugriff auf erprobte Scaliify-Toolkits, Vorlagen & Benchmark-Daten"
                        : "Access to battle-tested Scaliify frameworks, templates & salary data"}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleSelectTrack("freelancer")}
                className="w-full inline-flex items-center justify-center gap-2 bg-gray-900 hover:bg-[#05434B] text-white text-xs sm:text-sm font-bold py-3 rounded-2xl transition-all cursor-pointer shadow-xs active:scale-[0.99]"
              >
                <span>{isDe ? "Als HR-Freelancer bewerben" : "Join Freelance Network"}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Track 2: HR Software & Technology Providers */}
            <div className="bg-white rounded-3xl p-7 sm:p-9 border-2 border-[#81D8D0]/80 shadow-[0_8px_30px_rgba(129,216,208,0.18)] hover:shadow-xl transition-all duration-300 flex flex-col justify-between group relative">
              <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-[#05434B] text-white text-[10px] font-extrabold uppercase tracking-widest px-4 py-1 rounded-full shadow-xs">
                {isDe ? "HERSTELLERNEUTRAL" : "VENDOR-NEUTRAL"}
              </span>

              <div>
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#5BC7BC] via-[#81D8D0] to-[#A8F5EE] text-[#05434B] flex items-center justify-center shrink-0 shadow-xs border border-white/70 mb-6 group-hover:scale-105 transition-transform">
                  <Layers className="w-6 h-6 stroke-[2.2]" />
                </div>

                <span className="inline-block bg-[#81D8D0]/20 text-[#05434B] text-[10px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider mb-2">
                  {isDe ? "Für HR-Software-Anbieter" : "For Software Vendors"}
                </span>

                <h3 className="text-xl sm:text-2xl font-extrabold text-black mb-3">
                  {isDe ? "HR-Software & Plattform-Partner" : "HR Software & Technology Providers"}
                </h3>

                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed mb-6 font-medium">
                  {isDe
                    ? "Für HRIS-, ATS-, Payroll-, EOR- und Performance-Plattformen. Objektive Repräsentation in unserem Tool Finder, professionelle Kunden-Rollouts und individuelle API-Integrationen."
                    : "For HRIS, ATS, Payroll, EOR, and performance management platforms. Get benchmarked in our free Tool Finder and ensure mutual clients enjoy smooth, expert-led rollouts."}
                </p>

                <div className="space-y-3 mb-8 pt-4 border-t border-gray-100">
                  <div className="flex items-start gap-2.5 text-xs text-gray-700">
                    <Check className="w-4 h-4 text-[#00D2C4] shrink-0 mt-0.5" />
                    <span>
                      {isDe
                        ? "Objektiver Benchmark im HR Tool Finder (über 20 Plattformen evaluiert)"
                        : "Impartial benchmarking in our HR Tool Finder (20+ platforms)"}
                    </span>
                  </div>
                  <div className="flex items-start gap-2.5 text-xs text-gray-700">
                    <Check className="w-4 h-4 text-[#00D2C4] shrink-0 mt-0.5" />
                    <span>
                      {isDe
                        ? "Reibungslose Kundenimplementierungen mit erfahrenen Projektleitern"
                        : "Friction-free customer implementations led by certified experts"}
                    </span>
                  </div>
                  <div className="flex items-start gap-2.5 text-xs text-gray-700">
                    <Check className="w-4 h-4 text-[#00D2C4] shrink-0 mt-0.5" />
                    <span>
                      {isDe
                        ? "API-Entwicklung & Webhook-Pipelines (DATEV, Slack, ERP-Systeme)"
                        : "Custom API middleware & webhook workflows (DATEV, Slack, ERPs)"}
                    </span>
                  </div>
                  <div className="flex items-start gap-2.5 text-xs text-gray-700">
                    <Check className="w-4 h-4 text-[#00D2C4] shrink-0 mt-0.5" />
                    <span>
                      {isDe
                        ? "Zweisprachige DACH- & Europa-Rollouts mit deutscher Arbeitsrechtskonformität"
                        : "Bilingual DACH & EU rollouts with strict European labor compliance"}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleSelectTrack("software")}
                className="w-full relative inline-flex items-center justify-center gap-2 bg-gradient-to-b from-brand-teal-light via-brand-teal to-brand-teal-deep text-brand-dark text-xs sm:text-sm font-bold py-3.5 rounded-2xl shadow-[0_4px_16px_rgba(129,216,208,0.55)] hover:brightness-105 transition-all cursor-pointer border border-white/80 active:scale-[0.99] overflow-hidden"
              >
                <span className="absolute inset-x-0 top-0 h-[45%] bg-gradient-to-b from-white/70 to-transparent rounded-t-full pointer-events-none" />
                <span className="relative z-10">
                  {isDe ? "Software-Partnerschaft anfragen" : "Integrate Your Software"}
                </span>
                <ArrowRight className="relative z-10 w-3.5 h-3.5" />
              </button>
            </div>

            {/* Track 3: Legal, Accounting & Investor Alliances */}
            <div className="bg-white rounded-3xl p-7 sm:p-9 border border-gray-200/90 hover:border-[#81D8D0]/70 shadow-[0_4px_25px_rgba(0,0,0,0.03)] hover:shadow-lg transition-all duration-300 flex flex-col justify-between group">
              <div>
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#5BC7BC] via-[#81D8D0] to-[#A8F5EE] text-[#05434B] flex items-center justify-center shrink-0 shadow-xs border border-white/70 mb-6 group-hover:scale-105 transition-transform">
                  <Scale className="w-6 h-6 stroke-[2.2]" />
                </div>

                <span className="inline-block bg-[#81D8D0]/20 text-[#05434B] text-[10px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider mb-2">
                  {isDe ? "Für Kanzleien, Berater & VCs" : "For Legal, Tax & Investors"}
                </span>

                <h3 className="text-xl sm:text-2xl font-extrabold text-black mb-3">
                  {isDe ? "Recht, Steuerberatung & VCs" : "Legal, Accounting & Investor Alliances"}
                </h3>

                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed mb-6 font-medium">
                  {isDe
                    ? "Für Arbeitsrechtskanzleien, Steuerberater und VC/PE-Fonds. Wir schaffen die operative Brücke zwischen juristischen Vorgaben, Steuerpraxis und den HR-Systemen Ihrer Mandanten."
                    : "For employment lawyers, tax advisors, and VC/PE talent operating partners. We bridge the gap between legal contracts / tax filings and operational day-to-day HR systems."}
                </p>

                <div className="space-y-3 mb-8 pt-4 border-t border-gray-100">
                  <div className="flex items-start gap-2.5 text-xs text-gray-700">
                    <Check className="w-4 h-4 text-[#00D2C4] shrink-0 mt-0.5" />
                    <span>
                      {isDe
                        ? "Operative Umsetzung von Betriebsvereinbarungen (§ 87 BetrVG)"
                        : "Operational rollout of Works Council (§87 BetrVG) & union policies"}
                    </span>
                  </div>
                  <div className="flex items-start gap-2.5 text-xs text-gray-700">
                    <Check className="w-4 h-4 text-[#00D2C4] shrink-0 mt-0.5" />
                    <span>
                      {isDe
                        ? "Fehlerfreie DATEV-Lohnübergaben direkt aus modernen HR-Systemen"
                        : "Zero-error DATEV payroll synchronizations from modern HR platforms"}
                    </span>
                  </div>
                  <div className="flex items-start gap-2.5 text-xs text-gray-700">
                    <Check className="w-4 h-4 text-[#00D2C4] shrink-0 mt-0.5" />
                    <span>
                      {isDe
                        ? "People Due Diligence & HR-Audits für Portfolio-Investitionen"
                        : "People Due Diligence & post-round organizational audits for portfolios"}
                    </span>
                  </div>
                  <div className="flex items-start gap-2.5 text-xs text-gray-700">
                    <Check className="w-4 h-4 text-[#00D2C4] shrink-0 mt-0.5" />
                    <span>
                      {isDe
                        ? "Gegenseitiges Sparring ohne Interessenkonflikte"
                        : "Reciprocal client sparring with trusted, conflict-free professionals"}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleSelectTrack("alliance")}
                className="w-full inline-flex items-center justify-center gap-2 bg-gray-900 hover:bg-[#05434B] text-white text-xs sm:text-sm font-bold py-3 rounded-2xl transition-all cursor-pointer shadow-xs active:scale-[0.99]"
              >
                <span>{isDe ? "Als strategischer Partner verbinden" : "Connect as Strategic Ally"}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 4. INTERACTIVE MOCKUP PARTNER ECOSYSTEM SHOWCASE            */}
      {/* ============================================================ */}
      <section className="w-full bg-white py-16 sm:py-24 px-4 sm:px-6 lg:px-8 border-b border-gray-100">
        <div className="max-w-6xl mx-auto">
          {/* Section Header */}
          <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12">
            <p className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.2em] text-[#05434B] mb-3">
              {isDe ? "ÖKOSYSTEM-SHOWCASE" : "ECOSYSTEM DIRECTORY"}
            </p>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-black leading-tight mb-4">
              {isDe
                ? "Unser wachsendes Partner-Netzwerk"
                : "Explore Our Growing Partner Ecosystem"}
            </h2>
            <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
              {isDe
                ? "Ein Auszug der Software-Plattformen, Fach-Kollektive, Kanzleien und Investoren-Netzwerke, die im Scaliify-Ökosystem zusammenarbeiten."
                : "A preview of the software platforms, specialist collectives, legal practices, and investor circles collaborating within the Scaliify ecosystem."}
            </p>
          </div>

          {/* Category Filter Tabs */}
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 mb-12">
            {(
              [
                { id: "all", labelEn: "All Partners", labelDe: "Alle Partner" },
                { id: "software", labelEn: "HR Software & Platforms", labelDe: "HR-Software & Plattformen" },
                { id: "specialists", labelEn: "HR Specialists & Interim", labelDe: "HR-Spezialist:innen & Interim" },
                { id: "legal_payroll", labelEn: "Legal & Payroll Alliances", labelDe: "Recht & Lohnabrechnung" },
                { id: "advisory_vc", labelEn: "VC & Strategic Circles", labelDe: "VCs & Strategische Allianzen" },
              ] as const
            ).map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 sm:px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  selectedCategory === cat.id
                    ? "bg-[#05434B] text-white shadow-xs"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200/80"
                }`}
              >
                {isDe ? cat.labelDe : cat.labelEn}
              </button>
            ))}
          </div>

          {/* Partners Directory Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
            {filteredPartners.map((partner) => (
              <div
                key={partner.id}
                className="bg-white rounded-2xl p-6 border border-gray-200/80 hover:border-[#81D8D0]/70 shadow-2xs hover:shadow-md transition-all duration-300 flex flex-col justify-between group"
              >
                <div>
                  {/* Top Bar: Logo / Avatar / Icon + Badge */}
                  <div className="flex items-center justify-between gap-3 mb-4">
                    {/* Visual Asset */}
                    <div className="flex items-center gap-2">
                      {partner.toolLogoId ? (
                        <div className="h-10 px-3 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center shadow-2xs shrink-0">
                          <ToolLogo id={partner.toolLogoId} name={partner.name} className="h-5" sizes="120px" />
                        </div>
                      ) : partner.avatars ? (
                        <div className="flex items-center -space-x-2">
                          {partner.avatars.map((av, idx) => (
                            <div
                              key={idx}
                              className="relative w-9 h-9 rounded-full border-2 border-white overflow-hidden shadow-xs shrink-0"
                            >
                              <Image src={av} alt="Specialist" fill className="object-cover" />
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="w-10 h-10 rounded-xl bg-[#81D8D0]/20 text-[#05434B] flex items-center justify-center shadow-2xs shrink-0 font-bold">
                          {partner.iconType === "scale" && <Scale className="w-5 h-5" />}
                          {partner.iconType === "building" && <Building2 className="w-5 h-5" />}
                          {partner.iconType === "trending" && <TrendingUp className="w-5 h-5" />}
                          {partner.iconType === "shield" && <ShieldCheck className="w-5 h-5" />}
                          {partner.iconType === "code" && <Code2 className="w-5 h-5" />}
                        </div>
                      )}

                      <div>
                        <h4 className="text-base font-bold text-gray-950 group-hover:text-[#05434B] transition-colors leading-snug">
                          {partner.name}
                        </h4>
                        <p className="text-[10px] text-gray-500 font-medium">
                          {isDe ? partner.regionDe : partner.regionEn}
                        </p>
                      </div>
                    </div>

                    <span className="shrink-0 inline-flex items-center gap-1 text-[9px] font-extrabold uppercase tracking-wide bg-[#81D8D0]/20 text-[#05434B] px-2 py-0.5 rounded-full">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#00D2C4]" />
                      {isDe ? "Geprüft" : "Verified"}
                    </span>
                  </div>

                  {/* Partner Badge Pill */}
                  <div className="mb-3">
                    <span className="inline-block text-[11px] font-bold text-[#05434B] bg-gray-50 border border-gray-200/60 rounded-md px-2 py-0.5">
                      {isDe ? partner.badgeDe : partner.badgeEn}
                    </span>
                  </div>

                  {/* Description */}
                  <p className="text-xs text-gray-600 leading-relaxed mb-4 font-normal">
                    {isDe ? partner.descDe : partner.descEn}
                  </p>

                  {/* Integration Tags */}
                  <div className="flex flex-wrap gap-1.5 mb-5">
                    {(isDe ? partner.tagsDe : partner.tagsEn).map((tag, i) => (
                      <span
                        key={i}
                        className="text-[10px] font-medium bg-gray-100 text-gray-700 px-2 py-0.5 rounded-md"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Footer Action */}
                <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
                  {partner.websiteUrl && partner.websiteUrl.startsWith("http") ? (
                    <a
                      href={partner.websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-bold text-[#05434B] hover:text-[#00D2C4] transition-colors cursor-pointer"
                    >
                      <span>{isDe ? "Website besuchen" : "Visit Website"}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  ) : (
                    <a
                      href="#apply-form"
                      onClick={() =>
                        handleSelectTrack(
                          partner.category === "specialists"
                            ? "freelancer"
                            : partner.category === "software"
                            ? "software"
                            : "alliance"
                        )
                      }
                      className="inline-flex items-center gap-1 font-bold text-[#05434B] hover:text-[#00D2C4] transition-colors cursor-pointer"
                    >
                      <span>{isDe ? "Kooperation anfragen" : "Inquire Collaboration"}</span>
                      <ArrowRight className="w-3 h-3" />
                    </a>
                  )}

                  <span className="text-[10px] text-gray-400 font-medium">
                    {isDe ? "Ökosystem-Partner" : "Ecosystem Partner"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 5. HOW IT WORKS: 4-STEP ROADMAP                              */}
      {/* ============================================================ */}
      <section className="w-full bg-[#f8fafc]/80 py-16 sm:py-24 px-4 sm:px-6 lg:px-8 border-b border-gray-100">
        <div className="max-w-6xl mx-auto">
          {/* Section Header */}
          <div className="text-center max-w-3xl mx-auto mb-14 sm:mb-16">
            <p className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.2em] text-[#05434B] mb-3">
              {isDe ? "DER PARTNERSCHAFTS-PROZESS" : "HOW IT WORKS"}
            </p>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-black leading-tight mb-4">
              {isDe ? "Von der Bewerbung zum gemeinsamen Mandat" : "From Application to Active Mandates"}
            </h2>
            <p className="text-sm sm:text-base text-gray-600 leading-relaxed max-w-xl mx-auto">
              {isDe
                ? "Ein transparenter, strukturierter Onboarding-Weg, damit wir schnell, professionell und zielgerichtet zusammenarbeiten können."
                : "A streamlined, professional 4-step roadmap designed for rapid alignment, trust, and lasting project impact."}
            </p>
          </div>

          {/* 4 Steps Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-7 relative">
            {/* Step 1 */}
            <div className="bg-white rounded-3xl p-6 sm:p-7 border border-gray-200/90 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between">
              <div>
                <span className="w-10 h-10 rounded-2xl bg-[#05434B] text-white flex items-center justify-center font-black text-sm mb-5 shadow-xs">
                  01
                </span>
                <h3 className="text-lg font-bold text-gray-950 mb-2">
                  {isDe ? "Bewerbung & Erstgespräch" : "Application & Discovery"}
                </h3>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed font-normal">
                  {isDe
                    ? "Reichen Sie Ihre Kurzbewerbung ein. Sarah Mittiga, Ben Böhmer oder unser Partner-Team melden sich innerhalb von 48 Stunden für ein 25-minütiges Kennenlernen."
                    : "Submit your details below. Sarah Mittiga, Ben Böhmer, or our partner team will reach out within 48 hours for a focused 25-minute introductory fit call."}
                </p>
              </div>
              <div className="mt-5 pt-3 border-t border-gray-100 text-[11px] text-[#05434B] font-bold">
                {isDe ? "Dauer: 25 Minuten" : "Duration: 25 minutes"}
              </div>
            </div>

            {/* Step 2 */}
            <div className="bg-white rounded-3xl p-6 sm:p-7 border border-gray-200/90 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between">
              <div>
                <span className="w-10 h-10 rounded-2xl bg-[#81D8D0] text-[#05434B] flex items-center justify-center font-black text-sm mb-5 shadow-xs">
                  02
                </span>
                <h3 className="text-lg font-bold text-gray-950 mb-2">
                  {isDe ? "Profil-Abgleich & Onboarding" : "Vetting & Ecosystem Alignment"}
                </h3>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed font-normal">
                  {isDe
                    ? "Wir prüfen Referenzen, stimmen Schwerpunkte ab (z. B. Personio-APIs, Betriebsratverhandlung oder Interim CPO) und vereinbaren transparente Rahmenbedingungen."
                    : "We review track records, align specialization focus (e.g., Personio APIs, Works Council bargaining, or Interim CPO), and execute transparent, non-exclusive terms."}
                </p>
              </div>
              <div className="mt-5 pt-3 border-t border-gray-100 text-[11px] text-[#05434B] font-bold">
                {isDe ? "Transparente Rahmenvereinbarung" : "Non-exclusive agreement"}
              </div>
            </div>

            {/* Step 3 */}
            <div className="bg-white rounded-3xl p-6 sm:p-7 border border-gray-200/90 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between">
              <div>
                <span className="w-10 h-10 rounded-2xl bg-[#05434B] text-white flex items-center justify-center font-black text-sm mb-5 shadow-xs">
                  03
                </span>
                <h3 className="text-lg font-bold text-gray-950 mb-2">
                  {isDe ? "Projekt-Matching & Mandat" : "Mandate Pairing & Delivery"}
                </h3>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed font-normal">
                  {isDe
                    ? "Sobald ein Kundenprojekt exakt zu Ihrem Profil oder Ihrer Software passt, binden wir Sie nahtlos ein – mit klarem Scope und direktem Kundennutzen."
                    : "When a client mandate matches your exact profile or technology, we engage immediately with clearly defined deliverables and full operational backing."}
                </p>
              </div>
              <div className="mt-5 pt-3 border-t border-gray-100 text-[11px] text-[#05434B] font-bold">
                {isDe ? "Direkte Projektstaffing" : "Direct project engagement"}
              </div>
            </div>

            {/* Step 4 */}
            <div className="bg-white rounded-3xl p-6 sm:p-7 border border-gray-200/90 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between">
              <div>
                <span className="w-10 h-10 rounded-2xl bg-[#81D8D0] text-[#05434B] flex items-center justify-center font-black text-sm mb-5 shadow-xs">
                  04
                </span>
                <h3 className="text-lg font-bold text-gray-950 mb-2">
                  {isDe ? "Langfristiges Wachstum" : "Sustained Ecosystem Growth"}
                </h3>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed font-normal">
                  {isDe
                    ? "Wiederkehrende Mandate, Co-Marketing, gemeinsame Benchmarks und kontinuierlicher Wissensaustausch im gesamten europäischen Netzwerk."
                    : "Recurring mandate pipeline, joint case studies, benchmark insights, and long-term ecosystem advocacy across European and global markets."}
                </p>
              </div>
              <div className="mt-5 pt-3 border-t border-gray-100 text-[11px] text-[#05434B] font-bold">
                {isDe ? "Langfristige Partnerschaft" : "Long-term collaboration"}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 6. INTERACTIVE PARTNERSHIP APPLICATION FORM                  */}
      {/* ============================================================ */}
      <section
        id="apply-form"
        className="w-full bg-white py-16 sm:py-24 px-4 sm:px-6 lg:px-8 border-b border-gray-100 relative"
      >
        <div className="max-w-4xl mx-auto">
          {/* Card Container */}
          <div className="bg-white rounded-[32px] p-7 sm:p-12 border-2 border-[#81D8D0]/60 shadow-[0_15px_50px_rgba(129,216,208,0.18)] relative overflow-hidden">
            <div className="absolute top-0 right-0 w-80 h-80 bg-[radial-gradient(circle,rgba(129,216,208,0.3)_0%,transparent_70%)] pointer-events-none blur-2xl" />

            {/* Header */}
            <div className="text-center max-w-2xl mx-auto mb-10 relative z-10">
              <span className="inline-block bg-[#81D8D0]/25 text-[#05434B] text-[10px] font-extrabold px-3.5 py-1.5 rounded-full uppercase tracking-wider mb-3">
                {isDe ? "PARTNER-BEWERBUNG" : "PARTNER INQUIRY"}
              </span>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-black mb-3">
                {isDe
                  ? "Bewerben Sie sich für das Scaliify-Partnernetzwerk"
                  : "Apply to Join the Scaliify Partner Ecosystem"}
              </h2>
              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                {isDe
                  ? "Teilen Sie uns kurz mit, wie Sie mit uns zusammenarbeiten möchten. Sarah Mittiga oder unser Partner-Team melden sich innerhalb von 48 Stunden bei Ihnen."
                  : "Tell us how you would like to collaborate. Sarah Mittiga or our partner relations team will review your application and respond within 48 hours."}
              </p>
            </div>

            {submitted ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-gradient-to-br from-[#f0faf8] to-white rounded-2xl p-8 sm:p-10 border border-[#81D8D0]/60 text-center max-w-lg mx-auto relative z-10"
              >
                <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-[#5BC7BC] to-[#81D8D0] text-[#05434B] flex items-center justify-center mx-auto mb-5 shadow-sm">
                  <CheckCircle2 className="w-8 h-8 stroke-[2.4]" />
                </div>
                <h3 className="text-2xl font-bold text-gray-950 mb-2">
                  {isDe ? "Bewerbung erfolgreich erhalten!" : "Application Received!"}
                </h3>
                <p className="text-xs sm:text-sm text-gray-700 leading-relaxed mb-6 font-medium">
                  {isDe
                    ? "Vielen Dank für Ihr Interesse an einer Partnerschaft mit Scaliify. Wir prüfen Ihre Angaben und melden uns innerhalb von 48 Stunden bei Ihnen."
                    : "Thank you for applying to the Scaliify ecosystem. Our team is reviewing your profile and will contact you via email within 48 hours for the next steps."}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setFormState({
                      firstName: "",
                      lastName: "",
                      email: "",
                      phone: "",
                      companyOrPractice: "",
                      message: "",
                      consent: true,
                    });
                  }}
                  className="inline-flex items-center justify-center px-6 py-2.5 rounded-full text-xs font-bold bg-[#05434B] text-white hover:bg-black transition-colors cursor-pointer"
                >
                  {isDe ? "Weitere Anfrage senden" : "Submit Another Inquiry"}
                </button>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmitApplication} className="relative z-10 space-y-6">
                {/* Track Selector Buttons */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-2">
                    {isDe ? "Wählen Sie Ihr Partnerschafts-Modell *" : "Select Your Partnership Track *"}
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {[
                      {
                        id: "freelancer",
                        labelEn: "Independent HR / Interim",
                        labelDe: "HR-Freelancer / Interim",
                        icon: Users,
                      },
                      {
                        id: "software",
                        labelEn: "HR Software / Platform",
                        labelDe: "HR-Software / Plattform",
                        icon: Layers,
                      },
                      {
                        id: "alliance",
                        labelEn: "Legal, Tax or VC Alliance",
                        labelDe: "Kanzlei, Steuern oder VC",
                        icon: Scale,
                      },
                    ].map((track) => {
                      const Icon = track.icon;
                      const active = selectedTrack === track.id;
                      return (
                        <button
                          key={track.id}
                          type="button"
                          onClick={() => setSelectedTrack(track.id)}
                          className={`p-3 rounded-2xl border text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                            active
                              ? "bg-[#05434B] text-white border-[#05434B] shadow-xs"
                              : "bg-white/80 text-gray-800 border-gray-200 hover:border-gray-300"
                          }`}
                        >
                          <Icon className={`w-4 h-4 shrink-0 ${active ? "text-[#81D8D0]" : "text-gray-500"}`} />
                          <span className="text-xs font-bold leading-tight">
                            {isDe ? track.labelDe : track.labelEn}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Form Stack */}
                <div className={formStack}>
                  {/* Row 1: First & Last Name */}
                  <div className={formRow}>
                    <div>
                      <input
                        type="text"
                        required
                        placeholder={isDe ? "Vorname *" : "First Name *"}
                        value={formState.firstName}
                        onChange={(e) => setFormState({ ...formState, firstName: e.target.value })}
                        className={formInput}
                      />
                    </div>
                    <div>
                      <input
                        type="text"
                        required
                        placeholder={isDe ? "Nachname *" : "Last Name *"}
                        value={formState.lastName}
                        onChange={(e) => setFormState({ ...formState, lastName: e.target.value })}
                        className={formInput}
                      />
                    </div>
                  </div>

                  {/* Row 2: Email & Phone */}
                  <div className={formRow}>
                    <div>
                      <input
                        type="email"
                        required
                        placeholder={isDe ? "Geschäftliche E-Mail *" : "Work Email *"}
                        value={formState.email}
                        onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                        className={formInput}
                      />
                    </div>
                    <div>
                      <input
                        type="tel"
                        placeholder={isDe ? "Telefonnummer (optional)" : "Phone Number (optional)"}
                        value={formState.phone}
                        onChange={(e) => setFormState({ ...formState, phone: e.target.value })}
                        className={formInput}
                      />
                    </div>
                  </div>

                  {/* Row 3: Company / Practice / LinkedIn Profile */}
                  <div>
                    <input
                      type="text"
                      placeholder={
                        isDe
                          ? "Unternehmen / Kanzlei oder LinkedIn-Profil-URL *"
                          : "Company, Practice Name, or LinkedIn Profile URL *"
                      }
                      value={formState.companyOrPractice}
                      onChange={(e) =>
                        setFormState({ ...formState, companyOrPractice: e.target.value })
                      }
                      className={formInput}
                    />
                  </div>

                  {/* Row 4: Message / Pitch */}
                  <div>
                    <textarea
                      rows={4}
                      placeholder={
                        isDe
                          ? "Erzählen Sie uns kurz von Ihrem Schwerpunkt, Ihrer Software oder wie Sie sich die Zusammenarbeit vorstellen..."
                          : "Tell us briefly about your focus, software capabilities, or how you envision working together..."
                      }
                      value={formState.message}
                      onChange={(e) => setFormState({ ...formState, message: e.target.value })}
                      className={formTextarea}
                    />
                  </div>

                  {/* Privacy Checkbox */}
                  <div className="flex items-start gap-2.5 pt-1">
                    <input
                      type="checkbox"
                      id="privacy-consent-partnerships"
                      checked={formState.consent}
                      onChange={(e) => setFormState({ ...formState, consent: e.target.checked })}
                      className={formCheckbox}
                    />
                    <label htmlFor="privacy-consent-partnerships" className={formCheckboxLabel}>
                      {isDe ? (
                        <>
                          Ich stimme zu, dass meine Angaben zur Kontaktaufnahme gemäß der{" "}
                          <Link href="/privacy" className="text-[#05434B] font-bold underline">
                            Datenschutzerklärung
                          </Link>{" "}
                          verarbeitet werden.
                        </>
                      ) : (
                        <>
                          I agree that my submitted information will be processed in accordance with the{" "}
                          <Link href="/privacy" className="text-[#05434B] font-bold underline">
                            Privacy Policy
                          </Link>
                          .
                        </>
                      )}
                    </label>
                  </div>

                  {/* Error Notification */}
                  {submitError && <p className={formError} role="alert">{submitError}</p>}

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full relative inline-flex items-center justify-center gap-2 bg-gradient-to-b from-brand-teal-light via-brand-teal to-brand-teal-deep text-brand-dark text-sm sm:text-base font-extrabold py-4 rounded-2xl shadow-[0_4px_22px_rgba(129,216,208,0.65)] hover:shadow-[0_6px_28px_rgba(129,216,208,0.95)] hover:brightness-105 transition-all cursor-pointer border border-white/80 active:scale-[0.99] disabled:opacity-60 overflow-hidden"
                  >
                    <span className="absolute inset-x-0 top-0 h-[48%] bg-gradient-to-b from-white/75 to-transparent rounded-t-full pointer-events-none" />
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin relative z-10" />
                        <span className="relative z-10">
                          {isDe ? "Wird übermittelt..." : "Submitting Application..."}
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="relative z-10">
                          {isDe ? "Partnerschafts-Bewerbung absenden" : "Submit Partnership Application"}
                        </span>
                        <Send className="w-4 h-4 relative z-10" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 7. PARTNERSHIP FAQ ACCORDION                                 */}
      {/* ============================================================ */}
      <section className="w-full bg-[#f8fafc]/80 py-16 sm:py-24 px-4 sm:px-6 lg:px-8 border-b border-gray-100">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-14">
            <p className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.2em] text-[#05434B] mb-3">
              {isDe ? "HÄUFIG GESTELLTE FRAGEN" : "FREQUENTLY ASKED QUESTIONS"}
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-black leading-tight mb-3">
              {isDe ? "Fragen zu unseren Partnerschaften" : "Partnership FAQs"}
            </h2>
            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
              {isDe
                ? "Alles Wissenswerte zu Honoraren, Unabhängigkeit, Kooperationsverträgen und Internationalität."
                : "Everything you need to know about fees, vendor neutrality, contracts, and international cooperation."}
            </p>
          </div>

          {/* Accordion List */}
          <div className="space-y-3.5">
            {faqItems.map((item, index) => {
              const isOpen = openFaq === index;
              return (
                <div
                  key={index}
                  className="bg-white rounded-2xl border border-gray-200/80 shadow-2xs overflow-hidden transition-all"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : index)}
                    className="w-full px-6 py-4 sm:py-5 text-left flex items-center justify-between gap-4 font-bold text-sm sm:text-base text-gray-950 hover:text-[#05434B] transition-colors cursor-pointer"
                  >
                    <span>{isDe ? item.qDe : item.qEn}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-gray-500 shrink-0 transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-[#05434B]" : ""
                      }`}
                    />
                  </button>

                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <div className="px-6 pb-5 pt-1 text-xs sm:text-sm text-gray-600 leading-relaxed font-normal border-t border-gray-100">
                          {isDe ? item.aDe : item.aEn}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 8. DISCOVERY & CONSULTATION BOOKING LEAD SECTION             */}
      {/* ============================================================ */}
      <BookingLeadSection
        title={
          isDe
            ? "Möchten Sie eine individuelle Partnerschaft besprechen?"
            : "Looking to Discuss a Tailored Strategic Partnership?"
        }
        subtitle={
          isDe
            ? "Buchen Sie einen direkten Austausch mit Sarah Mittiga oder Ben Böhmer, um Synergien für Ihr Unternehmen oder Ihre Mandanten zu besprechen."
            : "Schedule an introductory call with Sarah Mittiga or Ben Böhmer to explore strategic alignment for your organization or clients."
        }
        badgeTitle={isDe ? "PARTNER-GESPRÄCH" : "PARTNER ALIGNMENT"}
        source="partnerships_page_booking"
      />

      {/* ============================================================ */}
      {/* 9. BLOG INSIGHTS SECTION                                     */}
      {/* ============================================================ */}
      <BlogSection />
    </main>
  );
}

