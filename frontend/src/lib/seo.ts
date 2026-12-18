import type { Metadata } from "next";

export const SITE_URL = "https://www.scaliify.com";
export const SITE_NAME = "Scaliify";
/**
 * The brand is set lowercase in the logo and throughout the site copy.
 * Declared as schema.org alternateName so search engines treat it as the
 * same brand rather than a different word.
 */
export const SITE_NAME_LOWERCASE = "scaliify";
export const SITE_DESCRIPTION =
  "HR technology consultancy: vendor-neutral software selection, implementation, integrations, and People Ops advisory for European businesses.";

export const OG_IMAGE = `${SITE_URL}/og-image.png`;

export const LOCALES = ["en", "de"] as const;
export type SeoLocale = (typeof LOCALES)[number];

/** Maps an app locale to the BCP-47 tag used in og:locale. */
const OG_LOCALES: Record<SeoLocale, string> = {
  en: "en_GB",
  de: "de_DE",
};

export function buildMetadata({
  title,
  description,
  path,
  locale,
  canonicalPath,
  ogType = "website",
  ogImage,
  noIndex = false,
  article,
}: {
  title: string;
  description: string;
  /** Route path without the locale prefix, e.g. "/about". */
  path: string;
  locale: string;
  /**
   * Overrides `path` for the canonical and hreflang URLs. Use when a route is a
   * duplicate of another one, so search engines consolidate on the primary URL.
   */
  canonicalPath?: string;
  ogType?: "website" | "article";
  ogImage?: string;
  noIndex?: boolean;
  article?: {
    publishedTime: string;
    modifiedTime?: string;
    authors: string[];
    section: string;
  };
}): Metadata {
  const activeLocale: SeoLocale = (LOCALES as readonly string[]).includes(locale)
    ? (locale as SeoLocale)
    : "en";
  const targetPath = canonicalPath ?? path;

  // Canonicals must include the locale segment: /about does not exist, it only
  // redirects, so pointing every language at it hides both from the index.
  const canonical = `${SITE_URL}/${activeLocale}${targetPath}`;
  const languages = Object.fromEntries([
    ...LOCALES.map((l) => [l, `${SITE_URL}/${l}${targetPath}`]),
    ["x-default", `${SITE_URL}/en${targetPath}`],
  ]) as Record<string, string>;

  const image = ogImage || OG_IMAGE;

  return {
    title,
    description,
    verification: {
      google: "lj-DHy43PNuXgoTmxPT5FghB3hjqfwQRmuP8O1svIyY",
    },
    alternates: {
      canonical,
      languages,
    },
    robots: noIndex
      ? { index: false, follow: true }
      : { index: true, follow: true },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: SITE_NAME,
      type: ogType,
      locale: OG_LOCALES[activeLocale],
      alternateLocale: LOCALES.filter((l) => l !== activeLocale).map((l) => OG_LOCALES[l]),
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
      ...(article && ogType === "article"
        ? {
            publishedTime: article.publishedTime,
            modifiedTime: article.modifiedTime,
            authors: article.authors,
            section: article.section,
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}
