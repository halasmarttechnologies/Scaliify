import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { CheckCircle2, AlertCircle } from "lucide-react";
import { Link } from "@/i18n/navigation";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function NewsletterConfirmedPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ status?: string }>;
}) {
  const { locale } = await params;
  const { status } = await searchParams;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "newsletterConfirm" });
  const ok = status !== "invalid" && status !== "error";
  const Icon = ok ? CheckCircle2 : AlertCircle;

  return (
    <main className="min-h-[70vh] flex items-center justify-center px-4 pt-32 pb-20 bg-white">
      <div className="max-w-md text-center">
        <div className={`w-14 h-14 rounded-full mx-auto mb-5 flex items-center justify-center ${ok ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>
          <Icon className="w-7 h-7" aria-hidden="true" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-950 mb-3">{t(ok ? "successTitle" : "errorTitle")}</h1>
        <p className="text-gray-600 mb-8">{t(ok ? "successText" : status === "invalid" ? "invalidText" : "errorText")}</p>
        <Link href="/" className="inline-flex items-center justify-center bg-black text-white text-sm font-bold px-6 py-3 rounded-full hover:bg-gray-900">
          {t("backHome")}
        </Link>
      </div>
    </main>
  );
}
