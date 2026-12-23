"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { formCheckbox, formCheckboxLabel } from "@/lib/formStyles";

interface ConsentFieldsProps {
  /** Unique per form, so label/checkbox ids never collide on one page. */
  idPrefix: string;
  privacy: boolean;
  onPrivacyChange: (checked: boolean) => void;
  /** Pass both newsletter props to show the optional newsletter tick. */
  newsletter?: boolean;
  onNewsletterChange?: (checked: boolean) => void;
  /** Tool Finder only: pass both to show the optional "share with vendors" tick. */
  vendorSharing?: boolean;
  onVendorSharingChange?: (checked: boolean) => void;
  /** "dark" for forms on the dark teal panels. */
  tone?: "light" | "dark";
}

/**
 * The consent block every lead form uses: a required privacy tick and an
 * optional, unticked newsletter tick. The API enforces the privacy tick too,
 * so removing this component from a form makes its submissions fail loudly.
 */
export function ConsentFields({
  idPrefix,
  privacy,
  onPrivacyChange,
  newsletter,
  onNewsletterChange,
  vendorSharing,
  onVendorSharingChange,
  tone = "light",
}: ConsentFieldsProps) {
  const t = useTranslations("consent");
  const labelClass =
    tone === "dark" ? `${formCheckboxLabel} text-gray-200` : formCheckboxLabel;
  const linkClass =
    tone === "dark" ? "font-bold underline text-white" : "font-bold underline text-[#05434B]";
  const showNewsletter = newsletter !== undefined && onNewsletterChange !== undefined;
  const showVendorSharing = vendorSharing !== undefined && onVendorSharingChange !== undefined;

  return (
    <div className="flex flex-col gap-2 pt-1 text-left">
      <div className="flex items-start gap-2.5">
        <input
          type="checkbox"
          id={`${idPrefix}-privacy-consent`}
          name="privacy_consent"
          required
          checked={privacy}
          onChange={(e) => onPrivacyChange(e.target.checked)}
          className={formCheckbox}
        />
        <label htmlFor={`${idPrefix}-privacy-consent`} className={labelClass}>
          {t.rich("privacy", {
            link: (chunks) => (
              <Link href="/privacy" target="_blank" className={linkClass}>
                {chunks}
              </Link>
            ),
          })}
        </label>
      </div>

      {showNewsletter && (
        <div className="flex items-start gap-2.5">
          <input
            type="checkbox"
            id={`${idPrefix}-newsletter-opt-in`}
            name="newsletter_opt_in"
            checked={newsletter}
            onChange={(e) => onNewsletterChange(e.target.checked)}
            className={formCheckbox}
          />
          <label htmlFor={`${idPrefix}-newsletter-opt-in`} className={labelClass}>
            {t("newsletter")}
          </label>
        </div>
      )}

      {showVendorSharing && (
        <div className="flex items-start gap-2.5">
          <input
            type="checkbox"
            id={`${idPrefix}-vendor-sharing`}
            name="vendor_sharing_opt_in"
            checked={vendorSharing}
            onChange={(e) => onVendorSharingChange(e.target.checked)}
            className={formCheckbox}
          />
          <label htmlFor={`${idPrefix}-vendor-sharing`} className={labelClass}>
            {t("vendorSharing")}
          </label>
        </div>
      )}
    </div>
  );
}
