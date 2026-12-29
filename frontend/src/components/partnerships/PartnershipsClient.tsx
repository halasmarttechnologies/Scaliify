"use client";

import { useState } from "react";
import Image from "next/image";
import { useLocale } from "next-intl";
import {
  ArrowRight,
  CheckCircle2,
  Users,
  Layers,
  Scale,
  Sparkles,
  ChevronDown,
  Clock,
  Send,
  Loader2,
  type LucideIcon,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { submitLead } from "@/lib/api";
import { ConsentFields } from "@/components/forms/ConsentFields";
import {
  formInput,
  formStack,
  formRow,
  formTextarea,
  formError,
} from "@/lib/formStyles";

/**
 * The partnership tracks a visitor can apply for. The English label is also
 * what the team sees in GHL (task, note and message field).
 */
const TRACKS: readonly {
  id: string;
  labelEn: string;
  labelDe: string;
  hintEn: string;
  hintDe: string;
  icon: LucideIcon;
}[] = [
  {
    id: "freelancer",
    labelEn: "HR / Interim Freelancer",
    labelDe: "HR-/Interim-Freelancer",
    hintEn: "0% fee cut • Direct client mandates",
    hintDe: "0 % Gebühr • Direkte Projekt-Mandate",
    icon: Users,
  },
  {
    id: "software",
    labelEn: "HR Software / Platform",
    labelDe: "HR-Software / Plattform",
    hintEn: "Tool Finder • Certified rollouts",
    hintDe: "Tool Finder • Zertifizierte Rollouts",
    icon: Layers,
  },
  {
    id: "alliance",
    labelEn: "Legal, Tax or VC Alliance",
    labelDe: "Kanzlei, Steuern oder VC",
    hintEn: "Works Council • DATEV • Due Diligence",
    hintDe: "Betriebsrat • DATEV • Due Diligence",
    icon: Scale,
  },
];

/* ========================================================================= */
/* MAIN PARTNERSHIPS CLIENT COMPONENT                                        */
/* ========================================================================= */

export function PartnershipsClient() {
  const locale = useLocale();
  const isDe = locale === "de";

  // Track selection inside the application form
  const [selectedTrack, setSelectedTrack] = useState<string>(TRACKS[0].id);

  // Lead Form State
  const [formState, setFormState] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    companyOrPractice: "",
    message: "",
    consent: false,
    newsletterOptIn: false,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // FAQ open item
  const [openFaq, setOpenFaq] = useState<number | null>(0);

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
      const trackLabel = (TRACKS.find((track) => track.id === selectedTrack) ?? TRACKS[0]).labelEn;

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
        privacyConsent: formState.consent,
        newsletterOptIn: formState.newsletterOptIn,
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
      qEn: "Does scaliify charge freelancers any fee or take a cut of their billable rate?",
      qDe: "Verlangt scaliify von Freelancern eine Gebühr oder einen Anteil am Tagessatz?",
      aEn: "No. We believe in honest, transparent, professional partnerships. scaliify never charges freelance specialists any platform, membership, or finder fees. Project rates are agreed upon transparently, and you keep 100% of your agreed billable daily or hourly rate.",
      aDe: "Nein. Wir stehen für transparente und faire Partnerschaften. scaliify erhebt weder Mitglieds- noch Vermittlungsgebühren von freien HR-Expert:innen. Die Tagessätze werden transparent vereinbart, und Sie behalten 100 % Ihres vereinbarten Honorars.",
    },
    {
      qEn: "What qualifications do freelance specialists need to join the scaliify network?",
      qDe: "Welche Qualifikationen benötigen HR-Spezialist:innen für das scaliify-Netzwerk?",
      aEn: "We collaborate with experienced People & Culture practitioners with 5+ years of operational track record in DACH or high-velocity international scaleups. Key disciplines include Interim Heads of People/VPs, HRIS implementation consultants, senior recruiters, and compensation/compliance specialists.",
      aDe: "Wir arbeiten mit erfahrenen People-&-Culture-Expert:innen zusammen, die mindestens 5 Jahre praktische Erfahrung im DACH-Raum oder in internationalen Scale-ups vorweisen können. Typische Rollen sind Interim Heads/VPs of People, HRIS-Berater:innen, Senior Recruiter:innen und Vergütungs- oder Arbeitsrechtsexpert:innen.",
    },
    {
      qEn: "How do you work with employment law firms, tax advisors, and VC funds?",
      qDe: "Wie arbeitet scaliify mit Arbeitsrechtskanzleien, Steuerberatern und VCs zusammen?",
      aEn: "We act as the operational implementation bridge. When an employment lawyer designs a new contract matrix or Betriebsrat agreement, our specialists roll it out operationally and configure the HR systems. For tax advisors, we ensure automated, clean DATEV payroll exports. For VCs, we deliver rapid People Due Diligence and scaleup talent structures.",
      aDe: "Wir agieren als operative Brücke. Wenn eine Kanzlei neue Verträge oder Betriebsvereinbarungen aufsetzt, sorgen wir für die operative Umsetzung und Systemkonfiguration. Für Steuerberater stellen wir saubere DATEV-Exporte sicher, und für VCs führen wir People Due Diligence sowie Skalierungsprojekte im Portfolio durch.",
    },
    {
      qEn: "Can international or UAE-based companies and specialists partner with scaliify?",
      qDe: "Können internationale oder in den VAE ansässige Partner mit scaliify kooperieren?",
      aEn: "Yes, absolutely. While we maintain deep roots across Germany, Austria, and Switzerland, scaliify is headquartered in Dubai and operates with an agile international footprint. We actively partner with global HR platforms, cross-border EOR providers, and bilingual specialists across both Europe and the Middle East.",
      aDe: "Ja, absolut. Neben unserer tiefen Verwurzelung im DACH-Raum hat scaliify seinen globalen Hauptsitz in Dubai. Wir kooperieren intensiv mit globalen HR-Plattformen, EOR-Anbietern und bilingualen Spezialist:innen, die Unternehmen bei der Expansion zwischen Europa und den VAE unterstützen.",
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
                ? "Gemeinsam wachsen: Das scaliify-Ökosystem & strategische Partnerschaften"
                : "Scale Together: The scaliify Ecosystem & Strategic Partnerships"}
            </h1>

            <p className="text-sm sm:text-base text-gray-700 leading-relaxed mb-6 max-w-xl">
              {isDe
                ? "Wir verbinden unabhängige HR-Spezialist:innen, führende Software-Plattformen und strategische Berater zu einem schlagkräftigen People-Operations-Ökosystem im DACH-Raum und weltweit."
                : "We bring independent HR specialists, modern software platforms, and strategic professional advisors into one high-impact People Operations ecosystem across DACH and globally."}
            </p>

            {/* Core Highlight Pillars */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-md mb-8">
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
                    {isDe ? "scaliify Partner-Netzwerk" : "scaliify Partner Network"}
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

              {/* Track shortcuts: pick a track and jump to the form */}
              <div className="space-y-2.5 mb-5">
                {TRACKS.map((track) => {
                  const Icon = track.icon;
                  return (
                    <button
                      key={track.id}
                      type="button"
                      onClick={() => handleSelectTrack(track.id)}
                      className="w-full text-left p-3 rounded-xl border border-gray-200/80 hover:border-[#81D8D0] bg-white hover:bg-[#81D8D0]/5 transition-all flex items-center justify-between group cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-[#81D8D0]/20 text-[#05434B] flex items-center justify-center font-bold text-xs shrink-0">
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-gray-900 group-hover:text-[#05434B]">
                            {isDe ? track.labelDe : track.labelEn}
                          </p>
                          <p className="text-[10px] text-gray-500">{isDe ? track.hintDe : track.hintEn}</p>
                        </div>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-[#05434B] group-hover:translate-x-0.5 transition-all" />
                    </button>
                  );
                })}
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
      {/* 5. INTERACTIVE PARTNERSHIP APPLICATION FORM                  */}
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
                  ? "Bewerben Sie sich für das scaliify-Partnernetzwerk"
                  : "Apply to Join the scaliify Partner Ecosystem"}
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
                    ? "Vielen Dank für Ihr Interesse an einer Partnerschaft mit scaliify. Wir prüfen Ihre Angaben und melden uns innerhalb von 48 Stunden bei Ihnen."
                    : "Thank you for applying to the scaliify ecosystem. Our team is reviewing your profile and will contact you via email within 48 hours for the next steps."}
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
                      consent: false,
                      newsletterOptIn: false,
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
                <div role="group" aria-labelledby="partnership-track-label">
                  <p id="partnership-track-label" className="block text-xs font-bold text-gray-700 mb-2">
                    {isDe ? "Wählen Sie Ihr Partnerschafts-Modell *" : "Select Your Partnership Track *"}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {TRACKS.map((track) => {
                      const Icon = track.icon;
                      const active = selectedTrack === track.id;
                      return (
                        <button
                          key={track.id}
                          type="button"
                          aria-pressed={active}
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

                  <ConsentFields
                    idPrefix="partnerships"
                    privacy={formState.consent}
                    onPrivacyChange={(consent) => setFormState({ ...formState, consent })}
                    newsletter={formState.newsletterOptIn}
                    onNewsletterChange={(newsletterOptIn) => setFormState({ ...formState, newsletterOptIn })}
                  />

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
      {/* 6. PARTNERSHIP FAQ ACCORDION                                 */}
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
                ? "Alles Wissenswerte zu Honoraren, Qualifikationen, Kooperationen und Internationalität."
                : "Everything you need to know about fees, qualifications, cooperation, and international partnerships."}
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

    </main>
  );
}

