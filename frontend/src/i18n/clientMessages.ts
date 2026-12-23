import type { AbstractIntlMessages } from "next-intl";

/**
 * Namespaces that are only ever read on the server, via getTranslations() in
 * generateMetadata(). Shipping them to the browser is pure weight.
 */
const SERVER_ONLY = ["metadata", "newsletterConfirm"] as const;

/**
 * Namespaces no component reads. The pages they were written for (About,
 * Resources, Guides, Contact, the hero dashboard) render hardcoded
 * `isDe ? "…" : "…"` strings instead of the catalogue.
 *
 * They stay in messages/*.json — the translations are real work and are the
 * starting point for moving those pages onto next-intl — but there is no
 * reason to send them to the browser until something reads them. If you
 * migrate one of those pages, delete its entry here.
 */
const UNREFERENCED = [
  "about",
  "blogCategories",
  "breadcrumbs",
  "common",
  "contact",
  "guides",
  "heroDashboard",
  "heroTrustBar",
  "languageSwitcher",
  "resources",
] as const;

const DROP = new Set<string>([...SERVER_ONLY, ...UNREFERENCED]);

/**
 * Narrows the message catalogue to what the browser can actually read.
 *
 * next-intl serialises whatever the provider is given into the HTML, so the
 * whole catalogue otherwise lands in the document on every page.
 *
 * This filter is deliberately route-independent. Per-route narrowing would cut
 * more (toolFinder alone is 9.2 KB), but the layout cannot know the pathname
 * without headers(), which would opt every statically prerendered page into
 * dynamic rendering — a far worse trade. Nesting a second provider inside the
 * pages that need those namespaces does not help either: use-intl replaces
 * `messages` rather than merging it, so the shared chrome would be serialised
 * twice on exactly the pages being optimised.
 */
export function clientMessages(messages: AbstractIntlMessages): AbstractIntlMessages {
  return Object.fromEntries(
    Object.entries(messages).filter(([namespace]) => !DROP.has(namespace))
  ) as AbstractIntlMessages;
}
