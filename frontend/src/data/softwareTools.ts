/**
 * The HR software scaliify works with — single source of truth for the home
 * page grid, the service-page marquees and the partnerships cards.
 */
export interface SoftwareTool {
  id: string;
  name: string;
  /**
   * Brand logo under /logos/software. Omit when no asset has been supplied:
   * the name is then rendered as a wordmark instead of inventing a mark.
   */
  logo?: string;
  /**
   * Set when the logo is a symbol with no brand name in it, so the name has to
   * be shown alongside it. Those files use a square canvas.
   */
  symbolOnly?: boolean;
  /**
   * Vendor website, or the partner's referral link exactly as they supplied
   * it. Plain links get scaliify UTM parameters where they are rendered; a
   * link with its own parameters is left untouched. Omit when unknown.
   */
  websiteUrl?: string;
}

/** Canvas every wordmark logo is padded onto at build time. */
export const LOGO_CANVAS = { width: 440, height: 160 } as const;
/** Canvas used for symbol-only marks. */
export const LOGO_CANVAS_SQUARE = { width: 160, height: 160 } as const;

const LOGO_DIR = "/logos/software";

/** Builds the public path for a logo file name. */
const logo = (file: string) => `${LOGO_DIR}/${file}.webp`;

export const softwareTools: SoftwareTool[] = [
  // ── HRIS & Core HR ─────────────────────────────────────────────────────
  { id: "personio", name: "Personio", logo: logo("personio"), websiteUrl: "https://www.personio.com" },
  { id: "deel", name: "Deel", logo: logo("deel"), websiteUrl: "https://www.deel.com" },
  { id: "factorial", name: "Factorial", logo: logo("factorial"), websiteUrl: "https://factorialhr.com" },
  { id: "flair", name: "Flair", logo: logo("flair"), websiteUrl: "https://flair.hr" },
  { id: "leapsome", name: "Leapsome", logo: logo("leapsome"), websiteUrl: "https://www.leapsome.com" },
  { id: "shapes", name: "Shapes", logo: logo("shapes") },
  { id: "tellent", name: "Tellent", logo: logo("tellent"), websiteUrl: "https://www.tellent.com" },
  { id: "rippling", name: "Rippling", logo: logo("rippling"), websiteUrl: "https://www.rippling.com" },
  { id: "bayzat", name: "Bayzat (MENA)", logo: logo("bayzat"), websiteUrl: "https://www.bayzat.com" },

  // ── Recruiting & ATS ───────────────────────────────────────────────────
  { id: "d-vinci", name: "D.vinci", logo: logo("d-vinci"), websiteUrl: "https://www.d-vinci.de" },
  { id: "greenhouse", name: "Greenhouse", logo: logo("greenhouse"), symbolOnly: true, websiteUrl: "https://www.greenhouse.com" },
  { id: "tellent-recruitee", name: "Tellent Recruitee", logo: logo("tellent-recruitee"), websiteUrl: "https://recruitee.com" },
  { id: "ashby", name: "Ashby", logo: logo("ashby"), websiteUrl: "https://www.ashbyhq.com" },

  // ── Performance, time & EOR ────────────────────────────────────────────
  { id: "gradar", name: "Gradar", logo: logo("gradar"), websiteUrl: "https://gradar.com" },
  { id: "workmotion", name: "Workmotion", logo: logo("workmotion"), websiteUrl: "https://workmotion.com" },
  { id: "zep", name: "ZEP", logo: logo("zep"), websiteUrl: "https://www.zep.de" },
];

const byId = new Map(softwareTools.map((tool) => [tool.id, tool]));

export const getSoftwareTool = (id: string): SoftwareTool | undefined => byId.get(id);
