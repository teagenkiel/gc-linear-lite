import {
  TaskPriority,
  TaskStatus,
  TaskType,
} from "../../src/server/generated/prisma/client";
import { defineSeedTeam, SEED_USER_KEYS } from "./shared";

const USERS = SEED_USER_KEYS;

export const PRODUCT_TEAM = defineSeedTeam({
  name: "Product",
  key: "PROD",
  focus: "GC AI platform features, Word add-in, Playbooks, and Matters",
  memberKeys: [
    USERS.Teagen,
    USERS.Caleb,
    USERS.Hannah,
    USERS.Lucas,
    USERS.Maya,
    USERS.Sofia,
  ],
  tasks: [
    // Done
    {
      title: "Define versioned playbook rule schema for MSA and DPA clauses",
      description:
        "Model preferred language, acceptable fallback positions, and hard-line escalation triggers per clause category so legal teams can version company playbooks without breaking active matter reviews.",
      status: TaskStatus.DONE,
      priority: TaskPriority.HIGH,
      type: TaskType.CHORE,
      points: 5,
      assignee: USERS.Teagen,
      creator: USERS.Teagen,
    },
    {
      title: "Set up OOXML tracked-changes harness for Word Add-in tests",
      description:
        "Add fixture DOCX agreements with nested lists, footnotes, and existing counterparty markups so CI can diff generated w:ins and w:del nodes deterministically.",
      status: TaskStatus.DONE,
      priority: TaskPriority.MEDIUM,
      type: TaskType.CHORE,
      points: 5,
      assignee: USERS.Caleb,
      creator: USERS.Maya,
    },
    {
      title: "Ship Matter activity timeline with document version snapshots",
      description:
        "Record uploads, playbook runs, and redline exports in a chronological Matter feed so incoming attorneys can pick up an active commercial negotiation with full context.",
      status: TaskStatus.DONE,
      priority: TaskPriority.HIGH,
      type: TaskType.FEATURE,
      points: 3,
      assignee: USERS.Sofia,
      creator: USERS.Hannah,
    },

    // Verification
    {
      title: "Anchor Exact Quote spans across split DOCX text runs",
      description:
        "Word frequently splits a single sentence across multiple w:r XML runs when formatting or spellcheck tags intervene. Verify that Exact Quote highlights resolve cleanly to the verbatim source span without dropping punctuation.",
      status: TaskStatus.VERIFICATION,
      priority: TaskPriority.URGENT,
      type: TaskType.BUG,
      points: 3,
      assignee: USERS.Teagen,
      creator: USERS.Hannah,
    },
    {
      title: "Confirm rationale comment bubbles export cleanly to Word",
      description:
        "Check desktop Word (macOS and Windows) plus Word for the Web to ensure AI-authored redline rationales preserve author attribution, timestamps, and anchored clause ranges when sent to counterparties.",
      status: TaskStatus.VERIFICATION,
      priority: TaskPriority.MEDIUM,
      type: TaskType.BUG,
      points: 1,
      assignee: USERS.Maya,
      creator: USERS.Lucas,
    },
    {
      title: "Verify Matter sharing permissions for outside counsel guests",
      description:
        "Confirm read-only outside counsel links hide internal company playbooks and private notes while allowing guest reviewers to download redlined agreements and leave clause comments.",
      status: TaskStatus.VERIFICATION,
      priority: TaskPriority.HIGH,
      type: TaskType.CHORE,
      points: 2,
      assignee: USERS.Hannah,
      creator: USERS.Teagen,
    },

    // In Review
    {
      title: "Stream clause-by-clause deviation results into Word sidebar",
      description:
        "Replace the blocking full-document playbook run with Server-Sent Events so counsel sees high-risk indemnity and limitation-of-liability flags within two seconds while remaining clauses evaluate.",
      status: TaskStatus.IN_REVIEW,
      priority: TaskPriority.HIGH,
      type: TaskType.FEATURE,
      points: 5,
      assignee: USERS.Teagen,
      creator: USERS.Maya,
    },
    {
      title: "Guard redline insertion against malformed nested Word tables",
      description:
        "Counterparty order forms often place pricing and SLA terms inside merged table cells. Detect unsupported Office.js range boundaries before writing tracked changes and fall back to an inline comment instead of throwing.",
      status: TaskStatus.IN_REVIEW,
      priority: TaskPriority.URGENT,
      type: TaskType.BUG,
      points: 3,
      assignee: USERS.Caleb,
      creator: USERS.Teagen,
    },
    {
      title: "Add Easy Prompt legal intent composer for NDA reviews",
      description:
        "Guide counsel from informal asks like 'make sure this mutual NDA covers our contractors' into structured playbook review instructions targeting confidentiality scope, residuals, and term length.",
      status: TaskStatus.IN_REVIEW,
      priority: TaskPriority.MEDIUM,
      type: TaskType.FEATURE,
      points: 3,
      assignee: USERS.Lucas,
      creator: USERS.Sofia,
    },
    {
      title: "Surface playbook rule provenance inside citation tooltips",
      description:
        "Display the exact playbook name, version number, and policy owner when hovering a suggested fallback clause so attorneys can tell whether guidance came from the US SaaS or EMEA DPA playbook.",
      status: TaskStatus.IN_REVIEW,
      priority: TaskPriority.LOW,
      type: TaskType.FEATURE,
      points: 2,
      assignee: USERS.Maya,
      creator: USERS.Hannah,
    },

    // In Progress
    {
      title: "Implement surgical single-clause redlining via Word selection",
      description:
        "Allow lawyers to highlight a single paragraph in GC AI for Word, type a short instruction, and apply targeted tracked edits with minimal diff churn rather than rewriting the entire section.",
      status: TaskStatus.IN_PROGRESS,
      priority: TaskPriority.URGENT,
      type: TaskType.FEATURE,
      points: 5,
      assignee: USERS.Caleb,
      creator: USERS.Teagen,
    },
    {
      title: "Preserve original paragraph numbering on fallback inserts",
      description:
        "When replacing a rejected third-party clause with an approved playbook fallback, retain Word's existing list level and outline numbering instead of resetting subsection labels to 1(a).",
      status: TaskStatus.IN_PROGRESS,
      priority: TaskPriority.HIGH,
      type: TaskType.BUG,
      points: 2,
      assignee: USERS.Caleb,
      creator: USERS.Lucas,
    },
    {
      title: "Build portfolio comparison table for Contract Vault queries",
      description:
        "Render structured side-by-side columns for liability caps, governing law, and renewal windows across selected agreements with click-through links to Exact Quote highlights.",
      status: TaskStatus.IN_PROGRESS,
      priority: TaskPriority.HIGH,
      type: TaskType.FEATURE,
      points: 8,
      assignee: USERS.Hannah,
      creator: USERS.Sofia,
    },
    {
      title: "Sync active Matter workspace context into GC AI for Word",
      description:
        "Carry over uploaded deal memos, prior redline rounds, and research notes from the web Matter workspace so the Word sidebar understands deal history without re-uploading files.",
      status: TaskStatus.IN_PROGRESS,
      priority: TaskPriority.MEDIUM,
      type: TaskType.FEATURE,
      points: 5,
      assignee: USERS.Lucas,
      creator: USERS.Teagen,
    },
    {
      title: "Summarize long Word comment threads into negotiation briefs",
      description:
        "Collapse multi-round back-and-forth comments from sales, security, and counterparty counsel into an open-issues table grouped by unresolved clause and suggested next move.",
      status: TaskStatus.IN_PROGRESS,
      priority: TaskPriority.LOW,
      type: TaskType.FEATURE,
      points: 1,
      assignee: USERS.Sofia,
      creator: USERS.Hannah,
    },

    // Open (Backlog)
    {
      title: "Handle track-changes conflicts on co-authored SharePoint docs",
      description:
        "When two attorneys edit the same agreement in Word over SharePoint, detect stale paragraph revisions before committing AI redlines and prompt a targeted re-scan of the changed clause.",
      status: TaskStatus.OPEN,
      priority: TaskPriority.URGENT,
      type: TaskType.BUG,
      points: 5,
      assignee: USERS.Caleb,
      creator: USERS.Teagen,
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
      creator: USERS.Hannah,
    },
    {
      title: "Support PDF OCR preview with jump-to-page highlights in Vault",
      description:
        "Render bounding-box highlights over scanned legacy vendor MSAs in the document viewer so Exact Quote citations scroll directly to the executed signature or indemnity page.",
      status: TaskStatus.OPEN,
      priority: TaskPriority.HIGH,
      type: TaskType.FEATURE,
      points: 3,
      assignee: USERS.Sofia,
      creator: USERS.Maya,
    },
    {
      title: "Ship admin audit log explorer with CSV and JSON exports",
      description:
        "Give workspace admins a filterable UI to review document uploads, playbook edits, external shares, and exported deliverables across their legal department.",
      status: TaskStatus.OPEN,
      priority: TaskPriority.HIGH,
      type: TaskType.FEATURE,
      points: 8,
      assignee: null,
      creator: USERS.Teagen,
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
      creator: USERS.Sofia,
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
      creator: USERS.Teagen,
    },
    {
      title: "Add side-by-side diff preview before applying batch redlines",
      description:
        "Show a clean inline preview of all queued tracked changes in the Word add-in so counsel can uncheck individual edits before modifying the underlying document.",
      status: TaskStatus.OPEN,
      priority: TaskPriority.MEDIUM,
      type: TaskType.FEATURE,
      points: 5,
      assignee: USERS.Maya,
      creator: USERS.Caleb,
    },
    {
      title: "Add keyboard shortcuts for accepting or dismissing redlines",
      description:
        "Support j/k navigation between flagged playbook deviations and quick accept/skip bindings in the Word task pane so power users can clear routine NDAs without touching the mouse.",
      status: TaskStatus.OPEN,
      priority: TaskPriority.LOW,
      type: TaskType.FEATURE,
      points: 3,
      assignee: USERS.Sofia,
      creator: USERS.Hannah,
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
      creator: USERS.Lucas,
    },
  ],
});
