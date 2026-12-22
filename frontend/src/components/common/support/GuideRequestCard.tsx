"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ArrowRight, CheckCircle2, Search, Send, Sparkles, X } from "lucide-react";
import { Link, useRouter } from "@/i18n/navigation";
import { submitLead } from "@/lib/api";
import { formError, formInput, formStack, formSubmit } from "@/lib/formStyles";
import { ConsentFields } from "@/components/forms/ConsentFields";
import { Modal } from "@/components/ui/Modal";
import { findPages } from "./searchablePages";
import { splitFullName } from "@/lib/names";

const EMPTY_FORM = { name: "", email: "", company: "", privacy: false, newsletter: false };

/** Card 1: search the site's guides, or request a tailored guide within 48h. */
export function GuideRequestCard() {
  const t = useTranslations("supportFromDayOne");
  const isDe = useLocale() === "de";
  const router = useRouter();

  const [query, setQuery] = useState("");
  const matches = useMemo(() => findPages(query), [query]);
  const trimmed = query.trim();

  const [topic, setTopic] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [status, setStatus] = useState<"idle" | "submitting" | "done">("idle");
  const [error, setError] = useState<string | null>(null);

  const openRequest = (requested?: string) => {
    setTopic(requested || trimmed || t("defaultGuideTopic"));
    setStatus("idle");
    setError(null);
    setIsOpen(true);
  };

  const closeRequest = () => {
    setIsOpen(false);
    if (status === "done") setForm(EMPTY_FORM);
  };

  const goToBestMatch = () => {
    if (matches.length > 0) router.push(matches[0].path);
    else openRequest(trimmed || undefined);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setStatus("submitting");
    setError(null);
    const { firstName, lastName } = splitFullName(form.name);
    const result = await submitLead({
      firstName,
      lastName,
      email: form.email,
      companyName: form.company,
      source: "home-48h-guide-request",
      comments: `Requested custom how-to guide within 48h: ${topic}`,
      privacyConsent: form.privacy,
      newsletterOptIn: form.newsletter,
    });
    if (result.success) {
      setStatus("done");
    } else {
      setStatus("idle");
      setError(result.error || t("formError"));
    }
  };

  return (
    <div className="bg-[#eaf7f2] rounded-3xl p-6 sm:p-9 flex flex-col justify-between overflow-hidden relative border border-[#76D8C8]/40 shadow-sm min-h-[420px]">
      <div className="relative z-10">
        <span className="bg-white/90 text-[#05434B] text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full border border-[#76D8C8]/50 inline-block mb-3">
          {t("card1Kicker")}
        </span>
        <h3 className="text-xl sm:text-2xl font-extrabold text-gray-950 leading-snug">{t("card1Heading")}</h3>
        <p className="text-xs sm:text-[13px] text-gray-600 mt-2 leading-relaxed max-w-lg">{t("card1Subtext")}</p>
      </div>

      <div className="relative w-full my-6 flex flex-col items-center justify-center">
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            goToBestMatch();
          }}
          className="w-full max-w-md bg-white rounded-2xl p-1.5 pl-4 shadow-[0_8px_30px_rgba(5,67,75,0.1)] border border-[#76D8C8]/50 flex items-center gap-2.5 z-20 mb-4"
        >
          <Search className="w-4 h-4 text-[#00D2C4] shrink-0" aria-hidden="true" />
          <input
            type="search"
            aria-label={t("searchLabel")}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("searchPlaceholder")}
            className="w-full bg-transparent text-xs sm:text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label={t("clearSearch")}
              className="p-1 text-gray-400 hover:text-gray-600 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type={trimmed && matches.length > 0 ? "submit" : "button"}
            onClick={trimmed && matches.length > 0 ? undefined : () => openRequest()}
            className="bg-gradient-to-r from-[#00D2C4] to-[#05434B] hover:from-[#76D8C8] hover:to-[#05434B] text-white font-extrabold text-xs px-3.5 py-2 rounded-xl shrink-0 transition-all cursor-pointer active:scale-95 shadow-xs whitespace-nowrap"
          >
            {t("requestGuideBtn")}
          </button>
        </form>

        {trimmed && (
          <div className="w-full max-w-md bg-white/95 backdrop-blur-md rounded-2xl border border-[#76D8C8]/60 shadow-lg p-2.5 sm:p-3 max-h-[250px] overflow-y-auto space-y-2 z-30 animate-in fade-in duration-150">
            <div className="flex items-center justify-between px-2 py-1 text-[10px] font-bold text-gray-400 uppercase tracking-wider border-b border-gray-100">
              <span>{t("matchingResources")}</span>
              <span>{t("resultCount", { count: matches.length })}</span>
            </div>

            {matches.length > 0 && (
              <div className="space-y-1">
                {matches.slice(0, 3).map((page) => {
                  const PageIcon = page.icon;
                  return (
                    <Link
                      key={page.id}
                      href={page.path}
                      className="flex items-start gap-2.5 p-2 rounded-xl hover:bg-[#eaf7f2] transition-colors group border border-transparent hover:border-[#76D8C8]/40"
                    >
                      <div className="w-7 h-7 rounded-lg bg-[#5BC7BC]/20 text-[#05434B] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform mt-0.5">
                        <PageIcon className="w-3.5 h-3.5" aria-hidden="true" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="font-bold text-xs text-gray-900 group-hover:text-[#05434B] transition-colors truncate block">
                          {isDe ? page.titleDe : page.title}
                        </span>
                        <p className="text-[10px] text-gray-500 leading-snug line-clamp-1 mt-0.5">
                          {isDe ? page.descriptionDe : page.description}
                        </p>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-[#05434B] group-hover:translate-x-0.5 transition-all shrink-0 self-center" />
                    </Link>
                  );
                })}
              </div>
            )}

            <div className="p-3 rounded-xl bg-gradient-to-br from-[#05434B] to-[#043339] text-white flex items-center justify-between gap-2 shadow-xs">
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-extrabold text-[#76D8C8] leading-tight">{t("requestCustomGuide")}</p>
                <p className="text-[10px] text-gray-200 truncate mt-0.5">&ldquo;{trimmed}&rdquo;</p>
              </div>
              <button
                type="button"
                onClick={() => openRequest(trimmed)}
                className="bg-[#00D2C4] hover:bg-[#76D8C8] text-[#05434B] font-extrabold text-[11px] px-2.5 py-1.5 rounded-lg shrink-0 transition-transform active:scale-95 cursor-pointer whitespace-nowrap"
              >
                {t("getIn48h")}
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="relative z-10 pt-3 border-t border-[#76D8C8]/30 flex items-center justify-between gap-3">
        <Link
          href="/resources"
          className="text-xs sm:text-sm font-extrabold text-[#05434B] hover:text-[#4FB8AA] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
        >
          <span>{t("browseKnowledgeBase")}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
        <span className="text-[11px] text-gray-700 font-bold bg-white/80 border border-[#76D8C8]/50 px-2.5 py-1 rounded-full shadow-2xs">
          {t("deliveryBadge")}
        </span>
      </div>

      <Modal open={isOpen} onClose={closeRequest} labelledBy="guide-request-title" closeLabel={t("close")}>
        {status === "done" ? (
          <div className="text-center py-6 space-y-3" role="status">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-2">
              <CheckCircle2 className="w-6 h-6 stroke-[2.5]" />
            </div>
            <h4 id="guide-request-title" className="text-xl font-bold text-gray-950">
              {t("guideSuccessTitle")}
            </h4>
            <p className="text-xs sm:text-sm text-gray-600 max-w-xs mx-auto leading-relaxed">
              {t("guideSuccessText", { topic, email: form.email })}
            </p>
            <button
              type="button"
              onClick={closeRequest}
              className="mt-4 bg-[#00D2C4] hover:bg-[#76D8C8] text-[#05434B] font-extrabold text-xs px-6 py-2.5 rounded-full transition-colors cursor-pointer"
            >
              {t("done")}
            </button>
          </div>
        ) : (
          <form id="guide-request-form" data-formid="Guide Request Form" onSubmit={handleSubmit} className="space-y-4">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#05434B] bg-[#76D8C8]/30 px-3 py-1 rounded-full">
              <Sparkles className="w-3.5 h-3.5 text-[#00D2C4]" />
              <span>{t("guideBadge")}</span>
            </div>

            <div>
              <h4 id="guide-request-title" className="text-xl font-extrabold text-gray-950">
                {t("guideTitle")}
              </h4>
              <p className="text-xs text-gray-600 mt-1 leading-relaxed">{t("guideIntro")}</p>
              <div className="mt-2.5 p-2.5 bg-[#eaf7f2] rounded-xl border border-[#76D8C8]/50 text-xs font-bold text-[#05434B] break-words">
                📌 {topic}
              </div>
            </div>

            <div className={`${formStack} pt-1`}>
              <label htmlFor="guide_name" className="sr-only">{t("guideName")}</label>
              <input
                id="guide_name"
                name="name"
                type="text"
                required
                maxLength={100}
                autoComplete="name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder={t("guideName")}
                className={formInput}
              />
              <label htmlFor="guide_email" className="sr-only">{t("guideEmail")}</label>
              <input
                id="guide_email"
                name="email"
                type="email"
                required
                maxLength={100}
                autoComplete="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder={t("guideEmail")}
                className={formInput}
              />
              <label htmlFor="guide_company" className="sr-only">{t("guideCompany")}</label>
              <input
                id="guide_company"
                name="company_name"
                type="text"
                required
                minLength={2}
                maxLength={100}
                autoComplete="organization"
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
                placeholder={t("guideCompany")}
                className={formInput}
              />
            </div>

            <ConsentFields
              idPrefix="guide-request"
              privacy={form.privacy}
              onPrivacyChange={(privacy) => setForm({ ...form, privacy })}
              newsletter={form.newsletter}
              onNewsletterChange={(newsletter) => setForm({ ...form, newsletter })}
            />

            {error && <p className={formError} role="alert">{error}</p>}

            <button type="submit" disabled={status === "submitting"} className={formSubmit}>
              <Send className="w-4 h-4" />
              <span>{status === "submitting" ? t("guideSubmitting") : t("guideSubmit")}</span>
            </button>
          </form>
        )}
      </Modal>
    </div>
  );
}
