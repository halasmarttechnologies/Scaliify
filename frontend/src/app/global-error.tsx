"use client";

import { useEffect } from "react";

/**
 * Last-resort boundary: catches errors thrown by the root layout itself, and
 * replaces the whole document when active.
 *
 * Per the Next.js docs this file renders instead of the root layout, so it must
 * define its own <html>/<body> and cannot rely on global styles, fonts or
 * next-intl — hence the inline styles and untranslated copy.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[global-error]", error.digest ?? error.message);
  }, [error]);

  return (
    <html lang="en">
      <head>
        <title>Something went wrong — Scaliify</title>
      </head>
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "24px",
          backgroundColor: "#ffffff",
          color: "#0f172a",
          fontFamily:
            "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
        }}
      >
        <div style={{ maxWidth: "32rem", textAlign: "center" }}>
          <p
            style={{
              fontSize: "0.875rem",
              fontWeight: 600,
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              color: "#5BC7BC",
              margin: "0 0 1rem",
            }}
          >
            Error
          </p>
          <h1 style={{ fontSize: "1.875rem", fontWeight: 800, margin: "0 0 1rem" }}>
            Something went wrong
          </h1>
          <p style={{ fontSize: "1rem", lineHeight: 1.6, color: "#475569", margin: "0 0 2rem" }}>
            We hit an unexpected problem. Trying again usually works — if it does not, email{" "}
            <a href="mailto:info@scaliify.com" style={{ color: "#05434B" }}>
              info@scaliify.com
            </a>
            .
          </p>
          <button
            type="button"
            onClick={reset}
            style={{
              padding: "0.625rem 1.25rem",
              borderRadius: "0.75rem",
              border: "none",
              fontSize: "0.875rem",
              fontWeight: 600,
              color: "#ffffff",
              backgroundColor: "#05434B",
              cursor: "pointer",
            }}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
