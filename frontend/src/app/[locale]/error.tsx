"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { MessagePage } from "@/components/layout/MessagePage";

const buttonPrimary =
  "inline-flex items-center px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-brand-dark hover:bg-brand-dark/90 transition-colors cursor-pointer";
const buttonSecondary =
  "inline-flex items-center px-5 py-2.5 rounded-xl text-sm font-semibold text-brand-dark border border-gray-200 hover:bg-gray-50 transition-colors";

/**
 * Error boundary for everything inside the locale layout. The Navbar and
 * Footer stay rendered, because this boundary sits below the layout.
 */
export default function LocaleError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations("errors");

  useEffect(() => {
    // The digest is the only safe handle on the server-side error; the message
    // itself is redacted in production builds.
    console.error("[error boundary]", error.digest ?? error.message);
  }, [error]);

  return (
    <MessagePage code="500" title={t("errorTitle")} body={t("errorBody")}>
      <button type="button" onClick={reset} className={buttonPrimary}>
        {t("tryAgain")}
      </button>
      <Link href="/" className={buttonSecondary}>
        {t("backHome")}
      </Link>
    </MessagePage>
  );
}
