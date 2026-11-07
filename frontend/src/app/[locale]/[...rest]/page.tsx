import { notFound } from "next/navigation";

/**
 * Catch-all inside the locale segment.
 *
 * Without it, an unknown path like /de/nope never matches anything under
 * [locale], so Next falls back to the *root* not-found — an untranslated page
 * with no Navbar or Footer. Routing it through here instead means the nearest
 * boundary is app/[locale]/not-found.tsx, which is localised and keeps the
 * site chrome. Static segments always win over a catch-all, so real routes
 * are unaffected.
 */
export default function CatchAllNotFound() {
  notFound();
}
