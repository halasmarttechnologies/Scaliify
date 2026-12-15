/**
 * The HR software Scaliify works with — single source of truth for the home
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
  { id: "deel", name: "Deel", logo: logo("deel") },
  { id: "factorial", name: "Factorial", logo: logo("factorial") },
  { id: "flair", name: "Flair", logo: logo("flair") },
  { id: "leapsome", name: "Leapsome", logo: logo("leapsome") },
  { id: "shapes", name: "Shapes", logo: logo("shapes") },
  { id: "tellent-manage", name: "Tellent HR Manage", logo: logo("tellent") },
  { id: "rippling", name: "Rippling", logo: logo("rippling") },
  { id: "bayzat", name: "Bayzat (MENA)", logo: logo("bayzat") },

  // ── Recruiting & ATS ───────────────────────────────────────────────────
  { id: "d-vinci", name: "D.vinci", logo: logo("d-vinci") },
  { id: "greenhouse", name: "Greenhouse", logo: logo("greenhouse"), symbolOnly: true },
  { id: "tellent-recruitee", name: "Tellent Recruitee", logo: logo("tellent-recruitee") },
  { id: "ashby", name: "Ashby", logo: logo("ashby") },

  // ── Performance & Growth ───────────────────────────────────────────────
  { id: "tellent-grow", name: "Tellent HR Grow", logo: logo("tellent") },

  // ── Other systems ──────────────────────────────────────────────────────
  { id: "gradar", name: "Gradar", logo: logo("gradar") },
  { id: "workmotion", name: "Workmotion", logo: logo("workmotion") },
  { id: "zep", name: "ZEP", logo: logo("zep") },
];

const byId = new Map(softwareTools.map((tool) => [tool.id, tool]));

export const getSoftwareTool = (id: string): SoftwareTool | undefined => byId.get(id);
