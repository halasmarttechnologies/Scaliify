import type { ToolRecommendation } from "@scaliify/shared";
import { escapeHtml } from "@/lib/email";
import { withUtm } from "@/lib/utm";

export type EmailLocale = "en" | "de";

const COPY = {
  en: {
    resultsSubject: "Your HR Tool Finder results",
    greeting: (name: string) => `Hi ${name},`,
    intro: "Thank you for using the scaliify HR Tool Finder. Based on your answers, these are the HR tools that fit your setup best:",
    match: "match",
    demo: "Book a demo",
    alsoConsider: "Also worth a look",
    helpHeading: "Want help choosing, negotiating or rolling out?",
    helpText: "Our HR technology team compares vendors for you, negotiates terms and leads the implementation.",
    consult: "Book a free consultation",
    reply: "Questions? Just reply to this email and we will get back to you.",
    footer: "You receive this email because you used the HR Tool Finder on scaliify.com.",
    confirmSubject: "Please confirm your scaliify newsletter subscription",
    confirmIntro: "Thanks for signing up for scaliify's monthly HR insights. Please confirm your email address to start receiving them:",
    confirmButton: "Confirm my subscription",
    confirmIgnore: "Did not sign up? Then simply ignore this email: you will not receive anything from us.",
    confirmFooter: "You receive this email because this address was entered for the newsletter on scaliify.com.",
    partnerSubject: "Thank you for applying to the scaliify partner network",
    partnerIntro: "thank you for applying to the scaliify partner network. We have received your application.",
    partnerNext: "Someone from our team will review it and respond within 48 hours.",
    partnerFooter: "You receive this email because you applied on the scaliify.com partnerships page.",
  },
  de: {
    resultsSubject: "Ihre Ergebnisse aus dem HR Tool Finder",
    greeting: (name: string) => `Hallo ${name},`,
    intro: "vielen Dank, dass Sie den HR Tool Finder von scaliify genutzt haben. Auf Basis Ihrer Antworten passen diese HR-Tools am besten zu Ihrem Setup:",
    match: "Übereinstimmung",
    demo: "Demo buchen",
    alsoConsider: "Ebenfalls einen Blick wert",
    helpHeading: "Unterstützung bei Auswahl, Verhandlung oder Einführung?",
    helpText: "Unser HR-Technologie-Team vergleicht Anbieter für Sie, verhandelt Konditionen und leitet die Implementierung.",
    consult: "Kostenloses Beratungsgespräch buchen",
    reply: "Fragen? Antworten Sie einfach auf diese E-Mail, wir melden uns.",
    footer: "Sie erhalten diese E-Mail, weil Sie den HR Tool Finder auf scaliify.com genutzt haben.",
    confirmSubject: "Bitte bestätigen Sie Ihr scaliify-Newsletter-Abonnement",
    confirmIntro: "vielen Dank für Ihre Anmeldung zu den monatlichen HR-Insights von scaliify. Bitte bestätigen Sie Ihre E-Mail-Adresse:",
    confirmButton: "Abonnement bestätigen",
    confirmIgnore: "Sie haben sich nicht angemeldet? Dann ignorieren Sie diese E-Mail einfach – Sie erhalten nichts von uns.",
    confirmFooter: "Sie erhalten diese E-Mail, weil diese Adresse auf scaliify.com für den Newsletter eingetragen wurde.",
    partnerSubject: "Vielen Dank für Ihre Bewerbung im scaliify-Partnernetzwerk",
    partnerIntro: "vielen Dank für Ihre Bewerbung im scaliify-Partnernetzwerk. Wir haben Ihre Bewerbung erhalten.",
    partnerNext: "Jemand aus unserem Team prüft sie und meldet sich innerhalb von 48 Stunden bei Ihnen.",
    partnerFooter: "Sie erhalten diese E-Mail, weil Sie sich auf der Partnerschaftsseite von scaliify.com beworben haben.",
  },
} as const;

const shell = (title: string, body: string, footer: string) => `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${escapeHtml(title)}</title></head>
<body style="margin:0;padding:24px 12px;background:#f3f6f8;font-family:Arial,Helvetica,sans-serif;color:#1e293b;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:14px;overflow:hidden;">
    <tr><td style="background:#05434B;padding:22px 28px;border-bottom:3px solid #81D8D0;">
      <span style="font-size:22px;font-weight:700;color:#ffffff;letter-spacing:-0.5px;">scaliify</span>
    </td></tr>
    <tr><td style="padding:28px;font-size:14px;line-height:1.6;">${body}</td></tr>
    <tr><td style="background:#f8fafc;padding:16px 28px;font-size:12px;color:#94a3b8;">${escapeHtml(footer)}</td></tr>
  </table>
</body></html>`;

const button = (href: string, label: string) =>
  `<a href="${escapeHtml(href)}" style="display:inline-block;background:#05434B;color:#ffffff;text-decoration:none;font-weight:700;font-size:14px;padding:12px 22px;border-radius:10px;">${escapeHtml(label)}</a>`;

/** Results email sent to the lead from GHL (so replies land in GHL Conversations). */
export function buildResultsEmail(input: {
  firstName: string;
  locale: EmailLocale;
  top: ToolRecommendation[];
  secondary: ToolRecommendation[];
  consultationUrl: string;
}): { subject: string; html: string } {
  const c = COPY[input.locale];
  const demoLink = (rec: ToolRecommendation) => withUtm(rec.demoUrl || rec.websiteUrl, "tool_finder_results_email", rec.toolId);

  const cards = input.top
    .map(
      (rec, i) => `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e2e8f0;border-radius:12px;margin:0 0 12px;">
      <tr><td style="padding:16px 18px;">
        <div style="font-size:12px;font-weight:700;color:#0FA597;text-transform:uppercase;letter-spacing:.5px;">#${i + 1} · ${escapeHtml(rec.categoryLabel)} · ${rec.matchPercentage}% ${escapeHtml(c.match)}</div>
        <div style="font-size:18px;font-weight:700;color:#0f172a;margin:4px 0 6px;">${escapeHtml(rec.name)}</div>
        <div style="font-size:13px;color:#475569;margin-bottom:12px;">${escapeHtml(rec.shortDescription)}</div>
        ${button(demoLink(rec), `${c.demo}: ${rec.name}`)}
      </td></tr>
    </table>`
    )
    .join("");

  const more = input.secondary.length
    ? `<p style="margin:18px 0 6px;font-weight:700;color:#0f172a;">${escapeHtml(c.alsoConsider)}</p>
       <p style="margin:0;color:#475569;">${input.secondary
         .map((rec) => `<a href="${escapeHtml(demoLink(rec))}" style="color:#05434B;font-weight:700;">${escapeHtml(rec.name)}</a>`)
         .join(" · ")}</p>`
    : "";

  const body = `
    <p style="margin:0 0 10px;">${escapeHtml(c.greeting(input.firstName))}</p>
    <p style="margin:0 0 18px;">${escapeHtml(c.intro)}</p>
    ${cards}
    ${more}
    <div style="margin:26px 0 0;padding:18px;background:#eaf7f2;border-radius:12px;">
      <p style="margin:0 0 4px;font-weight:700;color:#0f172a;">${escapeHtml(c.helpHeading)}</p>
      <p style="margin:0 0 12px;color:#475569;">${escapeHtml(c.helpText)}</p>
      ${button(input.consultationUrl, c.consult)}
    </div>
    <p style="margin:22px 0 0;color:#475569;">${escapeHtml(c.reply)}</p>`;

  return { subject: c.resultsSubject, html: shell(c.resultsSubject, body, c.footer) };
}

/** Double opt-in email for the newsletter. */
export function buildNewsletterConfirmEmail(input: {
  firstName: string;
  locale: EmailLocale;
  confirmUrl: string;
}): { subject: string; html: string } {
  const c = COPY[input.locale];
  const body = `
    <p style="margin:0 0 10px;">${escapeHtml(c.greeting(input.firstName))}</p>
    <p style="margin:0 0 20px;">${escapeHtml(c.confirmIntro)}</p>
    <p style="margin:0 0 22px;">${button(input.confirmUrl, c.confirmButton)}</p>
    <p style="margin:0;color:#64748b;font-size:13px;">${escapeHtml(c.confirmIgnore)}</p>`;
  return { subject: c.confirmSubject, html: shell(c.confirmSubject, body, c.confirmFooter) };
}

/** Automatic reply to a partnership application: received, answer within 48 hours. */
export function buildPartnerApplicationEmail(input: {
  firstName: string;
  locale: EmailLocale;
}): { subject: string; html: string } {
  const c = COPY[input.locale];
  const body = `
    <p style="margin:0 0 10px;">${escapeHtml(c.greeting(input.firstName))}</p>
    <p style="margin:0 0 12px;">${escapeHtml(c.partnerIntro)}</p>
    <p style="margin:0 0 18px;">${escapeHtml(c.partnerNext)}</p>
    <p style="margin:0;color:#475569;">${escapeHtml(c.reply)}</p>`;
  return { subject: c.partnerSubject, html: shell(c.partnerSubject, body, c.partnerFooter) };
}
