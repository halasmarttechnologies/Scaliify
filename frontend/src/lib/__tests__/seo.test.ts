import { buildMetadata, SITE_URL } from "../seo";

describe("buildMetadata", () => {
  const base = { title: "T", description: "D" };

  it("puts the locale in the canonical URL", () => {
    // The bug this guards: a canonical of /about pointed every language at a
    // URL that only redirects, hiding both from the index.
    expect(buildMetadata({ ...base, path: "/about", locale: "de" }).alternates?.canonical)
      .toBe(`${SITE_URL}/de/about`);
    expect(buildMetadata({ ...base, path: "/about", locale: "en" }).alternates?.canonical)
      .toBe(`${SITE_URL}/en/about`);
  });

  it("emits hreflang alternates for both locales plus x-default", () => {
    const languages = buildMetadata({ ...base, path: "/contact", locale: "de" })
      .alternates?.languages;
    expect(languages).toEqual({
      en: `${SITE_URL}/en/contact`,
      de: `${SITE_URL}/de/contact`,
      "x-default": `${SITE_URL}/en/contact`,
    });
  });

  it("points duplicate routes at their primary via canonicalPath", () => {
    const meta = buildMetadata({
      ...base,
      path: "/guides",
      canonicalPath: "/insights/guides",
      locale: "de",
    });
    expect(meta.alternates?.canonical).toBe(`${SITE_URL}/de/insights/guides`);
    expect(meta.alternates?.languages?.en).toBe(`${SITE_URL}/en/insights/guides`);
  });

  it("falls back to en for an unknown locale", () => {
    expect(buildMetadata({ ...base, path: "/x", locale: "fr" }).alternates?.canonical)
      .toBe(`${SITE_URL}/en/x`);
  });

  it("sets og:locale per locale rather than always en_GB", () => {
    expect(buildMetadata({ ...base, path: "/", locale: "de" }).openGraph?.locale).toBe("de_DE");
    expect(buildMetadata({ ...base, path: "/", locale: "en" }).openGraph?.locale).toBe("en_GB");
  });

  it("honours noIndex", () => {
    expect(buildMetadata({ ...base, path: "/x", locale: "en", noIndex: true }).robots)
      .toMatchObject({ index: false });
  });
});
