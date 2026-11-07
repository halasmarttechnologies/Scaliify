import Link from "next/link";
import "./globals.css";

/**
 * Root 404 — reached when the locale layout calls notFound() for an unknown
 * locale segment, which is above the [locale] boundary.
 *
 * This renders its own <html>/<body> because the root layout in this app is a
 * pass-through: the real document shell lives in app/[locale]/layout.tsx.
 * Untranslated by necessity — at this point there is no known locale.
 */
export default function RootNotFound() {
  return (
    <html lang="en">
      <head>
        <title>Page not found | Scaliify</title>
      </head>
      <body className="antialiased bg-white text-foreground">
        <main className="w-full min-h-screen flex items-center justify-center px-4 py-24">
          <div className="max-w-xl text-center">
            <p className="text-sm font-semibold tracking-[0.2em] text-brand-teal-deep uppercase mb-4">
              404
            </p>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-black mb-4">
              Page not found
            </h1>
            <p className="text-base text-gray-600 leading-relaxed mb-8">
              The page you are looking for does not exist, or it has moved.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/en"
                className="inline-flex items-center px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-brand-dark hover:bg-brand-dark/90 transition-colors"
              >
                Back to home
              </Link>
              <Link
                href="/de"
                className="inline-flex items-center px-5 py-2.5 rounded-xl text-sm font-semibold text-brand-dark border border-gray-200 hover:bg-gray-50 transition-colors"
              >
                Zur deutschen Seite
              </Link>
            </div>
          </div>
        </main>
      </body>
    </html>
  );
}
