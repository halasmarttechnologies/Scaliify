import type { ElementType } from "react";
import { ArrowRight, Compass, Cpu, FileText, Layers, Sliders, Sparkles, UserCheck, Users, Zap } from "lucide-react";

/** Pages the "find an HR guide" search in the support section can jump to. */
export interface SearchablePage {
  id: string;
  title: string;
  titleDe: string;
  category: string;
  categoryDe: string;
  description: string;
  descriptionDe: string;
  path: string;
  icon: ElementType;
  keywords: string[];
}

export const SEARCHABLE_PAGES: SearchablePage[] = [
  {
    id: "hr-it-selection",
    title: "HR IT Selection & Optimization",
    titleDe: "HR-IT-Auswahl & Optimierung",
    category: "Services",
    categoryDe: "Leistungen",
    description: "Vendor-neutral software evaluation across 20+ European platforms.",
    descriptionDe: "Unabhängige Software-Auswahl aus über 20 europäischen HR-Systemen.",
    path: "/services/hr-it-selection",
    icon: Cpu,
    keywords: ["hr", "it", "selection", "software", "tech", "personio", "hibob", "tools", "systems", "procurement", "evaluation"],
  },
  {
    id: "outsourced-hr",
    title: "Outsourced HR Management",
    titleDe: "Ausgelagertes HR-Management",
    category: "Services",
    categoryDe: "Leistungen",
    description: "Turnkey People Operations handling contracts, preliminary payroll, and compliance.",
    descriptionDe: "Ihr ausgelagertes HR-Team für Verträge, Lohnvorbereitung und Arbeitsrecht.",
    path: "/services/outsourced-hr",
    icon: Users,
    keywords: ["hr", "management", "outsourced", "payroll", "contracts", "people ops", "operations", "compliance", "admin"],
  },
  {
    id: "interim-management",
    title: "Interim HR Management",
    titleDe: "Interim-HR-Management",
    category: "Services",
    categoryDe: "Leistungen",
    description: "Experienced interim HR managers & leaders placed within 48 hours.",
    descriptionDe: "Erfahrene Interim-HR-Manager und Führungskräfte innerhalb von 48 Stunden.",
    path: "/services/interim-management",
    icon: UserCheck,
    keywords: ["management", "interim", "leadership", "interim manager", "hr", "director", "head of people", "people lead", "recruiter", "hrbp"],
  },
  {
    id: "hr-advisory",
    title: "Strategic HR Advisory & Org Design",
    titleDe: "Strategische HR-Beratung & Org-Design",
    category: "Services",
    categoryDe: "Leistungen",
    description: "Compensation leveling, Works Council negotiation, and change management.",
    descriptionDe: "Vergütungsbänder, Betriebsrat-Verhandlungen und Organisationsentwicklung.",
    path: "/services/hr-advisory",
    icon: Compass,
    keywords: ["hr", "management", "advisory", "consulting", "org design", "compensation", "leveling", "salary bands", "betriebsrat", "works council"],
  },
  {
    id: "implementation-optimisation",
    title: "Implementation & Optimization",
    titleDe: "Implementierung & Optimierung",
    category: "Services",
    categoryDe: "Leistungen",
    description: "Data migration, workflow automation, and custom tool rollout.",
    descriptionDe: "Datenmigration, Prozess-Automatisierung und reibungslose System-Einführung.",
    path: "/services/implementation-optimisation",
    icon: Zap,
    keywords: ["implementation", "optimization", "rollout", "migration", "hris", "setup", "datev", "processes"],
  },
  {
    id: "hr-it-integrations",
    title: "HR IT Integrations & APIs",
    titleDe: "HR-IT-Integrationen & Schnittstellen",
    category: "Services",
    categoryDe: "Leistungen",
    description: "Connect your HRIS, DATEV, Slack, ATS, and ERP into one automated pipeline.",
    descriptionDe: "Verbinden Sie HRIS, DATEV, Slack und ERP zu einem nahtlosen Datenfluss.",
    path: "/services/hr-it-integrations",
    icon: Layers,
    keywords: ["integrations", "it", "datev", "slack", "api", "pipeline", "automated", "sync", "payroll"],
  },
  {
    id: "tool-finder",
    title: "HR Tool Finder Benchmark",
    titleDe: "HR Tool Finder Vergleich",
    category: "Tools",
    categoryDe: "Tools",
    description: "Vendor-neutral assessment of up to 9 questions, benchmarked against 20+ platforms.",
    descriptionDe: "Quick-Check mit bis zu 9 Fragen für die passende HR-Software nach Ihren Kriterien.",
    path: "/tool-finder",
    icon: Sliders,
    keywords: ["tool finder", "software", "benchmark", "hr", "quiz", "recommendation", "personio", "hibob", "workday"],
  },
  {
    id: "resources",
    title: "HR Templates & Checklists Hub",
    titleDe: "HR-Vorlagen & Checklisten",
    category: "Resources",
    categoryDe: "Ressourcen",
    description: "On-demand RFP scoring models, DATEV cutover checklists, and compliance kits.",
    descriptionDe: "Individuelle RFP-Vorlagen, DATEV-Checklisten und HR-Musterdokumente.",
    path: "/resources",
    icon: FileText,
    keywords: ["resources", "templates", "checklists", "rfp", "datev", "compliance", "downloads", "hr"],
  },
  {
    id: "case-studies",
    title: "Case Studies & Client Results",
    titleDe: "Fallstudien & Kundenerfolge",
    category: "Proof",
    categoryDe: "Erfolge",
    description: "Real European scaleup transformations: Westbridge, Harrer, and SoftwareOne.",
    descriptionDe: "Echte Erfolgsgeschichten europäischer Unternehmen mit Scaliify.",
    path: "/case-studies",
    icon: Sparkles,
    keywords: ["case studies", "clients", "results", "westbridge", "softwareone", "harrer", "proof", "outcomes"],
  },
  {
    id: "about",
    title: "About Scaliify & Founders",
    titleDe: "Über Scaliify & die Gründer",
    category: "Company",
    categoryDe: "Unternehmen",
    description: "Meet founders Sarah Mittiga & Ben Böhmer and our network of 150+ specialists.",
    descriptionDe: "Lernen Sie Sarah Mittiga, Ben Böhmer und unser Netzwerk von über 150 Experten kennen.",
    path: "/about",
    icon: Users,
    keywords: ["about", "company", "team", "sarah mittiga", "ben böhmer", "founders", "specialists"],
  },
  {
    id: "lets-talk",
    title: "Request a Consultation",
    titleDe: "Kostenlose Beratung anfragen",
    category: "Contact",
    categoryDe: "Kontakt",
    description: "Speak directly with an independent HR technology and operations specialist.",
    descriptionDe: "Sprechen Sie direkt mit unseren unabhängigen HR- und Technologie-Experten.",
    path: "/lets-talk",
    icon: ArrowRight,
    keywords: ["contact", "lets talk", "consultation", "call", "book", "meeting", "advisory", "demo"],
  },
];

/** Pages whose title, description, category or keywords match the query (EN and DE). */
export function findPages(query: string): SearchablePage[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return SEARCHABLE_PAGES.filter((page) =>
    [page.title, page.titleDe, page.description, page.descriptionDe, page.category, page.categoryDe].some((field) =>
      field.toLowerCase().includes(q)
    ) || page.keywords.some((kw) => kw.includes(q) || q.includes(kw))
  );
}
