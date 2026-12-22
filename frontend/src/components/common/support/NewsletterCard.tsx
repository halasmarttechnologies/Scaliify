"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { CheckCircle2, Mail, Send } from "lucide-react";
import { subscribeToNewsletter } from "@/lib/api";
import { formError, formInput, formRow, formSubmit } from "@/lib/formStyles";
import { ConsentFields } from "@/components/forms/ConsentFields";

/**
 * Card 2: monthly HR insights newsletter signup. Replaces the former
 * "HR community" card, which promised a community that does not exist.
 */
export function NewsletterCard() {
  const t = useTranslations("supportFromDayOne");
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [privacy, setPrivacy] = useState(false);
  const [status, setStatus] = useState<"idle" | "submitting" | "done">("idle");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setStatus("submitting");
    setError(null);
    const result = await subscribeToNewsletter({ firstName, email, privacyConsent: privacy, source: "newsletter_card" });
    if (result.success) {
      setStatus("done");
    } else {
      setStatus("idle");
      setError(result.error || t("formError"));
    }
  };

  const points = [t("newsletterPoint1"), t("newsletterPoint2"), t("newsletterPoint3")];

  return (
    <div className="bg-[#eaf7f2] rounded-3xl p-6 sm:p-9 flex flex-col justify-between gap-6 overflow-hidden relative border border-[#76D8C8]/40 shadow-sm min-h-[420px]">
      <div>
        <span className="bg-white/90 text-[#05434B] text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full border border-[#76D8C8]/50 inline-block mb-3">
          {t("newsletterKicker")}
        </span>
        <h3 className="text-xl sm:text-2xl font-extrabold text-gray-950 leading-snug">{t("newsletterHeading")}</h3>
        <p className="text-xs sm:text-[13px] text-gray-600 mt-2 leading-relaxed max-w-lg">{t("newsletterSubtext")}</p>
        <ul className="mt-4 space-y-1.5">
          {points.map((point) => (
            <li key={point} className="flex items-start gap-2 text-xs sm:text-[13px] text-gray-800 font-semibold">
              <CheckCircle2 className="w-4 h-4 text-[#05434B] shrink-0 mt-px" aria-hidden="true" />
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </div>

      {status === "done" ? (
        <div role="status" className="bg-white rounded-2xl p-5 border border-[#76D8C8]/50 flex items-start gap-3">
          <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-extrabold text-gray-950 text-sm">{t("newsletterSuccessTitle")}</p>
            <p className="text-xs text-gray-600 mt-0.5">{t("newsletterSuccessText")}</p>
          </div>
        </div>
      ) : (
        <form
          id="newsletter-signup-form"
          data-formid="Newsletter Signup Form"
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl p-4 sm:p-5 border border-[#76D8C8]/50 shadow-[0_8px_30px_rgba(5,67,75,0.08)] space-y-3"
        >
          <div className={formRow}>
            <div>
              <label htmlFor="newsletter_first_name" className="sr-only">{t("newsletterFirstName")}</label>
              <input
                id="newsletter_first_name"
                name="first_name"
                type="text"
                required
                maxLength={50}
                autoComplete="given-name"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder={t("newsletterFirstName")}
                className={formInput}
              />
            </div>
            <div>
              <label htmlFor="newsletter_email" className="sr-only">{t("newsletterEmail")}</label>
              <input
                id="newsletter_email"
                name="email"
                type="email"
                required
                maxLength={100}
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t("newsletterEmail")}
                className={formInput}
              />
            </div>
          </div>

          <ConsentFields idPrefix="newsletter" privacy={privacy} onPrivacyChange={setPrivacy} />

          {error && <p className={formError} role="alert">{error}</p>}

          <button type="submit" disabled={status === "submitting"} className={formSubmit}>
            {status === "submitting" ? <Send className="w-4 h-4" /> : <Mail className="w-4 h-4" />}
            <span>{status === "submitting" ? t("newsletterSubmitting") : t("newsletterSubmit")}</span>
          </button>
        </form>
      )}
    </div>
  );
}
