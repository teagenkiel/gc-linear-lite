import {
  TaskPriority,
  TaskStatus,
  TaskType,
} from "../../src/server/generated/prisma/client";
import { defineSeedTeam, SEED_USER_KEYS } from "./shared";

const USERS = SEED_USER_KEYS;

export const PLATFORM_TEAM = defineSeedTeam({
  name: "Platform",
  key: "PLAT",
  focus: "DevOps, CI/CD, cloud infrastructure, security, and observability",
  memberKeys: [USERS.Marcus, USERS.Elena],
  tasks: [
    // Done
    {
      title: "Enforce zero-data-retention headers on all LLM gateway routes",
      description:
        "Attach tenant-level ZDR headers at the outbound AI gateway and fail startup readiness probes if any OpenAI, Anthropic, or Google provider profile allows training retention.",
      status: TaskStatus.DONE,
      priority: TaskPriority.HIGH,
      type: TaskType.CHORE,
      points: 3,
      assignee: USERS.Marcus,
      creator: USERS.Marcus,
    },
    {
      title: "Migrate production Terraform state to locked remote backend",
      description:
        "Enable S3 state versioning, DynamoDB state locking, and OIDC-federated GitHub Actions apply roles so no engineer holds standing static AWS credentials.",
      status: TaskStatus.DONE,
      priority: TaskPriority.HIGH,
      type: TaskType.CHORE,
      points: 5,
      assignee: USERS.Elena,
      creator: USERS.Marcus,
    },

    // Verification
    {
      title:
        "Verify tenant namespace isolation on vector index network policies",
      description:
        "Run automated cross-tenant penetration checks against Kubernetes NetworkPolicies and pgvector row-level security to confirm workspace credentials cannot read foreign namespaces.",
      status: TaskStatus.VERIFICATION,
      priority: TaskPriority.URGENT,
      type: TaskType.CHORE,
      points: 3,
      assignee: USERS.Marcus,
      creator: USERS.Elena,
    },
    {
      title: "Validate automated Postgres point-in-time recovery restore drill",
      description:
        "Restore the encrypted nightly WAL archive into an isolated staging cluster, verify schema integrity and row counts, and record total RTO/RPO metrics for SOC 2 evidence.",
      status: TaskStatus.VERIFICATION,
      priority: TaskPriority.HIGH,
      type: TaskType.CHORE,
      points: 2,
      assignee: USERS.Elena,
      creator: USERS.Marcus,
    },

    // In Review
    {
      title: "Implement zero-downtime blue-green rollouts for API services",
      description:
        "Configure Argo Rollouts with automated canary analysis against 5xx rate and p95 latency SLOs so unhealthy deploys abort and shift traffic back within sixty seconds.",
      status: TaskStatus.IN_REVIEW,
      priority: TaskPriority.HIGH,
      type: TaskType.FEATURE,
      points: 5,
      assignee: USERS.Marcus,
      creator: USERS.Marcus,
    },
    {
      title: "Fix intermittent OOMKills on PDF OCR worker pods during bursts",
      description:
        "Large 200-page scanned exhibits spike memory during rasterization. Bound worker concurrency per pod, tune Kubernetes memory limits, and move burst queues to dedicated spot node pools.",
      status: TaskStatus.IN_REVIEW,
      priority: TaskPriority.URGENT,
      type: TaskType.BUG,
      points: 3,
      assignee: USERS.Elena,
      creator: USERS.Elena,
    },

    // In Progress
    {
      title: "Instrument OpenTelemetry traces across RAG and LLM gateway hops",
      description:
        "Propagate W3C traceparent headers from Next.js API routes through retrieval workers and provider proxies so engineers can pinpoint tail-latency bottlenecks in a single flamegraph.",
      status: TaskStatus.IN_PROGRESS,
      priority: TaskPriority.HIGH,
      type: TaskType.FEATURE,
      points: 5,
      assignee: USERS.Marcus,
      creator: USERS.Elena,
    },
    {
      title: "Automate ephemeral PR preview environments with seeded DBs",
      description:
        "Spin up isolated per-PR namespaces with Neon/Postgres database branches and auto-teardown on merge so Product and Applied AI can test changes against realistic data.",
      status: TaskStatus.IN_PROGRESS,
      priority: TaskPriority.MEDIUM,
      type: TaskType.FEATURE,
      points: 8,
      assignee: USERS.Elena,
      creator: USERS.Marcus,
    },
    {
      title: "Add multi-burn-rate PagerDuty alerts for API availability SLOs",
      description:
        "Replace noisy static CPU alarms with fast-burn (5m/1h) and slow-burn (30m/6h) error-budget alerts covering Word add-in endpoints and vault ingestion queues.",
      status: TaskStatus.IN_PROGRESS,
      priority: TaskPriority.MEDIUM,
      type: TaskType.CHORE,
      points: 2,
      assignee: USERS.Marcus,
      creator: USERS.Marcus,
    },

    // Open (Backlog)
    {
      title: "Patch connection pool exhaustion during Prisma deploy migrations",
      description:
        "PgBouncer transaction pooling drops prepared statements when migration pods overlap with rolling deploys. Isolate migration jobs onto a direct admin connection with bounded lock timeouts.",
      status: TaskStatus.OPEN,
      priority: TaskPriority.URGENT,
      type: TaskType.BUG,
      points: 3,
      assignee: USERS.Elena,
      creator: USERS.Marcus,
    },
    {
      title: "Enforce Cosign container signing and SBOM checks in CI",
      description:
        "Generate CycloneDX SBOMs, scan images for critical CVEs with Trivy, sign releases via Cosign keyless OIDC, and block unsigned images at cluster admission.",
      status: TaskStatus.OPEN,
      priority: TaskPriority.HIGH,
      type: TaskType.FEATURE,
      points: 5,
      assignee: null,
      creator: USERS.Marcus,
    },
    {
      title: "Automate 90-day KMS key and database credential rotation",
      description:
        "Wire AWS Secrets Manager rotation lambdas and External Secrets Operator reloads so database and third-party API secrets rotate without pod restarts or downtime.",
      status: TaskStatus.OPEN,
      priority: TaskPriority.HIGH,
      type: TaskType.CHORE,
      points: 3,
      assignee: USERS.Marcus,
      creator: USERS.Elena,
    },
    {
      title:
        "Cut GitHub Actions CI runtime with remote Turborepo and Docker cache",
      description:
        "Enable BuildKit registry caching and shared pnpm store artifacts so lint, typecheck, and container builds complete in under four minutes on every pull request.",
      status: TaskStatus.OPEN,
      priority: TaskPriority.MEDIUM,
      type: TaskType.CHORE,
      points: 2,
      assignee: null,
      creator: USERS.Elena,
    },
    {
      title: "Build per-tenant LLM token and infrastructure cost telemetry",
      description:
        "Emit structured FinOps metrics tagged by workspace, model provider, and workflow stage so leadership can track unit economics and detect runaway retry loops early.",
      status: TaskStatus.OPEN,
      priority: TaskPriority.MEDIUM,
      type: TaskType.FEATURE,
      points: 5,
      assignee: null,
      creator: USERS.Marcus,
    },
    {
      title: "Configure automated dependency update PRs with grouped schedules",
      description:
        "Set up Renovate rules that batch minor/patch TypeScript and Terraform updates weekly while immediately surfacing security advisories for Platform review.",
      status: TaskStatus.OPEN,
      priority: TaskPriority.LOW,
      type: TaskType.CHORE,
      points: 1,
      assignee: USERS.Elena,
      creator: USERS.Elena,
    },
    {
      title: "Evaluate multi-region EU data residency deployment topology",
      description:
        "Document Terraform module boundaries, regional KMS keys, and EU-only LLM inference endpoints required to support European enterprise customers with strict residency clauses.",
      status: TaskStatus.OPEN,
      priority: TaskPriority.NONE,
      type: TaskType.CHORE,
      points: null,
      assignee: null,
      creator: USERS.Marcus,
    },
  ],
});
