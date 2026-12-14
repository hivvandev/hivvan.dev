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
type ProjectMediaPreviewFit = "contain" | "cover";

export type ProjectSummary = {
  layout: "stacked" | "wrapped";
  lead?: readonly string[];
  body: string;
};

export type PortfolioProject = {
  name: string;
  status: "Active Development";
  repositoryUrl?: string;
  summary: ProjectSummary;
  technologies: readonly string[];
  projectMedia: ProjectMediaCollection;
  mediaPosition: ProjectMediaPosition;
  mediaPreviewFit?: ProjectMediaPreviewFit;
  technicalTopics: readonly ProjectTechnicalTopic[];
};

export const homeHero = {
  eyebrow: siteMeta.domain,
  title: "Héctor V.",
  introduction: [
    "APPLIED AI & FORWARD DEPLOYED ENGINEERING.",
    "Requirements analysis, system integration and development of " +
      "applications with LLMs, RAG and tool-using agents. Evaluation of " +
      "results and actions, execution tracing, and measurement of " +
      "latency and token usage.",
  ] as const,
  about: [
    "A full-stack background in Java, Python and TypeScript, with a focus " +
      "on backend systems and data consistency. Experience in logistics and " +
      "customer-facing roles informs a practical approach to engineering: " +
      "understanding workflows, making constraints explicit and testing how " +
      "software behaves when inputs change, requests are repeated or " +
      "dependencies fail.",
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
      name: "Purchase Reconciliation",
      repositoryUrl: `${siteContact.github.href}/purchase-reconciliation`,
      status: "Active Development",
      summary: {
        layout: "stacked",
        body:
          "Purchase Reconciliation matches supplier invoices to purchase " +
          "orders and delivery notes, line by line. It flags price " +
          "differences and calculates the net value of units billed without " +
          "proof of delivery. Buyers can trace each discrepancy to a PDF " +
          "page or CSV row.",
      },
      technologies: [
        "Python 3.14",
        "FastAPI",
        "PostgreSQL 17",
        "Pydantic",
        "Ollama",
        "Tesseract",
        "Docker",
      ],
      projectMedia: [
        {
          src: "/projects/purchase-reconciliation/invoice-comparison.png",
          label: "Invoice check",
          alt:
            "The invoice and order both list 120 units. The delivery note " +
            "covers 108, leaving €216 without supporting documentation.",
          width: 2976,
          height: 2338,
        },
        {
          src: "/projects/purchase-reconciliation/invoice-reading.png",
          label: "PDF review",
          alt:
            "The original PDF appears beside the draft. The reader flags " +
            "the invoice number for review and leaves the field blank.",
          width: 2976,
          height: 4058,
        },
        {
          src: "/projects/purchase-reconciliation/follow-up-history.png",
          label: "Supplier follow-up",
          alt:
            "The buyer requested a delivery note for the last box of 12 " +
            "towels from Harbour Linen. The follow-up is due on 18 December.",
          width: 2760,
          height: 2048,
        },
        {
          src: "/projects/purchase-reconciliation/review-report.png",
          label: "Saved report",
          alt:
            "The saved review shows €216 awaiting evidence. The delivery " +
            "note covers nine of ten boxes.",
          width: 2912,
          height: 2574,
        },
        {
          src: "/projects/purchase-reconciliation/duplicate-delivery.png",
          label: "Duplicate upload",
          alt:
            "The app recognizes a duplicate delivery note. The documented " +
            "quantity stays at 120 units and the difference remains €0.",
          width: 2976,
          height: 2832,
        },
      ] satisfies ProjectMediaCollection,
      mediaPosition: "left",
      mediaPreviewFit: "contain",
      technicalTopics: [
        {
          id: "architecture",
          label: "Architecture",
          summary: "Reconciliation works without a language model.",
          body:
            "The FastAPI app and CLI share a pure Python function that " +
            "checks each invoice line and calculates amounts with Decimal. " +
            "If any amount is unknown, the engine withholds the total to " +
            "avoid reporting a partial sum.",
        },
        {
          id: "matching",
          label: "Matching",
          summary: "The same item can have two prices on one order.",
          body:
            "The engine indexes order lines by supplier, order number and " +
            "line number to find the agreed price. For goods delivered in " +
            "packs, it converts quantities using the supplier’s pack size " +
            "on the date of each delivery note.",
        },
        {
          id: "ai-validation",
          label: "AI validation",
          summary: "Extracted values must match the source text.",
          body:
            "Pydantic validates the JSON returned by the local model. The " +
            "reader then checks each value against the cited PDF page and " +
            "leaves unsupported fields blank. Buyers confirm the draft " +
            "before reconciliation.",
        },
        {
          id: "idempotency",
          label: "Idempotency",
          summary: "Repeat uploads leave quantities unchanged.",
          body:
            "A PostgreSQL advisory lock keyed by the PDF’s SHA-256 hash " +
            "serializes concurrent uploads of the same file. When the " +
            "details match, the second upload reuses the saved record so " +
            "the delivery counts only once.",
        },
        {
          id: "concurrency",
          label: "Concurrency",
          summary: "What if a delivery note arrives mid-review?",
          body:
            "Before saving, a PostgreSQL transaction checks the review " +
            "version and evidence hash. If either has changed, the app " +
            "returns HTTP 409 and asks the buyer to recheck the figures. " +
            "Saved reviews keep their original snapshots.",
        },
      ] satisfies ProjectTechnicalTopic[],
    },
    {
      name: "Forge",
      status: "Active Development",
      summary: {
        layout: "stacked",
        body:
          "Forge is a local-first execution engine for declarative data " +
          "pipelines. It reads bounded CSV files and cursor-paginated REST " +
          "APIs, processes records in batches, and writes them to PostgreSQL. " +
          "Pipeline versions are immutable, while execution state, " +
          "checkpoints, and batch receipts are stored durably. If a worker " +
          "stops after PostgreSQL commits a batch but before the control " +
          "checkpoint advances, the next worker reconciles the stored receipt " +
          "before continuing.",
      },
      technologies: [
        "Python 3.14",
        "FastAPI",
        "PostgreSQL 18",
        "SQLAlchemy 2",
        "Alembic",
        "React 19",
        "Docker",
      ],
      projectMedia: [
        {
          src: "/projects/forge/recovery-proof.png",
          label: "Recovery proof",
          alt:
            "Forge execution detail showing 10,000 records processed, one " +
            "retry, one worker recovery and verified crash-recovery evidence.",
          width: 3024,
          height: 1964,
        },
        {
          src: "/projects/forge/key-activity.png",
          label: "Activity",
          alt:
            "Forge execution activity showing HTTP 429 retry, worker crash, " +
            "lease reclaim, receipt match and completion in stored order.",
          width: 3024,
          height: 1964,
        },
        {
          src: "/projects/forge/pipeline-detail.png",
          label: "Pipeline",
          alt:
            "Forge pipeline detail with an immutable version checksum, REST " +
            "source, five stages, PostgreSQL destination and normalized " +
            "manifest.",
          width: 3024,
          height: 1964,
        },
        {
          src: "/projects/forge/overview.png",
          label: "Overview",
          alt:
            "Forge operations overview with published pipelines and recent " +
            "execution outcomes.",
          width: 3024,
          height: 1964,
        },
      ] satisfies ProjectMediaCollection,
      mediaPosition: "right",
      mediaPreviewFit: "cover",
      technicalTopics: [
        {
          id: "manifests",
          label: "Versioning",
          summary: "Every execution uses a fixed pipeline version.",
          body:
            "Forge validates each manifest before publication and stores it " +
            "as an immutable version with a checksum. Each execution " +
            "therefore runs from the exact definition it was created with.",
        },
        {
          id: "ownership",
          label: "Ownership",
          summary: "Only the current worker can advance an execution.",
          body:
            "Workers claim queued executions through a database lease. If a " +
            "lease expires, another worker can take over, while a new lease " +
            "generation prevents the previous worker from updating state.",
        },
        {
          id: "retry",
          label: "Retry",
          summary: "Retries survive worker replacement.",
          body:
            "Transient source and PostgreSQL failures have a fixed budget of " +
            "three attempts. Forge stores the current attempt and retry " +
            "deadline, so a replacement worker continues the same budget.",
        },
        {
          id: "recovery",
          label: "Recovery",
          summary: "Receipts show whether a batch was committed.",
          body:
            "Forge records each batch before writing and commits its " +
            "PostgreSQL rows with a matching receipt. After a crash, the next " +
            "worker checks that receipt before advancing the checkpoint or " +
            "repeating the batch.",
        },
        {
          id: "evidence",
          label: "Crash demo",
          summary: "The bundled demo verifies the recovery path.",
          body:
            "It stops a worker after PostgreSQL commits a batch but before " +
            "Forge advances its checkpoint. The replacement finds the " +
            "receipt, completes the execution and verifies that no duplicate " +
            "business keys were written.",
        },
      ] satisfies ProjectTechnicalTopic[],
    },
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
      mediaPosition: "left",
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
      mediaPosition: "right",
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
