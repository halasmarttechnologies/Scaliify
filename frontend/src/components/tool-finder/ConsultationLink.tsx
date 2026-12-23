import type { ReactNode } from "react";
import { Link } from "@/i18n/navigation";

/** Sarah's booking calendar (GHL) when configured, otherwise the Let's Talk page. */
const BOOKING_URL = process.env.NEXT_PUBLIC_CONSULTATION_URL?.trim();

export function ConsultationLink({ className, children }: { className: string; children: ReactNode }) {
  if (BOOKING_URL) {
    return (
      <a href={BOOKING_URL} target="_blank" rel="noopener noreferrer" className={className}>
        {children}
      </a>
    );
  }
  return (
    <Link href="/lets-talk" className={className}>
      {children}
    </Link>
  );
}
