import type { ReactNode } from "react";

/**
 * Shared shell for the standalone error and 404 pages, so they look like the
 * rest of the site rather than a bare framework screen.
 */
export function MessagePage({
  code,
  title,
  body,
  children,
}: {
  code: string;
  title: string;
  body: string;
  children?: ReactNode;
}) {
  return (
    <main className="w-full min-h-[70vh] flex items-center justify-center px-4 py-24 bg-white">
      <div className="max-w-xl text-center">
        <p className="text-sm font-semibold tracking-[0.2em] text-brand-teal-deep uppercase mb-4">
          {code}
        </p>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-black mb-4">
          {title}
        </h1>
        <p className="text-base text-gray-600 leading-relaxed mb-8">{body}</p>
        <div className="flex flex-wrap items-center justify-center gap-3">{children}</div>
      </div>
    </main>
  );
}
