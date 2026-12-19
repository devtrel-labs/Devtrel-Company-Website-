// The four service lines, grouped under the three pillars. The home page,
// /services, /solutions, the navigation and the project brief all read from here.

export const pillars = [
  {
    id: "build",
    name: "Build",
    promise:
      "Websites, mobile apps and AI automation that take repetitive work off your team’s hands.",
    image: "/motion/services/ai.webp",
    alt: "A precision gripper holding a polished steel sphere",
  },
  {
    id: "protect",
    name: "Protect",
    promise:
      "Security reviews and compliance readiness, so customer data stays with the people allowed to see it.",
    image: "/motion/services/security.webp",
    alt: "A black combination padlock",
  },
  {
    id: "grow",
    name: "Grow",
    promise: "Search, content and campaigns that bring in inquiries you can trace back to sales.",
    image: "/motion/services/seo.webp",
    alt: "A camera lens with its aperture opening",
  },
] as const;

export type PillarId = (typeof pillars)[number]["id"];

export const services = [
  {
    id: "web",
    pillar: "build",
    name: "Web & Mobile Development",
    short: "Web & mobile",
    slug: "web-and-mobile-development",
    summary:
      "We design and build websites, customer portals, internal tools and iOS and Android apps around the tasks people need to finish, then connect them to the systems that hold your records.",
    includes: [
      "Marketing websites with editable pages",
      "Web applications and customer portals",
      "iOS and Android apps, including offline work",
      "Integrations with your CRM, calendar and payments",
      "Device testing, store releases and handover",
    ],
    stack: [
      ["Web", ["Next.js", "React", "TypeScript"]],
      ["Mobile", ["React Native", "Expo", "Swift and Kotlin modules"]],
      ["Back end", ["Node.js", "PostgreSQL", "REST and GraphQL APIs"]],
      ["Hosting", ["Vercel", "AWS", "Cloudflare"]],
    ],
    deliverables: [
      {
        name: "A clickable prototype",
        description:
          "Try the main task on a phone and a laptop before we build the full product, including awkward moments like a time slot disappearing mid-booking.",
      },
      {
        name: "Pages and apps your team can run",
        description:
          "Reusable components, editing controls for content you change often, and offline states for tasks that can’t wait for a signal.",
      },
      {
        name: "Source code and a release checklist",
        description:
          "The repository, setup notes and a checklist covering accessibility, browser and device testing, performance and recovery.",
      },
    ],
    lab: "mobile",
    labTitle: "What happens offline?",
    labIntro:
      "A driver loses signal in a loading bay. Save the pickup, then reconnect. The queue should empty once the server confirms the update.",
    cta: "Plan a web or app project",
  },
  {
    id: "ai",
    pillar: "build",
    name: "AI Automation",
    short: "AI",
    slug: "ai-automation",
    summary:
      "We connect AI to your inbox, calendar and records so routine requests become drafted replies and updated records, with a person approving each change that matters.",
    includes: [
      "Workflow mapping with your team",
      "Assistants that draft replies and record updates",
      "Approval queues for sensitive actions",
      "Document, form and inbox processing",
      "Repeatable test sets and usage limits",
    ],
    stack: [
      ["Models", ["OpenAI", "Anthropic Claude", "Open-weight models"]],
      ["Orchestration", ["n8n", "Make", "Custom Node.js and Python services"]],
      ["Data", ["PostgreSQL with pgvector", "Your CRM and helpdesk APIs"]],
      ["Oversight", ["Evaluation test sets", "Audit logs", "Spending limits"]],
    ],
    deliverables: [
      {
        name: "A workflow map",
        description:
          "A real request traced through your inbox, CRM and calendar, marking where people copy information, make decisions or wait.",
      },
      {
        name: "A connected assistant and approval queue",
        description:
          "The assistant prepares the action; reviewers see the original message beside the proposed update and can correct, reject or reassign it.",
      },
      {
        name: "A test set you can rerun",
        description:
          "Cases built from approved examples, including missing details and contradictory instructions, to check the workflow after any model or prompt change.",
      },
    ],
    lab: "ai",
    labTitle: "Who approves the reply?",
    labIntro:
      "Change the proposed meeting time and see how the draft handles a conflict. Approving it in this example sends nothing.",
    cta: "Automate a workflow",
  },
  {
    id: "security",
    pillar: "protect",
    name: "Cybersecurity & Compliance",
    short: "Security",
    slug: "cybersecurity-and-compliance",
    summary:
      "We review how your applications and cloud accounts protect customer records, help your team fix the highest risks first and prepare the evidence a compliance review asks for.",
    includes: [
      "Application and API security reviews",
      "Access and permissions mapping",
      "Cloud configuration reviews",
      "SOC 2, ISO 27001 and GDPR readiness",
      "Remediation support and retesting",
    ],
    stack: [
      ["Frameworks", ["OWASP ASVS and Top 10", "CIS Benchmarks", "NIST CSF"]],
      ["Testing", ["Burp Suite", "OWASP ZAP", "Semgrep", "Dependency scanning"]],
      ["Compliance", ["SOC 2", "ISO 27001", "GDPR", "HIPAA readiness"]],
    ],
    deliverables: [
      {
        name: "A map of sensitive actions",
        description:
          "Where people can read, export, change or delete important records, with a permissions table showing which roles should have each capability.",
      },
      {
        name: "A prioritized repair plan",
        description:
          "Each finding names the affected workflow, its potential impact and the recommended fix, so engineers know what needs attention first.",
      },
      {
        name: "Readiness evidence and a retest record",
        description:
          "Policies, access reviews and control evidence organized for your auditor, plus a record of which fixes passed the retest. Certification itself is issued by an independent auditor.",
      },
    ],
    lab: "security",
    labTitle: "Switch roles.",
    labIntro:
      "Compare a dispatcher’s view with a driver’s. The driver should only see assigned stops. In your application, we check that the server enforces the same rule.",
    cta: "Scope a security review",
  },
  {
    id: "growth",
    pillar: "grow",
    name: "SEO & Digital Growth",
    short: "Growth",
    slug: "seo-and-digital-growth",
    summary:
      "We make your pages easy to find, plan content around the questions buyers ask and run organic and paid social campaigns, then follow each inquiry into your CRM.",
    includes: [
      "Technical SEO and site migrations",
      "Search and content strategy",
      "Organic social content",
      "Paid social campaigns and landing pages",
      "Analytics and CRM attribution",
    ],
    stack: [
      ["Search", ["Google Search Console", "Bing Webmaster Tools", "Screaming Frog", "Semrush"]],
      ["Analytics", ["GA4", "Google Tag Manager", "Looker Studio"]],
      ["Campaigns", ["Meta Ads", "LinkedIn Ads", "TikTok Ads"]],
      ["CRM", ["HubSpot", "Salesforce", "Pipedrive"]],
    ],
    deliverables: [
      {
        name: "A technical action list",
        description:
          "Indexing issues, broken links, duplicate URLs and slow templates, ranked by their likely effect on the pages that bring in business.",
      },
      {
        name: "A search, content and campaign plan",
        description:
          "Searches grouped by the question behind them and matched to a page, plus a calendar of posts and paid tests with a budget ceiling.",
      },
      {
        name: "An inquiry report",
        description:
          "Landing page activity connected to completed forms and booked calls, so you can see which channels bring inquiries your team can follow up.",
      },
    ],
    lab: "seo",
    labTitle: "Match the search to a page.",
    labIntro:
      "Compare searches about booking, cost and support. Each one points to a different kind of page and a different next step.",
    cta: "Plan your growth",
  },
] as const;

export type Service = (typeof services)[number];
export type ServiceId = Service["id"];

export const engagements = [
  {
    name: "Discovery sprint",
    fit: "An idea, a stuck project or an unclear scope",
    description:
      "A short, fixed-fee engagement. We map one workflow with your team, test a clickable prototype and finish with a written scope, estimate and plan.",
    includes: ["Workflow map", "Clickable prototype", "Scope and estimate"],
  },
  {
    name: "Fixed-scope project",
    fit: "A defined first release with a deadline",
    description:
      "Agreed deliverables, milestones and price before work starts. You review a working version at each milestone and approve any change to the scope.",
    includes: ["Milestone reviews", "Agreed price", "Handover package"],
  },
  {
    name: "Monthly retainer",
    fit: "Ongoing improvements, SEO or security reviews",
    description:
      "Reserved capacity each month for new features, fixes, search work and campaign management, with priorities agreed at the start of each cycle.",
    includes: ["Monthly plan", "Agreed response times", "Progress report"],
  },
  {
    name: "Dedicated team",
    fit: "A roadmap that needs steady design and engineering",
    description:
      "Designers and engineers who join your planning, work in your tools and ship against your roadmap, scaled up or down with notice.",
    includes: ["Named team", "Your tools and rituals", "Flexible scale"],
  },
] as const;
