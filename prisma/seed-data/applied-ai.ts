import {
  TaskPriority,
  TaskStatus,
  TaskType,
} from "../../src/server/generated/prisma/client";
import { defineSeedTeam, SEED_USER_KEYS } from "./shared";

const USERS = SEED_USER_KEYS;

export const APPLIED_AI_TEAM = defineSeedTeam({
  name: "Applied AI",
  key: "AI",
  focus: "Evaluation frameworks, LLM judges, and legal RAG pipelines",
  memberKeys: [
    USERS.Priya,
    USERS.Daniel,
    USERS.Nadia,
    USERS.Owen,
    USERS.MeiLing,
  ],
  tasks: [
    // Done
    {
      title: "Curate 150-contract golden eval set with attorney ground truth",
      description:
        "Assemble anonymized MSAs, DPAs, and order forms annotated by senior commercial counsel with canonical clause spans, deviation severity, and approved fallback edits for repeatable offline scoring.",
      status: TaskStatus.DONE,
      priority: TaskPriority.HIGH,
      type: TaskType.CHORE,
      points: 8,
      assignee: USERS.Priya,
      creator: USERS.Priya,
    },
    {
      title: "Add Recall@k and MRR metrics to Contract Vault retrieval CI",
      description:
        "Track chunk-level and clause-level Recall@5, Recall@20, and MRR on every embedding or chunker PR so retrieval regressions fail before reaching staging.",
      status: TaskStatus.DONE,
      priority: TaskPriority.HIGH,
      type: TaskType.FEATURE,
      points: 3,
      assignee: USERS.Daniel,
      creator: USERS.Owen,
    },
    {
      title: "Fix boilerplate header chunks dominating cosine similarity",
      description:
        "Strip repeated page headers, Bates stamps, and footers prior to embedding ingestion so short definitions queries no longer rank cover-page boilerplate above substantive clauses.",
      status: TaskStatus.DONE,
      priority: TaskPriority.MEDIUM,
      type: TaskType.BUG,
      points: 2,
      assignee: USERS.MeiLing,
      creator: USERS.Daniel,
    },

    // Verification
    {
      title: "Audit LLM-as-a-judge agreement against human legal reviewers",
      description:
        "Compute Cohen's kappa and confusion matrices between our rubric judge and three commercial attorneys across 200 redline pairs to verify the automated grader is calibrated before gating releases.",
      status: TaskStatus.VERIFICATION,
      priority: TaskPriority.URGENT,
      type: TaskType.CHORE,
      points: 5,
      assignee: USERS.Priya,
      creator: USERS.Nadia,
    },
    {
      title: "Verify cross-encoder reranker latency under 350ms p95",
      description:
        "Validate batched top-50 to top-10 reranking on long multi-exhibit SaaS agreements so improved precision on limitation-of-liability queries stays within the interactive search budget.",
      status: TaskStatus.VERIFICATION,
      priority: TaskPriority.HIGH,
      type: TaskType.FEATURE,
      points: 3,
      assignee: USERS.Daniel,
      creator: USERS.Priya,
    },
    {
      title: "Confirm negative-retrieval evals catch unanswerable prompts",
      description:
        "Run abstention benchmarks where target clauses are intentionally absent from the vault to confirm the synthesizer refuses cleanly instead of fabricating citations.",
      status: TaskStatus.VERIFICATION,
      priority: TaskPriority.MEDIUM,
      type: TaskType.CHORE,
      points: 2,
      assignee: USERS.Nadia,
      creator: USERS.Owen,
    },

    // In Review
    {
      title: "Implement clause-aware hierarchical chunking with parent links",
      description:
        "Split agreements along section and subsection boundaries while storing parent clause summaries and defined-term references so retrieved child chunks preserve surrounding legal qualifiers.",
      status: TaskStatus.IN_REVIEW,
      priority: TaskPriority.URGENT,
      type: TaskType.FEATURE,
      points: 5,
      assignee: USERS.Daniel,
      creator: USERS.Priya,
    },
    {
      title: "Fix position bias in pairwise playbook redline judge prompts",
      description:
        "Pairwise eval runs currently favor Candidate A by 9 percentage points on borderline indemnity edits. Randomize order, evaluate both permutations, and score swaps as ties when inconsistent.",
      status: TaskStatus.IN_REVIEW,
      priority: TaskPriority.HIGH,
      type: TaskType.BUG,
      points: 3,
      assignee: USERS.Nadia,
      creator: USERS.Priya,
    },
    {
      title: "Add hybrid BM25 and dense reciprocal-rank fusion for vault RAG",
      description:
        "Combine lexical BM25 matching for exact statutory citations, defined terms, and dollar caps with dense semantic retrieval using tuned RRF weights per query class.",
      status: TaskStatus.IN_REVIEW,
      priority: TaskPriority.HIGH,
      type: TaskType.FEATURE,
      points: 5,
      assignee: USERS.Owen,
      creator: USERS.Daniel,
    },

    // In Progress
    {
      title: "Build meta-eval harness to detect rubric judge score drift",
      description:
        "Run a fixed canary suite of known-good and subtly flawed legal outputs whenever judge prompts or frontier model snapshots change, alerting if score variance exceeds 2 percent.",
      status: TaskStatus.IN_PROGRESS,
      priority: TaskPriority.URGENT,
      type: TaskType.FEATURE,
      points: 5,
      assignee: USERS.Priya,
      creator: USERS.Nadia,
    },
    {
      title: "Build multi-model RAG router for Contract Intelligence queries",
      description:
        "Route single-document obligation lookups to fast models and reserve long-context synthesis models for multi-agreement portfolio comparisons, while keeping Exact Quote grounding mandatory.",
      status: TaskStatus.IN_PROGRESS,
      priority: TaskPriority.HIGH,
      type: TaskType.FEATURE,
      points: 8,
      assignee: USERS.Owen,
      creator: USERS.Priya,
    },
    {
      title: "Extract indemnity super-caps and carve-outs into RAG metadata",
      description:
        "Run structured extraction at ingestion time to populate filterable cap multipliers, excluded claims, and governing-law fields so portfolio queries pre-filter before vector search.",
      status: TaskStatus.IN_PROGRESS,
      priority: TaskPriority.MEDIUM,
      type: TaskType.FEATURE,
      points: 3,
      assignee: USERS.MeiLing,
      creator: USERS.Daniel,
    },
    {
      title: "Stop Exact Quote verifier from rejecting minor whitespace diffs",
      description:
        "Smart quotes, non-breaking spaces, and soft hyphens inside extracted DOCX runs trigger false-negative faithfulness failures. Normalize Unicode typography before computing span alignment.",
      status: TaskStatus.IN_PROGRESS,
      priority: TaskPriority.HIGH,
      type: TaskType.BUG,
      points: 2,
      assignee: USERS.Nadia,
      creator: USERS.MeiLing,
    },
    {
      title: "Add defined-term expansion to multi-hop contract retrieval",
      description:
        "Resolve capitalized legal terms like 'Confidential Information' or 'Affiliate' from the Definitions section and inject their definitions into second-hop retrieval queries.",
      status: TaskStatus.IN_PROGRESS,
      priority: TaskPriority.MEDIUM,
      type: TaskType.FEATURE,
      points: 5,
      assignee: USERS.Daniel,
      creator: USERS.Owen,
    },

    // Open (Backlog)
    {
      title: "Block Exact Quote output when verbatim match score falls low",
      description:
        "Enforce a post-generation grounding gate that verifies every cited excerpt against normalized source spans and suppresses ungrounded quotes rather than rendering approximate paraphrases.",
      status: TaskStatus.OPEN,
      priority: TaskPriority.URGENT,
      type: TaskType.BUG,
      points: 2,
      assignee: null,
      creator: USERS.Nadia,
    },
    {
      title: "Benchmark redline precision across 50 third-party SaaS MSAs",
      description:
        "Score missed high-risk deviations, false-positive flags, and attorney acceptance rate of generated fallback language across candidate model checkpoints.",
      status: TaskStatus.OPEN,
      priority: TaskPriority.HIGH,
      type: TaskType.CHORE,
      points: null,
      assignee: USERS.Priya,
      creator: USERS.Owen,
    },
    {
      title: "Run long-context vs RAG ablation on 80-page M&A agreements",
      description:
        "Measure citation accuracy, needle-in-a-haystack recall, cost per run, and time-to-first-token comparing full-document stuffing against hierarchical RAG on complex purchase agreements.",
      status: TaskStatus.OPEN,
      priority: TaskPriority.HIGH,
      type: TaskType.CHORE,
      points: 5,
      assignee: USERS.Owen,
      creator: USERS.Priya,
    },
    {
      title: "Add adversarial prompt-injection cases to document RAG evals",
      description:
        "Embed hidden white-text override instructions inside synthetic counterparty PDFs and verify the extraction and redline pipelines ignore untrusted document directives.",
      status: TaskStatus.OPEN,
      priority: TaskPriority.HIGH,
      type: TaskType.FEATURE,
      points: 3,
      assignee: null,
      creator: USERS.MeiLing,
    },
    {
      title: "Detect table-cell misalignment in PDF layout-aware OCR chunks",
      description:
        "Multi-column pricing schedules in scanned vendor PDFs merge adjacent rows during OCR chunking, causing RAG answers to pair the wrong fee cap with the wrong renewal tier.",
      status: TaskStatus.OPEN,
      priority: TaskPriority.MEDIUM,
      type: TaskType.BUG,
      points: 3,
      assignee: USERS.MeiLing,
      creator: USERS.Daniel,
    },
    {
      title: "Build slice-level eval breakdown by contract type and length",
      description:
        "Segment eval reports across NDAs, MSAs, DPAs, and SOWs plus page-count buckets so regressions on 60-plus page enterprise deals are never masked by high NDA scores.",
      status: TaskStatus.OPEN,
      priority: TaskPriority.MEDIUM,
      type: TaskType.FEATURE,
      points: 2,
      assignee: null,
      creator: USERS.Priya,
    },
    {
      title: "Deduplicate near-identical amendments during vault indexing",
      description:
        "Cluster redline drafts and executed versions within a Matter using MinHash fingerprints so top-k retrieval surfaces distinct clauses instead of five copies of the same paragraph.",
      status: TaskStatus.OPEN,
      priority: TaskPriority.LOW,
      type: TaskType.FEATURE,
      points: 5,
      assignee: USERS.Daniel,
      creator: USERS.MeiLing,
    },
    {
      title: "Explore synthetic hard-negative mining for legal embeddings",
      description:
        "Evaluate whether fine-tuning a domain reranker on attorney-curated hard negatives (similar indemnity wording with opposite liability allocation) improves Recall@5.",
      status: TaskStatus.OPEN,
      priority: TaskPriority.NONE,
      type: TaskType.CHORE,
      points: null,
      assignee: null,
      creator: USERS.Owen,
    },
  ],
});
