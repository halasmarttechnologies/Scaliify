import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { MessagePage } from "@/components/layout/MessagePage";

const buttonPrimary =
  "inline-flex items-center px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-brand-dark hover:bg-brand-dark/90 transition-colors";
const buttonSecondary =
  "inline-flex items-center px-5 py-2.5 rounded-xl text-sm font-semibold text-brand-dark border border-gray-200 hover:bg-gray-50 transition-colors";

export default async function LocaleNotFound() {
  const t = await getTranslations("errors");

  return (
    <MessagePage code="404" title={t("notFoundTitle")} body={t("notFoundBody")}>
      <title>{`${t("notFoundTitle")} | Scaliify`}</title>
      <Link href="/" className={buttonPrimary}>
        {t("backHome")}
      </Link>
      <Link href="/contact" className={buttonSecondary}>
        {t("contactUs")}
      </Link>
    </MessagePage>
  );
}
