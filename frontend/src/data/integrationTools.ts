import type { SoftwareTool } from "./softwareTools";

/**
 * Systems the HR stack integrates with (collaboration, payroll, scheduling,
 * engagement). Shown in the Tool Finder "200+ integrations" marquee.
 *
 * Logos are the brands' own marks, normalised onto the same canvas as the
 * partner logos (see LOGO_CANVAS / LOGO_CANVAS_SQUARE).
 */
const logo = (file: string) => `/logos/integrations/${file}.webp`;

export const integrationTools: SoftwareTool[] = [
  { id: "adp", name: "ADP", logo: logo("adp") },
  { id: "zapier", name: "Zapier", logo: logo("zapier") },
  { id: "sendgrid", name: "SendGrid", logo: logo("sendgrid") },
  { id: "google-calendar", name: "Google Calendar", logo: logo("google-calendar"), symbolOnly: true },
  { id: "jira", name: "Jira", logo: logo("jira") },
  { id: "slack", name: "Slack", logo: logo("slack") },
  { id: "workday", name: "Workday", logo: logo("workday") },
  { id: "notion", name: "Notion", logo: logo("notion") },
  { id: "asana", name: "Asana", logo: logo("asana") },
  { id: "bamboohr", name: "BambooHR", logo: logo("bamboohr") },
  { id: "calendly", name: "Calendly", logo: logo("calendly") },
  { id: "microsoft-365", name: "Microsoft 365", logo: logo("microsoft-365"), symbolOnly: true },
  { id: "datev", name: "DATEV", logo: logo("datev") },
  { id: "circula", name: "Circula", logo: logo("circula") },
  { id: "culture-amp", name: "Culture Amp", logo: logo("culture-amp") },
  { id: "lattice", name: "Lattice", logo: logo("lattice") },
  { id: "teamtailor", name: "Teamtailor", logo: logo("teamtailor") },
];
