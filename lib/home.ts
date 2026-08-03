import { siteContact, siteMeta } from "@/lib/site";

export type HeroAction = {
  label: string;
  href: string;
  opensNewTab?: boolean;
  displayValue?: string;
};

export type ProjectTechnicalTopic = {
  id: string;
  label: string;
  summary: string;
  body: string;
};

type ProjectMedia = {
  src: string;
  label: string;
  alt: string;
  width: number;
  height: number;
};

export type ProjectMediaCollection = readonly [
  ProjectMedia,
  ...ProjectMedia[],
];

export type TechnologyFile = {
  name: string;
  icon: string;
};

type ProjectMediaPosition = "left" | "right";

export type ProjectSummary = {
  layout: "stacked" | "wrapped";
  lead?: readonly string[];
  body: string;
};

export type PortfolioProject = {
  name: string;
  status: "Active Development";
  summary: ProjectSummary;
  technologies: readonly string[];
  projectMedia: ProjectMediaCollection;
  mediaPosition: ProjectMediaPosition;
  technicalTopics: readonly ProjectTechnicalTopic[];
};

export const homeHero = {
  eyebrow: siteMeta.domain,
  title: "Héctor V.",
  introduction: [
    "BACKEND SYSTEMS WITH JAVA AND PYTHON.",
    "DATA INTEGRITY. EXPLICIT STATE.",
  ] as const,
  toolbox: {
    title: "~/toolbox",
    technologies: [
      {
        name: "Java",
        icon: "/technologies/java.svg",
      },
      {
        name: "Spring Boot",
        icon: "/technologies/spring-boot.svg",
      },
      {
        name: "Python",
        icon: "/technologies/python.svg",
      },
      {
        name: "PostgreSQL",
        icon: "/technologies/postgresql.svg",
      },
      {
        name: "Docker",
        icon: "/technologies/docker.svg",
      },
      {
        name: "React",
        icon: "/technologies/react.svg",
      },
      {
        name: "JavaScript",
        icon: "/technologies/javascript.svg",
      },
      {
        name: "CSS",
        icon: "/technologies/css3.svg",
      },
    ] satisfies TechnologyFile[],
  },
  actions: [
    {
      label: "email",
      href: siteContact.email.href,
      displayValue: siteContact.email.label,
    },
    {
      label: "github",
      href: siteContact.github.href,
      opensNewTab: true,
      displayValue: siteContact.github.label,
    },
  ] satisfies HeroAction[],
} as const;

export const projectsSection = {
  title: "PROJECTS",
  projects: [
    {
      name: "Lens",
      status: "Active Development",
      summary: {
        layout: "wrapped",
        lead: [
          "I built Lens",
          "to turn noisy",
          "operational",
        ],
        body:
          "events into traceable incidents. Events are normalized and " +
          "deduplicated before deterministic scoring, workflow changes " +
          "enter activity history, and notifications move through an " +
          "outbox with leasing and retries.",
      },
      technologies: [
        "Java 21",
        "Spring Boot",
        "PostgreSQL",
        "Flyway",
        "React 19",
        "Docker",
      ],
      projectMedia: [
        {
          src: "/projects/lens/dashboard.png",
          label: "Dashboard",
          alt: "Lens dashboard with incident metrics, priority distribution and priority queue.",
          width: 3024,
          height: 1964,
        },
        {
          src: "/projects/lens/incidents.png",
          label: "Incidents",
          alt: "Lens incidents list with filters, priorities, statuses and last-seen metadata.",
          width: 3024,
          height: 1964,
        },
        {
          src: "/projects/lens/incident-detail.png",
          label: "Incident detail",
          alt: "Lens incident detail showing workflow actions, score analysis and score factors.",
          width: 3024,
          height: 1964,
        },
        {
          src: "/projects/lens/timeline.png",
          label: "Timeline",
          alt: "Lens incident timeline showing event history and traceable state changes.",
          width: 3024,
          height: 1964,
        },
      ] satisfies ProjectMediaCollection,
      mediaPosition: "right",
      technicalTopics: [
        {
          id: "scoring",
          label: "Scoring",
          summary: "Repeated events produce a deterministic priority.",
          body:
            "The score combines frequency, recurrence, source criticality " +
            "and event impact, stays within [0, 100], and is stored with its " +
            "factor breakdown.",
        },
        {
          id: "idempotency",
          label: "Idempotency",
          summary: "Exact retries recover the existing ingest result.",
          body:
            "POST /api/events hashes the canonical event identity into " +
            "content_hash. New events return 201 Created; exact duplicates " +
            "return 200 OK without creating a second event.",
        },
        {
          id: "consistency",
          label: "Consistency",
          summary: "Advisory locks keep incident grouping consistent.",
          body:
            "Fingerprint-scoped PostgreSQL advisory locks serialize " +
            "find-or-create during ingest, preventing concurrent submissions " +
            "from splitting one incident.",
        },
        {
          id: "traceability",
          label: "Traceability",
          summary: "Workflow changes are recorded in activity history.",
          body:
            "Acknowledgement, assignment, comments, resolution and reopening " +
            "leave activity history instead of silently mutating incident " +
            "status.",
        },
        {
          id: "delivery",
          label: "Delivery",
          summary: "Notifications move through an outbox.",
          body:
            "Leases control which worker owns an attempt, while retry and " +
            "delivery status remain inspectable after the originating " +
            "request completes.",
        },
      ] satisfies ProjectTechnicalTopic[],
    },
    {
      name: "Tracer",
      status: "Active Development",
      summary: {
        layout: "stacked",
        body:
          "I built Tracer as a local-first personal finance app backed by " +
          "SQLite. It stores EUR amounts as integer cents and rebuilds " +
          "ledger and dashboard projections from recorded events. CSV " +
          "imports are reviewed before reaching the ledger, with local " +
          "tools for backup, restore validation and recovery.",
      },
      technologies: [
        "Java 21",
        "Spring Boot",
        "SQLite",
        "Flyway",
        "Spring JDBC",
        "Thymeleaf",
        "jpackage",
      ],
      projectMedia: [
        {
          src: "/projects/tracer/overview.png",
          label: "Overview",
          alt:
            "Tracer overview with monthly projections, financial readings " +
            "and a weekly planner.",
          width: 3024,
          height: 1964,
        },
        {
          src: "/projects/tracer/transactions.png",
          label: "Transactions",
          alt:
            "Tracer transaction and transfer forms above the local ledger " +
            "history.",
          width: 3024,
          height: 1964,
        },
        {
          src: "/projects/tracer/accounts.png",
          label: "Accounts",
          alt:
            "Tracer account overview with balances, card exposure and recent " +
            "transactions.",
          width: 3024,
          height: 1964,
        },
        {
          src: "/projects/tracer/budget.png",
          label: "Budget",
          alt:
            "Tracer monthly budget with category limits, spending and " +
            "recurring entries.",
          width: 3024,
          height: 1964,
        },
        {
          src: "/projects/tracer/statements.png",
          label: "Statements",
          alt:
            "Tracer statement import review with duplicate detection and " +
            "reconciliation state.",
          width: 3024,
          height: 1964,
        },
      ] satisfies ProjectMediaCollection,
      mediaPosition: "left",
      technicalTopics: [
        {
          id: "local-first",
          label: "Local-first",
          summary: "SQLite data stays local without a hosted backend.",
          body:
            "Tracer uses a configurable local home for its SQLite database, " +
            "documents and recovery files. The runtime listens on the " +
            "loopback interface by default, so financial data stays on the " +
            "user's machine.",
        },
        {
          id: "money-integrity",
          label: "Money integrity",
          summary: "EUR amounts are stored as integer cents.",
          body:
            "Calculations and validation share that monetary representation. " +
            "Transfer entries must net to zero, while corrections and voids " +
            "are recorded as new events rather than rewriting earlier " +
            "financial history.",
        },
        {
          id: "commands-events",
          label: "Commands + events",
          summary: "Commands record events and update projections.",
          body:
            "Financial commands record append-only application events and " +
            "update the projections used by the ledger and dashboard. " +
            "Completed command retries return the existing result instead of " +
            "applying the same change twice, and committed events can be " +
            "replayed to rebuild derived state.",
        },
        {
          id: "recovery",
          label: "Recovery",
          summary: "Backups support validation before restore.",
          body:
            "Backups include checksums and support dry-run validation. " +
            "Recovery drills rebuild a temporary Tracer home and compare " +
            "event, command, ledger and balance totals, while local exports " +
            "provide a portable view of the stored data.",
        },
        {
          id: "review-flows",
          label: "Review flows",
          summary: "CSV imports are staged before they can affect the ledger.",
          body:
            "Potential duplicates require an explicit decision, and " +
            "reconciliation matches statement rows to existing transactions " +
            "by exact amount instead of silently creating new records.",
        },
      ] satisfies ProjectTechnicalTopic[],
    },
  ] satisfies PortfolioProject[],
} as const;
