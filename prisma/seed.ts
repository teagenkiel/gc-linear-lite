import "dotenv/config";

import { PrismaPg } from "@prisma/adapter-pg";

import { getEnv } from "../src/server/env";
import {
  PrismaClient,
  TaskPriority,
  TaskStatus,
  TaskType,
} from "../src/server/generated/prisma/client";

const adapter = new PrismaPg({ connectionString: getEnv().DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const SEED_MEMBER_KEYS = {
  Teagen: "teagen",
  Caleb: "caleb",
  Hannah: "hannah",
  Lucas: "lucas",
  Maya: "maya",
  Sofia: "sofia",
} as const;

type SeedMemberKey = (typeof SEED_MEMBER_KEYS)[keyof typeof SEED_MEMBER_KEYS];

type SeedMemberInput = {
  key: SeedMemberKey;
  name: string;
  avatarUrl: string;
};

type SeedTaskInput = {
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  type: TaskType;
  points: 1 | 2 | 3 | 5 | 8 | null;
  assignee: SeedMemberKey | null;
  creator: SeedMemberKey;
};

const SEED_MEMBERS: ReadonlyArray<SeedMemberInput> = [
  {
    key: SEED_MEMBER_KEYS.Teagen,
    name: "Teagen Kiel",
    avatarUrl: "/avatars/teagen-kiel.jpg",
  },
  {
    key: SEED_MEMBER_KEYS.Caleb,
    name: "Caleb Mercer",
    avatarUrl: "/avatars/caleb-mercer.jpg",
  },
  {
    key: SEED_MEMBER_KEYS.Hannah,
    name: "Hannah Okafor",
    avatarUrl: "/avatars/hannah-okafor.jpg",
  },
  {
    key: SEED_MEMBER_KEYS.Lucas,
    name: "Lucas Lindqvist",
    avatarUrl: "/avatars/lucas-lindqvist.jpg",
  },
  {
    key: SEED_MEMBER_KEYS.Maya,
    name: "Maya Patel",
    avatarUrl: "/avatars/maya-patel.jpg",
  },
  {
    key: SEED_MEMBER_KEYS.Sofia,
    name: "Sofia Alvarez",
    avatarUrl: "/avatars/sofia-alvarez.jpg",
  },
];

/**
 * Example project: Playbook Redlining v2 & Exact Quote Verification for GC AI for Word.
 * Covers the core product surfaces an engineering team at GC AI ships for in-house counsel:
 * the Microsoft Word add-in, negotiation playbooks, Exact Quote citations, Contract Intelligence
 * vault search, Easy Prompt / Skill Library, and enterprise zero-data-retention controls.
 */
const SEED_TASKS: ReadonlyArray<SeedTaskInput> = [
  // Done (completed project milestones)
  {
    title: "Define versioned playbook rule schema for MSA and DPA clauses",
    description:
      "Model preferred language, acceptable fallback positions, and hard-line escalation triggers per clause category so legal teams can version company playbooks without breaking active matter reviews.",
    status: TaskStatus.DONE,
    priority: TaskPriority.HIGH,
    type: TaskType.CHORE,
    points: 5,
    assignee: SEED_MEMBER_KEYS.Teagen,
    creator: SEED_MEMBER_KEYS.Teagen,
  },
  {
    title: "Enforce zero-data-retention headers on all LLM providers",
    description:
      "Attach tenant-level ZDR request headers and assert provider routing configuration across OpenAI, Anthropic, and Google clients during startup health checks.",
    status: TaskStatus.DONE,
    priority: TaskPriority.HIGH,
    type: TaskType.CHORE,
    points: 3,
    assignee: SEED_MEMBER_KEYS.Maya,
    creator: SEED_MEMBER_KEYS.Teagen,
  },
  {
    title: "Set up OOXML tracked-changes harness for Word Add-in tests",
    description:
      "Add fixture DOCX agreements with nested lists, footnotes, and existing counterparty markups so CI can diff generated w:ins and w:del nodes deterministically.",
    status: TaskStatus.DONE,
    priority: TaskPriority.MEDIUM,
    type: TaskType.CHORE,
    points: 5,
    assignee: SEED_MEMBER_KEYS.Caleb,
    creator: SEED_MEMBER_KEYS.Maya,
  },

  // Verification (top row of In Flight grid)
  {
    title: "Anchor Exact Quote spans across split DOCX text runs",
    description:
      "Word frequently splits a single sentence across multiple w:r XML runs when formatting or spellcheck tags intervene. Verify that Exact Quote highlights resolve cleanly to the verbatim source span without dropping punctuation.",
    status: TaskStatus.VERIFICATION,
    priority: TaskPriority.URGENT,
    type: TaskType.BUG,
    points: 3,
    assignee: SEED_MEMBER_KEYS.Teagen,
    creator: SEED_MEMBER_KEYS.Hannah,
  },
  {
    title: "Verify tenant namespace isolation on contract vault search",
    description:
      "Run cross-workspace retrieval regression checks against the vector index and metadata filters to confirm portfolio queries never leak clause snippets or filenames between customer tenants.",
    status: TaskStatus.VERIFICATION,
    priority: TaskPriority.HIGH,
    type: TaskType.CHORE,
    points: 2,
    assignee: SEED_MEMBER_KEYS.Hannah,
    creator: SEED_MEMBER_KEYS.Teagen,
  },
  {
    title: "Confirm rationale comment bubbles export cleanly to Word",
    description:
      "Check desktop Word (macOS and Windows) plus Word for the Web to ensure AI-authored redline rationales preserve author attribution, timestamps, and anchored clause ranges when sent to counterparties.",
    status: TaskStatus.VERIFICATION,
    priority: TaskPriority.MEDIUM,
    type: TaskType.BUG,
    points: 1,
    assignee: SEED_MEMBER_KEYS.Maya,
    creator: SEED_MEMBER_KEYS.Lucas,
  },

  // In Review (middle row of In Flight grid)
  {
    title: "Stream clause-by-clause deviation results into Word sidebar",
    description:
      "Replace the blocking full-document playbook run with Server-Sent Events so counsel sees high-risk indemnity and limitation-of-liability flags within two seconds while remaining clauses evaluate.",
    status: TaskStatus.IN_REVIEW,
    priority: TaskPriority.HIGH,
    type: TaskType.FEATURE,
    points: 5,
    assignee: SEED_MEMBER_KEYS.Teagen,
    creator: SEED_MEMBER_KEYS.Maya,
  },
  {
    title: "Guard redline insertion against malformed nested Word tables",
    description:
      "Counterparty order forms often place pricing and SLA terms inside merged table cells. Detect unsupported Office.js range boundaries before writing tracked changes and fall back to an inline comment instead of throwing.",
    status: TaskStatus.IN_REVIEW,
    priority: TaskPriority.URGENT,
    type: TaskType.BUG,
    points: 3,
    assignee: SEED_MEMBER_KEYS.Caleb,
    creator: SEED_MEMBER_KEYS.Teagen,
  },
  {
    title: "Add Easy Prompt legal intent classifier for NDA reviews",
    description:
      "Translate informal stakeholder asks like 'make sure this mutual NDA covers our contractors' into structured playbook review instructions targeting confidentiality scope, residuals, and term length.",
    status: TaskStatus.IN_REVIEW,
    priority: TaskPriority.MEDIUM,
    type: TaskType.FEATURE,
    points: 3,
    assignee: SEED_MEMBER_KEYS.Lucas,
    creator: SEED_MEMBER_KEYS.Sofia,
  },
  {
    title: "Surface playbook rule provenance inside citation tooltips",
    description:
      "Display the exact playbook name, version number, and policy owner when hovering a suggested fallback clause so attorneys can tell whether guidance came from the US SaaS or EMEA DPA playbook.",
    status: TaskStatus.IN_REVIEW,
    priority: TaskPriority.LOW,
    type: TaskType.FEATURE,
    points: 2,
    assignee: SEED_MEMBER_KEYS.Maya,
    creator: SEED_MEMBER_KEYS.Hannah,
  },

  // In Progress (bottom row of In Flight grid)
  {
    title: "Implement surgical single-clause redlining via Word selection",
    description:
      "Allow lawyers to highlight a single paragraph in GC AI for Word, type a short instruction, and apply targeted tracked edits with minimal diff churn rather than rewriting the entire section.",
    status: TaskStatus.IN_PROGRESS,
    priority: TaskPriority.URGENT,
    type: TaskType.FEATURE,
    points: 5,
    assignee: SEED_MEMBER_KEYS.Caleb,
    creator: SEED_MEMBER_KEYS.Teagen,
  },
  {
    title: "Preserve original paragraph numbering on fallback inserts",
    description:
      "When replacing a rejected third-party clause with an approved playbook fallback, retain Word's existing list level and outline numbering instead of resetting subsection labels to 1(a).",
    status: TaskStatus.IN_PROGRESS,
    priority: TaskPriority.HIGH,
    type: TaskType.BUG,
    points: 2,
    assignee: SEED_MEMBER_KEYS.Caleb,
    creator: SEED_MEMBER_KEYS.Lucas,
  },
  {
    title: "Build multi-model RAG router for Contract Intelligence queries",
    description:
      "Route quick obligation lookups to low-latency models and reserve long-context synthesis models for multi-agreement portfolio comparisons, while keeping Exact Quote grounding mandatory on every path.",
    status: TaskStatus.IN_PROGRESS,
    priority: TaskPriority.HIGH,
    type: TaskType.FEATURE,
    points: 8,
    assignee: SEED_MEMBER_KEYS.Teagen,
    creator: SEED_MEMBER_KEYS.Maya,
  },
  {
    title: "Extract indemnity and liability caps into vault metadata",
    description:
      "Parse super-caps, uncapped carve-outs, and governing law during contract ingestion so portfolio filters can answer 'which enterprise MSAs have a 2x fees cap?' without scanning full bodies.",
    status: TaskStatus.IN_PROGRESS,
    priority: TaskPriority.MEDIUM,
    type: TaskType.FEATURE,
    points: 3,
    assignee: SEED_MEMBER_KEYS.Hannah,
    creator: SEED_MEMBER_KEYS.Sofia,
  },
  {
    title: "Sync active Matter workspace context into GC AI for Word",
    description:
      "Carry over uploaded deal memos, prior redline rounds, and research notes from the web Matter workspace so the Word sidebar understands deal history without re-uploading files.",
    status: TaskStatus.IN_PROGRESS,
    priority: TaskPriority.MEDIUM,
    type: TaskType.FEATURE,
    points: 5,
    assignee: SEED_MEMBER_KEYS.Lucas,
    creator: SEED_MEMBER_KEYS.Teagen,
  },
  {
    title: "Summarize long Word comment threads into negotiation briefs",
    description:
      "Collapse multi-round back-and-forth comments from sales, security, and counterparty counsel into an open-issues table grouped by unresolved clause and suggested next move.",
    status: TaskStatus.IN_PROGRESS,
    priority: TaskPriority.LOW,
    type: TaskType.FEATURE,
    points: 1,
    assignee: SEED_MEMBER_KEYS.Sofia,
    creator: SEED_MEMBER_KEYS.Hannah,
  },

  // Open (Backlog grid — spans all priorities, types, Fibonacci points + unestimated, assigned & unassigned)
  {
    title: "Block Exact Quote output when verbatim match score falls low",
    description:
      "Add a post-generation verifier that checks every cited excerpt against normalized source document text and suppresses ungrounded quotes rather than rendering approximate paraphrases as verbatim.",
    status: TaskStatus.OPEN,
    priority: TaskPriority.URGENT,
    type: TaskType.BUG,
    points: 2,
    assignee: null,
    creator: SEED_MEMBER_KEYS.Maya,
  },
  {
    title: "Handle track-changes conflicts on co-authored SharePoint docs",
    description:
      "When two attorneys edit the same agreement in Word over SharePoint, detect stale paragraph revisions before committing AI redlines and prompt a targeted re-scan of the changed clause.",
    status: TaskStatus.OPEN,
    priority: TaskPriority.URGENT,
    type: TaskType.BUG,
    points: 5,
    assignee: SEED_MEMBER_KEYS.Caleb,
    creator: SEED_MEMBER_KEYS.Teagen,
  },
  {
    title: "Add one-click fallback toggle between preferred and floor terms",
    description:
      "Let counsel switch a proposed redline between the company's primary position and its pre-approved fallback clause inside the Word card without re-running the full deviation analysis.",
    status: TaskStatus.OPEN,
    priority: TaskPriority.HIGH,
    type: TaskType.FEATURE,
    points: 1,
    assignee: null,
    creator: SEED_MEMBER_KEYS.Hannah,
  },
  {
    title: "Support PDF OCR fallback for scanned legacy vendor MSAs",
    description:
      "Route image-only signed PDFs uploaded to Files vaults through layout-aware OCR with bounding-box offsets so Exact Quote jump-to-page highlights still work on executed scans.",
    status: TaskStatus.OPEN,
    priority: TaskPriority.HIGH,
    type: TaskType.FEATURE,
    points: 3,
    assignee: SEED_MEMBER_KEYS.Sofia,
    creator: SEED_MEMBER_KEYS.Maya,
  },
  {
    title: "Ship SOC 2 Type II audit log export for workspace admins",
    description:
      "Expose filterable CSV and JSON audit exports covering document uploads, playbook edits, external sharing events, and model invocation metadata with AES-256 encrypted download links.",
    status: TaskStatus.OPEN,
    priority: TaskPriority.HIGH,
    type: TaskType.FEATURE,
    points: 8,
    assignee: null,
    creator: SEED_MEMBER_KEYS.Teagen,
  },
  {
    title: "Benchmark redline precision on 50 third-party SaaS agreements",
    description:
      "Build an offline evaluation suite scored by in-house attorneys measuring missed high-risk deviations, false-positive flags, and acceptance rate of generated fallback language.",
    status: TaskStatus.OPEN,
    priority: TaskPriority.HIGH,
    type: TaskType.CHORE,
    points: null,
    assignee: SEED_MEMBER_KEYS.Lucas,
    creator: SEED_MEMBER_KEYS.Caleb,
  },
  {
    title: "Add DPA subprocessor checklist to the legal Skill Library",
    description:
      "Package a reusable GDPR/CCPA review skill that verifies transfer mechanisms, breach notification timelines, and subprocessor objection windows against uploaded privacy standards.",
    status: TaskStatus.OPEN,
    priority: TaskPriority.MEDIUM,
    type: TaskType.FEATURE,
    points: 1,
    assignee: null,
    creator: SEED_MEMBER_KEYS.Sofia,
  },
  {
    title: "Index auto-renewal notice windows for portfolio alert queries",
    description:
      "Normalize effective dates, initial terms, and opt-out deadlines into structured fields so legal ops can query upcoming vendor renewals within 60 or 90 days across the vault.",
    status: TaskStatus.OPEN,
    priority: TaskPriority.MEDIUM,
    type: TaskType.FEATURE,
    points: 2,
    assignee: SEED_MEMBER_KEYS.Hannah,
    creator: SEED_MEMBER_KEYS.Lucas,
  },
  {
    title: "Allow bulk playbook import from existing Word policy tables",
    description:
      "Parse three-column DOCX negotiation matrices (Clause, Standard Position, Fallback) into draft playbook rules with an interactive review step before publishing to the workspace.",
    status: TaskStatus.OPEN,
    priority: TaskPriority.MEDIUM,
    type: TaskType.FEATURE,
    points: 3,
    assignee: null,
    creator: SEED_MEMBER_KEYS.Teagen,
  },
  {
    title: "Add side-by-side diff preview before applying batch redlines",
    description:
      "Show a clean inline preview of all queued tracked changes in the Word add-in so counsel can uncheck individual edits before modifying the underlying document.",
    status: TaskStatus.OPEN,
    priority: TaskPriority.MEDIUM,
    type: TaskType.FEATURE,
    points: 5,
    assignee: SEED_MEMBER_KEYS.Maya,
    creator: SEED_MEMBER_KEYS.Caleb,
  },
  {
    title: "Cache verified regulatory citations for 24h in Legal Research",
    description:
      "Avoid redundant lookups against authoritative federal and state regulatory feeds while preserving fresh retrieval timestamps and direct link validation on every answer.",
    status: TaskStatus.OPEN,
    priority: TaskPriority.LOW,
    type: TaskType.CHORE,
    points: 2,
    assignee: null,
    creator: SEED_MEMBER_KEYS.Sofia,
  },
  {
    title: "Add keyboard shortcuts for accepting or dismissing redlines",
    description:
      "Support j/k navigation between flagged playbook deviations and quick accept/skip bindings in the Word task pane so power users can clear routine NDAs without touching the mouse.",
    status: TaskStatus.OPEN,
    priority: TaskPriority.LOW,
    type: TaskType.FEATURE,
    points: 3,
    assignee: SEED_MEMBER_KEYS.Sofia,
    creator: SEED_MEMBER_KEYS.Hannah,
  },
  {
    title: "Explore outside counsel guideline templates for Skill Library",
    description:
      "Draft an initial set of reusable prompts and billing-policy checks for legal departments preparing annual outside counsel guidelines and vendor RFP packets.",
    status: TaskStatus.OPEN,
    priority: TaskPriority.NONE,
    type: TaskType.CHORE,
    points: null,
    assignee: null,
    creator: SEED_MEMBER_KEYS.Lucas,
  },
];

async function createSeedTask(
  teamId: string,
  membersByKey: ReadonlyMap<SeedMemberKey, { id: string; name: string }>,
  input: SeedTaskInput,
): Promise<{ number: number; assigneeName: string }> {
  if (input.status !== TaskStatus.OPEN && input.assignee === null) {
    throw new Error(
      `Seed task "${input.title}" with status ${input.status} must have an assignee.`,
    );
  }

  const creator = membersByKey.get(input.creator);
  if (!creator) {
    throw new Error(`Unknown seed creator key "${input.creator}".`);
  }

  const assignee = input.assignee ? membersByKey.get(input.assignee) : null;
  if (input.assignee !== null && !assignee) {
    throw new Error(`Unknown seed assignee key "${input.assignee}".`);
  }

  return prisma.$transaction(async (tx) => {
    const updatedTeam = await tx.team.update({
      where: { id: teamId },
      data: { nextTaskNumber: { increment: 1 } },
      select: { nextTaskNumber: true },
    });

    const number = updatedTeam.nextTaskNumber - 1;

    await tx.task.create({
      data: {
        teamId,
        number,
        title: input.title,
        description: input.description,
        status: input.status,
        priority: input.priority,
        type: input.type,
        points: input.points,
        assigneeId: assignee?.id ?? null,
        creatorId: creator.id,
      },
    });

    return {
      number,
      assigneeName: assignee?.name ?? "Unassigned",
    };
  });
}

async function main(): Promise<void> {
  console.log("Resetting database tables...");
  await prisma.savedView.deleteMany();
  await prisma.task.deleteMany();
  await prisma.teamMembership.deleteMany();
  await prisma.team.deleteMany();
  await prisma.user.deleteMany();
  await prisma.workspace.deleteMany();

  const workspace = await prisma.workspace.create({
    data: {
      name: "GC AI",
      slug: "gc-ai",
    },
  });
  console.log(
    `Created workspace "${workspace.name}" (slug: ${workspace.slug})`,
  );

  const team = await prisma.team.create({
    data: {
      workspaceId: workspace.id,
      name: "Engineering",
      key: "ENG",
      nextTaskNumber: 1,
    },
  });
  console.log(`Created team "${team.name}" (key: ${team.key})`);

  const membersByKey = new Map<SeedMemberKey, { id: string; name: string }>();
  console.log(`\nCreating ${SEED_MEMBERS.length} team members:`);
  for (const memberInput of SEED_MEMBERS) {
    const user = await prisma.user.create({
      data: {
        name: memberInput.name,
        avatarUrl: memberInput.avatarUrl,
      },
    });

    await prisma.teamMembership.create({
      data: {
        userId: user.id,
        teamId: team.id,
      },
    });

    membersByKey.set(memberInput.key, { id: user.id, name: user.name });
    console.log(`  - ${user.name}`);
  }

  const statusCounts: Record<TaskStatus, number> = {
    [TaskStatus.OPEN]: 0,
    [TaskStatus.IN_PROGRESS]: 0,
    [TaskStatus.IN_REVIEW]: 0,
    [TaskStatus.VERIFICATION]: 0,
    [TaskStatus.DONE]: 0,
  };

  console.log(
    `\nSeeding ${SEED_TASKS.length} tasks for Playbook Redlining v2 & Exact Quote Verification:`,
  );
  for (const taskInput of SEED_TASKS) {
    const { number, assigneeName } = await createSeedTask(
      team.id,
      membersByKey,
      taskInput,
    );
    statusCounts[taskInput.status] += 1;

    const identifier = `${team.key}-${number}`;
    const pointsLabel =
      taskInput.points === null ? "unestimated" : `${taskInput.points}pt`;
    console.log(
      `  [${identifier}] (${taskInput.status} | ${taskInput.priority} | ${taskInput.type} | ${pointsLabel} | ${assigneeName}) ${taskInput.title}`,
    );
  }

  const statusSummary = Object.entries(statusCounts)
    .map(([status, count]) => `${status}: ${count}`)
    .join(", ");

  console.log(
    `\nSeed complete: ${SEED_MEMBERS.length} members and ${SEED_TASKS.length} tasks (${statusSummary}).`,
  );
}

try {
  await main();
} finally {
  await prisma.$disconnect();
}
