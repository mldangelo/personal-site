/** Selected speaking appearances with public records. */

/**
 * The format as the organiser billed it. An Arsenal Lab is a hands-on tool
 * demonstration, not a talk; extend this union rather than stretch a label.
 */
type AppearanceFormat =
  | 'Panel'
  | 'Arsenal Lab'
  | 'Tech session'
  | 'Roundtable'
  | 'Fireside chat';

export interface Appearance {
  /**
   * The session's own title when published, or a description of the session
   * or event.
   */
  title: string;
  format: AppearanceFormat;
  /** First day of the appearance, or of its event when no day is published. */
  date: string;
  /** City, as a reader would place the event. */
  place: string;
  /** What the title and format leave out: the host, the event, who else. */
  desc: string;
  /** The public record of the session. */
  link: string;
}

const appearances: Appearance[] = [
  // The attendee recap names the panelists in Chet Kapoor's mainstage session.
  {
    title: 'The Future of Security',
    format: 'Panel',
    date: '2026-12-03',
    place: 'Las Vegas',
    desc: 'Mainstage panel at AWS re:Invent Security Day with Evan McHenry, Derek Bush, and Sunil Potti.',
    link: 'https://dev.classmethod.jp/articles/reinvent2026-report-sec001/',
  },
  // Michael confirmed the booth session and date.
  {
    title: 'Wiz at AWS re:Invent',
    format: 'Tech session',
    date: '2026-12-02',
    place: 'Las Vegas',
    desc: 'At booth #1385 in The Venetian expo hall.',
    link: 'https://www.wiz.io/events/wiz-at-reinvent',
  },
  {
    title: 'Building AI agents you can trust: From models to supply chain',
    format: 'Panel',
    date: '2026-12-01',
    place: 'Las Vegas',
    desc: 'At AWS re:Invent’s Startup Plaza with Jean Malha (AWS), Andy Berman (Runlayer), and Yair Saban (AIR).',
    link: 'https://registration.awsevents.com/flow/awsevents/reinvent2026/eventcatalog/page/eventcatalog?search=SUP301',
  },
  {
    title: 'AWS security partner roundtable',
    format: 'Roundtable',
    date: '2026-12-01',
    place: 'Las Vegas',
    desc: 'At re:Invent with AWS security partners, discussing OpenAI cyber models on Amazon Bedrock.',
    link: 'https://www.linkedin.com/feed/update/urn:li:activity:7534749815512129536/',
  },
  {
    title: 'Application security with coding agents',
    format: 'Roundtable',
    date: '2026-11-30',
    place: 'Las Vegas',
    desc: 'Co-hosted with AWS’s Matthew Bretan at re:Invent, covering Codex Security and AWS Continuum.',
    link: 'https://www.linkedin.com/feed/update/urn:li:activity:7533588481982455808/',
  },
  // The EY host's post about Codex Day names Michael's tech session but gives
  // no title or day, so the entry takes the event's name and first day.
  {
    title: 'EY × OpenAI Codex Day 2026',
    format: 'Tech session',
    date: '2026-10-26',
    place: 'Bengaluru',
    desc: 'At EY’s two-day Codex event, held in person and online.',
    link: 'https://www.linkedin.com/posts/lince_incredible-momentum-at-ey-x-openai-codex-ugcPost-7521395817572638720-0Ycx/',
  },
  {
    title: 'The AI Security Panel: Unfiltered',
    format: 'Panel',
    date: '2026-10-14',
    place: 'San Francisco',
    desc: 'Hosted by Snyk the day before the AI Security Summit.',
    link: 'https://snyk.io/blog/ai-security-panel-unfiltered/',
  },
  {
    title: 'The Compounding Intelligence Race',
    format: 'Panel',
    date: '2026-10-06',
    place: 'New York',
    desc: "At ScaleUp:AI, Insight Partners' AI conference.",
    link: 'https://events.bizzabo.com/815197/agenda/session/1966885',
  },
  // Black Hat's listing still shows the lineup it published before the panel
  // and omits Michael, who was on it. It is the only official record of the
  // session, so it is linked anyway; the OWASP project page does not mention
  // the panel at all.
  {
    title:
      'Skill Issue: An Opening Panel for the OWASP Top 10 for Agentic Skills Initiative',
    format: 'Panel',
    date: '2026-08-05',
    place: 'Las Vegas',
    desc: 'The public launch of the OWASP Agentic Skills Top 10, during Black Hat USA.',
    link: 'https://blackhat.com/us-26/sponsored-sessions/schedule/index.html#skill-issue-an-opening-panel-for-the-owasp-top-10-for-agentic-skills-initiative-56078',
  },
  {
    title: 'Skill Issue: Inside the OWASP Top 10 for Agentic Skills',
    format: 'Fireside chat',
    date: '2026-08-03',
    place: 'Las Vegas',
    desc: 'With Ken Huang and Yair Saban at the Polaris Collective’s Punk Rock Museum event.',
    link: 'https://www.linkedin.com/posts/bhavyagpt_skills-are-the-fastest-growing-attack-surface-activity-7490123882679603200-RbYj',
  },
  // SecTor ran two Arsenal Lab slots and two Arsenal station demos; this links
  // the first. Black Hat's presenter-page anchors resolve only through
  // JavaScript, so the schedule entry is the link that shows the name.
  {
    title: 'SecTor',
    format: 'Arsenal Lab',
    date: '2025-10-01',
    place: 'Toronto',
    desc: "Live demos of Promptfoo's open-source AI red teaming, with the Promptfoo team.",
    link: 'https://blackhat.com/archive/sector/2025/arsenal/schedule/index.html#promptfoo-47729',
  },
  {
    title: 'Black Hat USA',
    format: 'Arsenal Lab',
    date: '2025-08-06',
    place: 'Las Vegas',
    desc: "Live demos of Promptfoo's open-source AI red teaming, with the Promptfoo team.",
    link: 'https://blackhat.com/archive/usa/2025/arsenal/schedule/index.html#promptfoo-44648',
  },
];

/**
 * Newest first. Derived rather than relying on source order, the way the
 * résumé orders roles; ISO dates compare correctly as strings.
 */
export function getAppearances(): Appearance[] {
  return [...appearances].sort((a, b) => b.date.localeCompare(a.date));
}
