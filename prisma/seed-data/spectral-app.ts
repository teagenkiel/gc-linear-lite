import {
  TaskPriority,
  TaskStatus,
  TaskType,
} from "../../src/server/generated/prisma/client";
import { defineSeedTeam, SEED_USER_KEYS } from "./shared";

const USERS = SEED_USER_KEYS;

export const SPECTRAL_APP_TEAM = defineSeedTeam({
  name: "Spectral App",
  key: "SPEC",
  focus:
    "Building Spectral (Linear issues imported by chunk plus deferred and out-of-scope roadmap items)",
  memberKeys: [USERS.Teagen],
  tasks: [
    // Done — Chunk 1: Foundation (GCAI-8 through GCAI-12)
    {
      title:
        "Foundation — Design review: adapt DESIGN.md and generate theme tokens",
      description:
        "Linear: GCAI-8 (Chunk 1: Foundation). Adapt DESIGN.md from a document-first legal workspace to a keyboard-first project tracker, define the red-to-blue priority colour spectrum and layout tokens, and generate the Tailwind theme tokens.",
      status: TaskStatus.DONE,
      priority: TaskPriority.HIGH,
      type: TaskType.CHORE,
      points: 3,
      assignee: USERS.Teagen,
      creator: USERS.Teagen,
    },
    {
      title: "Foundation — Project structure and setup",
      description:
        "Linear: GCAI-9 (Chunk 1: Foundation). Set up the Next.js, TypeScript, Tailwind, Prisma, Docker Postgres, linting, formatting, service/repository layering, and health check skeleton that every later chunk builds on.",
      status: TaskStatus.DONE,
      priority: TaskPriority.HIGH,
      type: TaskType.CHORE,
      points: 5,
      assignee: USERS.Teagen,
      creator: USERS.Teagen,
    },
    {
      title: "Foundation — Schema and minimal seed",
      description:
        "Linear: GCAI-10 (Chunk 1: Foundation). Add the initial Workspace, Team, User, TeamMembership, and Task Prisma schema along with a minimal seed script and getCurrentUser() seam so sign-in and app shell work can proceed in parallel.",
      status: TaskStatus.DONE,
      priority: TaskPriority.HIGH,
      type: TaskType.FEATURE,
      points: 3,
      assignee: USERS.Teagen,
      creator: USERS.Teagen,
    },
    {
      title: "Foundation — Sign in as",
      description:
        "Linear: GCAI-11 (Chunk 1: Foundation). Implement a minimal passwordless user picker over seeded users stored in an httpOnly cookie, resolved exclusively through getCurrentUser() so SSO can replace it later.",
      status: TaskStatus.DONE,
      priority: TaskPriority.HIGH,
      type: TaskType.FEATURE,
      points: 2,
      assignee: USERS.Teagen,
      creator: USERS.Teagen,
    },
    {
      title: "Foundation — App shell and team navigation",
      description:
        "Linear: GCAI-12 (Chunk 1: Foundation). Build the workspace-scoped URLs (/w/[workspaceSlug]/team/[teamKey]), 272px sidebar with Your teams and Browse teams, one-click Join and Leave, and sign-out footer.",
      status: TaskStatus.DONE,
      priority: TaskPriority.HIGH,
      type: TaskType.FEATURE,
      points: 3,
      assignee: USERS.Teagen,
      creator: USERS.Teagen,
    },

    // Done — Chunk 2: Task core (GCAI-14 through GCAI-16)
    {
      title: "Task core — Task list and read path",
      description:
        "Linear: GCAI-14 (Chunk 2: Task core). Expose the team tasks GET route handler into TanStack Query per ADR-0001 and render a minimal throwaway task list on the team page before Team Home grids replace it.",
      status: TaskStatus.DONE,
      priority: TaskPriority.HIGH,
      type: TaskType.FEATURE,
      points: 3,
      assignee: USERS.Teagen,
      creator: USERS.Teagen,
    },
    {
      title: "Task core — Create task",
      description:
        "Linear: GCAI-15 (Chunk 2: Task core). Build the shared modal dialog and React Hook Form + Zod form for creating Tasks with optimistic insertion, draft-discard protection, and keyboard-accessible shadcn/Radix controls.",
      status: TaskStatus.DONE,
      priority: TaskPriority.HIGH,
      type: TaskType.FEATURE,
      points: 5,
      assignee: USERS.Teagen,
      creator: USERS.Teagen,
    },
    {
      title: "Task core — Edit task",
      description:
        "Linear: GCAI-16 (Chunk 2: Task core). Reuse the create form to edit existing Tasks via addressable ?task= URLs, sending partial dirty-field updates optimistically with rollback and unsaved-draft confirmation.",
      status: TaskStatus.DONE,
      priority: TaskPriority.HIGH,
      type: TaskType.FEATURE,
      points: 5,
      assignee: USERS.Teagen,
      creator: USERS.Teagen,
    },

    // Done — Chunk 3: Team Home (GCAI-17 through GCAI-21 + Done section)
    {
      title: "Team Home — Verification Status and the Assignee rule",
      description:
        "Linear: GCAI-17 (Chunk 3: Team Home). Add Verification as the fifth fixed Status between In Review and Done with dedicated design tokens, and enforce that any Task past Open must have an Assignee.",
      status: TaskStatus.DONE,
      priority: TaskPriority.HIGH,
      type: TaskType.FEATURE,
      points: 3,
      assignee: USERS.Teagen,
      creator: USERS.Teagen,
    },
    {
      title: "Team Home — Team Home shell, Task card and Backlog grid",
      description:
        "Linear: GCAI-18 (Chunk 3: Team Home). Replace the throwaway task list with collapsible In Flight and Backlog sections, compact priority-tinted square Task cards, and the left-to-right priority-then-points Backlog queue.",
      status: TaskStatus.DONE,
      priority: TaskPriority.URGENT,
      type: TaskType.FEATURE,
      points: 5,
      assignee: USERS.Teagen,
      creator: USERS.Teagen,
    },
    {
      title: "Team Home — In-progress grid",
      description:
        "Linear: GCAI-19 (Chunk 3: Team Home). Build the top In Flight grid with one column per current Member (current user first, then alphabetical) and bottom-up rows for In Progress, In Review, and Verification.",
      status: TaskStatus.DONE,
      priority: TaskPriority.URGENT,
      type: TaskType.FEATURE,
      points: 5,
      assignee: USERS.Teagen,
      creator: USERS.Teagen,
    },
    {
      title: "Team Home — Quick-view, selection and Edit",
      description:
        "Linear: GCAI-20 (Chunk 3: Team Home). Show Task details in the sidebar quick-view on hover or focus, pin selection on click with pinned-wins-over-hover behaviour, and open the edit dialog from the quick-view.",
      status: TaskStatus.DONE,
      priority: TaskPriority.HIGH,
      type: TaskType.FEATURE,
      points: 5,
      assignee: USERS.Teagen,
      creator: USERS.Teagen,
    },
    {
      title: "Team Home — Forward Status action",
      description:
        "Linear: GCAI-21 (Chunk 3: Team Home). Add the optimistic one-step forward Status action in the quick-view (Start, Send to review, Send to verification, Complete) with auto-assign on Start and focus tracking.",
      status: TaskStatus.DONE,
      priority: TaskPriority.HIGH,
      type: TaskType.FEATURE,
      points: 3,
      assignee: USERS.Teagen,
      creator: USERS.Teagen,
    },
    {
      title: "Team Home — Collapsible read-only Done section above In Flight",
      description:
        "Add a collapsible read-only Done section above the In Flight grid on Team Home so completed work stays easy to inspect without cluttering active columns.",
      status: TaskStatus.DONE,
      priority: TaskPriority.MEDIUM,
      type: TaskType.FEATURE,
      points: 3,
      assignee: USERS.Teagen,
      creator: USERS.Teagen,
    },

    // Done — Chunk 5: Filters & saved views (GCAI-22 through GCAI-25)
    {
      title: "Filters & saved views — Task Type field",
      description:
        "Linear: GCAI-22 (Chunk 5: Filters & saved views). Add the required fixed Task Type field (Feature, Bug, Chore) across the schema, seed, form, quick-view, and muted card icon.",
      status: TaskStatus.DONE,
      priority: TaskPriority.HIGH,
      type: TaskType.FEATURE,
      points: 3,
      assignee: USERS.Teagen,
      creator: USERS.Teagen,
    },
    {
      title: "Filters & saved views — Filter model and filter bar",
      description:
        "Linear: GCAI-23 (Chunk 5: Filters & saved views). Add URL-backed multi-select filters for Assignee, Priority, and Points in the Team Home header, OR'd within fields and AND'd across fields for both grids.",
      status: TaskStatus.DONE,
      priority: TaskPriority.HIGH,
      type: TaskType.FEATURE,
      points: 5,
      assignee: USERS.Teagen,
      creator: USERS.Teagen,
    },
    {
      title: "Filters & saved views — Task Type filter",
      description:
        "Linear: GCAI-24 (Chunk 5: Filters & saved views). Add Task Type as the fourth multi-select dropdown in the Team Home filter bar with Feature, Bug, and Chore options synced to the URL.",
      status: TaskStatus.DONE,
      priority: TaskPriority.MEDIUM,
      type: TaskType.FEATURE,
      points: 2,
      assignee: USERS.Teagen,
      creator: USERS.Teagen,
    },
    {
      title: "Filters & saved views — Saved views",
      description:
        "Linear: GCAI-25 (Chunk 5: Filters & saved views). Persist named per-user, per-team filter sets in Postgres with derived active-view matching, Custom state detection, optimistic creation, and immediate delete.",
      status: TaskStatus.DONE,
      priority: TaskPriority.HIGH,
      type: TaskType.FEATURE,
      points: 5,
      assignee: USERS.Teagen,
      creator: USERS.Teagen,
    },

    // Done — Chunk 6: Keyboard-first (GCAI-26 through GCAI-29)
    {
      title: "Keyboard-first — Shortcut registry and shared picker dialog",
      description:
        "Linear: GCAI-26 (Chunk 6: Keyboard-first). Build the single-listener shortcut registry and shared picker dialog, proved with C for New task and G for Go to team.",
      status: TaskStatus.DONE,
      priority: TaskPriority.HIGH,
      type: TaskType.FEATURE,
      points: 5,
      assignee: USERS.Teagen,
      creator: USERS.Teagen,
    },
    {
      title: "Keyboard-first — Arrow-key movement and card keys",
      description:
        "Linear: GCAI-27 (Chunk 6: Keyboard-first). Add visual arrow-key navigation across both Team Home grids with roving tabindex so focus and selection travel together, plus Enter to edit and Esc to close.",
      status: TaskStatus.DONE,
      priority: TaskPriority.HIGH,
      type: TaskType.FEATURE,
      points: 5,
      assignee: USERS.Teagen,
      creator: USERS.Teagen,
    },
    {
      title: "Keyboard-first — Task field menus and assign to me",
      description:
        "Linear: GCAI-28 (Chunk 6: Keyboard-first). Wire S, P, Shift+P, A, and T to open shared picker menus for Status, Priority, Points, Assignee, and Task Type with direct number keys, plus I for Assign to me.",
      status: TaskStatus.DONE,
      priority: TaskPriority.HIGH,
      type: TaskType.FEATURE,
      points: 5,
      assignee: USERS.Teagen,
      creator: USERS.Teagen,
    },
    {
      title: "Keyboard-first — Filter launcher, shortcut help and keycap hints",
      description:
        "Linear: GCAI-29 (Chunk 6: Keyboard-first). Add the ? keyboard shortcut help dialog generated from the registry, sidebar Shortcuts button, and inline keycap hints on New task and the quick-view.",
      status: TaskStatus.DONE,
      priority: TaskPriority.MEDIUM,
      type: TaskType.FEATURE,
      points: 3,
      assignee: USERS.Teagen,
      creator: USERS.Teagen,
    },

    // In Review / In Progress — active current session work
    {
      title:
        "Keyboard-first — Add 1/2/3 shortcuts to toggle Team Home sections",
      description:
        "Add keyboard shortcuts 1, 2, and 3 on Team Home to quickly expand or collapse the Done, In Flight, and Backlog sections without leaving the keyboard.",
      status: TaskStatus.IN_REVIEW,
      priority: TaskPriority.MEDIUM,
      type: TaskType.FEATURE,
      points: 2,
      assignee: USERS.Teagen,
      creator: USERS.Teagen,
    },
    {
      title: "Foundation — Multi-team demo seed data and member avatars",
      description:
        "Expand the demo seed across Product, Applied AI, Platform, and Spectral App teams with domain-authentic tasks and matching illustrated portrait avatars for every member.",
      status: TaskStatus.IN_PROGRESS,
      priority: TaskPriority.HIGH,
      type: TaskType.CHORE,
      points: 3,
      assignee: USERS.Teagen,
      creator: USERS.Teagen,
    },

    // Open (Backlog) — Unfinished Linear chunks & deferred tickets
    {
      title: "Chunk 4: Regression test suite & CI",
      description:
        "Linear: GCAI-4. Add Vitest service-layer tests against a real test Postgres instance, Playwright end-to-end smoke tests for core Team Home flows, and a GitHub Actions CI pipeline running both on every push and PR.",
      status: TaskStatus.OPEN,
      priority: TaskPriority.URGENT,
      type: TaskType.CHORE,
      points: 8,
      assignee: USERS.Teagen,
      creator: USERS.Teagen,
    },
    {
      title: "Chunk 7: Team Insights",
      description:
        "Linear: GCAI-7. Add Status transition recording on create and status change, seeded transition history, and the Team Insights view showing weekly Velocity, Cycle Time, status distribution, and bottleneck visibility.",
      status: TaskStatus.OPEN,
      priority: TaskPriority.URGENT,
      type: TaskType.FEATURE,
      points: 8,
      assignee: USERS.Teagen,
      creator: USERS.Teagen,
    },
    {
      title: "Task core — Archive and unarchive Tasks",
      description:
        "Linear: GCAI-13 (deferred from Chunk 2: Task core). Let users archive Tasks via archivedAt so they stay hidden from everyday views while preserving their last Status for Team Insights, plus an unarchive path.",
      status: TaskStatus.OPEN,
      priority: TaskPriority.HIGH,
      type: TaskType.FEATURE,
      points: 3,
      assignee: null,
      creator: USERS.Teagen,
    },

    // Open (Backlog) — Stretch & Out-of-scope items from docs/scope.md and chunk specs
    {
      title: "Client polling for near-real-time Task updates",
      description:
        "Stretch #1 from docs/scope.md. Enable periodic background polling on the ADR-0001 team tasks GET query so teammates see each other's status and assignment changes without manual page refreshes.",
      status: TaskStatus.OPEN,
      priority: TaskPriority.HIGH,
      type: TaskType.FEATURE,
      points: 2,
      assignee: null,
      creator: USERS.Teagen,
    },
    {
      title: "Hosted deployment with Vercel and managed Postgres",
      description:
        "Stretch #6 from docs/scope.md. Configure production environment variables, Prisma deploy migrations, and managed Postgres so Spectral can be demoed at a hosted URL.",
      status: TaskStatus.OPEN,
      priority: TaskPriority.HIGH,
      type: TaskType.CHORE,
      points: 3,
      assignee: null,
      creator: USERS.Teagen,
    },
    {
      title: "Google SSO-only authentication",
      description:
        "Stretch #4 from docs/scope.md. Replace the temporary 'sign in as' cookie picker inside getCurrentUser() with Google Workspace OAuth/SSO while keeping downstream services untouched.",
      status: TaskStatus.OPEN,
      priority: TaskPriority.HIGH,
      type: TaskType.FEATURE,
      points: 5,
      assignee: null,
      creator: USERS.Teagen,
    },
    {
      title: "Drag and drop on Team Home grids",
      description:
        "Stretch #9 from docs/scope.md and Chunk 3 out-of-scope. Allow dragging Task cards across Status rows and Member columns on Team Home while preserving keyboard accessibility and the Assignee rule.",
      status: TaskStatus.OPEN,
      priority: TaskPriority.HIGH,
      type: TaskType.FEATURE,
      points: 5,
      assignee: null,
      creator: USERS.Teagen,
    },
    {
      title: "Role-based authorization for Workspace and Teams",
      description:
        "Out of scope in docs/scope.md. Introduce Admin, Member, and Viewer roles to gate destructive actions, team settings, and workspace management instead of ungated access.",
      status: TaskStatus.OPEN,
      priority: TaskPriority.HIGH,
      type: TaskType.FEATURE,
      points: 8,
      assignee: null,
      creator: USERS.Teagen,
    },
    {
      title: "Clickable quick-view fields to open field menus",
      description:
        "Deferred from Chunk 6: Keyboard-first. Let mouse users click Status, Priority, Points, Assignee, or Task Type directly inside the sidebar quick-view to open the same picker menus triggered by keyboard shortcuts.",
      status: TaskStatus.OPEN,
      priority: TaskPriority.MEDIUM,
      type: TaskType.FEATURE,
      points: 2,
      assignee: null,
      creator: USERS.Teagen,
    },
    {
      title: "Due dates on Tasks",
      description:
        "Out of scope in docs/scope.md. Add optional target due dates to Tasks with overdue indicators in the quick-view and filtering support on Team Home.",
      status: TaskStatus.OPEN,
      priority: TaskPriority.MEDIUM,
      type: TaskType.FEATURE,
      points: 2,
      assignee: null,
      creator: USERS.Teagen,
    },
    {
      title: "Command palette (Cmd+K)",
      description:
        "Stretch #8 from docs/scope.md and Chunk 6 out-of-scope. Add a searchable Cmd+K command palette to jump to teams, switch saved views, and trigger Task actions from anywhere in the app.",
      status: TaskStatus.OPEN,
      priority: TaskPriority.MEDIUM,
      type: TaskType.FEATURE,
      points: 3,
      assignee: null,
      creator: USERS.Teagen,
    },
    {
      title: "Markdown descriptions on Tasks",
      description:
        "Out of scope in docs/scope.md. Upgrade plain-text Task descriptions to support safe Markdown formatting with checklists, code blocks, and links in the quick-view and edit dialog.",
      status: TaskStatus.OPEN,
      priority: TaskPriority.MEDIUM,
      type: TaskType.FEATURE,
      points: 3,
      assignee: null,
      creator: USERS.Teagen,
    },
    {
      title: "Moving a Task between Teams",
      description:
        "Out of scope in docs/scope.md. Support transferring a Task to another Team within the Workspace, issuing a new Task Identifier under the target Team Key and handling Assignee membership changes.",
      status: TaskStatus.OPEN,
      priority: TaskPriority.MEDIUM,
      type: TaskType.FEATURE,
      points: 3,
      assignee: null,
      creator: USERS.Teagen,
    },
    {
      title: "Epics for grouping Tasks with completion progress",
      description:
        "Stretch #2 from docs/scope.md. Add lightweight optional Epics that group related Tasks and display percent of Points Done to provide a project-level rollup.",
      status: TaskStatus.OPEN,
      priority: TaskPriority.MEDIUM,
      type: TaskType.FEATURE,
      points: 5,
      assignee: null,
      creator: USERS.Teagen,
    },
    {
      title: "Comments on Tasks",
      description:
        "Stretch #3 from docs/scope.md. Add threaded Task comments in the edit dialog and quick-view so team members can record decisions, links, and review notes alongside a Task.",
      status: TaskStatus.OPEN,
      priority: TaskPriority.MEDIUM,
      type: TaskType.FEATURE,
      points: 5,
      assignee: null,
      creator: USERS.Teagen,
    },
    {
      title: "MCP server for agent integration",
      description:
        "Stretch #5 from docs/scope.md. Expose Spectral's service layer over an MCP server so coding agents can list tasks, update statuses, and file follow-up tickets directly.",
      status: TaskStatus.OPEN,
      priority: TaskPriority.MEDIUM,
      type: TaskType.FEATURE,
      points: 5,
      assignee: null,
      creator: USERS.Teagen,
    },
    {
      title: "Notifications for Task assignments and status changes",
      description:
        "Out of scope in docs/scope.md. Notify Members in-app and via email/Slack when they are assigned a Task or when a Task they created enters Review, Verification, or Done.",
      status: TaskStatus.OPEN,
      priority: TaskPriority.MEDIUM,
      type: TaskType.FEATURE,
      points: 5,
      assignee: null,
      creator: USERS.Teagen,
    },
    {
      title: "Join, leave, and invite Workspace members",
      description:
        "Out of scope in docs/scope.md. Add Workspace-level onboarding flows to invite new users by email, revoke membership, and manage which Workspaces a user belongs to.",
      status: TaskStatus.OPEN,
      priority: TaskPriority.MEDIUM,
      type: TaskType.FEATURE,
      points: 5,
      assignee: null,
      creator: USERS.Teagen,
    },
    {
      title: "Persist unsaved Task drafts across page refresh",
      description:
        "Deferred from Chunk 2: Task core. Store in-progress create and edit form drafts in localStorage keyed by team or Task Identifier so accidental refreshes never lose long descriptions.",
      status: TaskStatus.OPEN,
      priority: TaskPriority.LOW,
      type: TaskType.FEATURE,
      points: 1,
      assignee: null,
      creator: USERS.Teagen,
    },
    {
      title: "List view toggle on Team Home",
      description:
        "Stretch #10 from docs/scope.md and Chunk 3 out-of-scope. Add a Grid/List toggle in the Team Home header reusing the existing TaskList component alongside the shared filter model.",
      status: TaskStatus.OPEN,
      priority: TaskPriority.LOW,
      type: TaskType.FEATURE,
      points: 2,
      assignee: null,
      creator: USERS.Teagen,
    },
    {
      title: "Narrow-viewport responsive sidebar drawer",
      description:
        "Deferred from Chunk 1: Foundation. Collapse the 272px left sidebar into an accessible slide-over drawer on narrow viewports so Team Home grids remain usable on smaller screens.",
      status: TaskStatus.OPEN,
      priority: TaskPriority.LOW,
      type: TaskType.FEATURE,
      points: 2,
      assignee: null,
      creator: USERS.Teagen,
    },
    {
      title: "Undo toast for optimistic Task changes",
      description:
        "Deferred from Chunk 6: Keyboard-first. Show a brief non-blocking undo action after rapid keyboard status, priority, or assignee updates so mis-keyed shortcuts can be reversed in one step.",
      status: TaskStatus.OPEN,
      priority: TaskPriority.LOW,
      type: TaskType.FEATURE,
      points: 3,
      assignee: null,
      creator: USERS.Teagen,
    },
    {
      title: "Workspace selection screen and multi-workspace UI",
      description:
        "Stretch #7 from docs/scope.md. Add a Workspace switcher in the sidebar header and a root Workspace directory for users who belong to more than one Workspace.",
      status: TaskStatus.OPEN,
      priority: TaskPriority.LOW,
      type: TaskType.FEATURE,
      points: 3,
      assignee: null,
      creator: USERS.Teagen,
    },
    {
      title: "Custom labels on Tasks",
      description:
        "Out of scope in docs/scope.md. Support optional multi-value Workspace or Team labels alongside the fixed Task Type field for finer-grained categorization and filtering.",
      status: TaskStatus.OPEN,
      priority: TaskPriority.LOW,
      type: TaskType.FEATURE,
      points: 3,
      assignee: null,
      creator: USERS.Teagen,
    },
    {
      title: "Multi-select Tasks and bulk actions on Team Home",
      description:
        "Deferred from Chunk 6: Keyboard-first. Allow selecting multiple Task cards across the Backlog or In Flight grids to batch-update Priority, Assignee, Status, or Task Type.",
      status: TaskStatus.OPEN,
      priority: TaskPriority.LOW,
      type: TaskType.FEATURE,
      points: 5,
      assignee: null,
      creator: USERS.Teagen,
    },
    {
      title: "Sub-tasks on Tasks",
      description:
        "Out of scope in docs/scope.md. Allow breaking larger Tasks into lightweight child sub-tasks with parent progress indicators in the quick-view and edit dialog.",
      status: TaskStatus.OPEN,
      priority: TaskPriority.LOW,
      type: TaskType.FEATURE,
      points: 5,
      assignee: null,
      creator: USERS.Teagen,
    },
    {
      title: "Server-sent events or WebSockets for live updates",
      description:
        "Out of scope in docs/scope.md. Push real-time Task mutations from the server to connected clients over SSE or WebSockets to supersede interval polling.",
      status: TaskStatus.OPEN,
      priority: TaskPriority.LOW,
      type: TaskType.FEATURE,
      points: 8,
      assignee: null,
      creator: USERS.Teagen,
    },
    {
      title: "Configurable per-team Status workflows",
      description:
        "Out of scope in docs/scope.md (roadmap item). Allow Teams to customize their Status columns and transitions instead of sharing the fixed five-step app-wide workflow.",
      status: TaskStatus.OPEN,
      priority: TaskPriority.LOW,
      type: TaskType.FEATURE,
      points: 8,
      assignee: null,
      creator: USERS.Teagen,
    },
    {
      title: "Sprints and cycle planning",
      description:
        "Out of scope in docs/scope.md. Add optional time-boxed Sprints with scope commitment and rollover tracking in addition to calendar-week Velocity.",
      status: TaskStatus.OPEN,
      priority: TaskPriority.LOW,
      type: TaskType.FEATURE,
      points: 8,
      assignee: null,
      creator: USERS.Teagen,
    },
    {
      title: "Configurable per-team Point scales",
      description:
        "Out of scope in docs/scope.md. Allow Teams to choose alternative estimation scales (such as T-shirt sizes or linear scales) instead of the fixed Fibonacci 1-8 Points scale.",
      status: TaskStatus.OPEN,
      priority: TaskPriority.NONE,
      type: TaskType.FEATURE,
      points: null,
      assignee: null,
      creator: USERS.Teagen,
    },
  ],
});
