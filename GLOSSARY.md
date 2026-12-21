# GC Linear Lite

A lightweight project tracker where teams plan, assign, and track the tasks needed to complete their work.

## Language

### Organization

**Workspace**:
The top-level organization that contains all **Teams** and their members.
_Avoid_: Organization, company, account

**Team**:
A group of users within a **Workspace** that owns a set of **Tasks** and follows the shared **Status** workflow.
_Avoid_: Squad, group, project

**Member**:
A user who belongs to a **Team**. Only members can be made a team's **Assignees**; a task keeps its assignee if that user later leaves the team.
_Avoid_: Teammate, participant

**Team Key**:
A short, unique code for a **Team** (e.g. `ENG`) that prefixes its **Task Identifiers**.
_Avoid_: Prefix, team code, slug

### Work

**Task**:
A unit of work owned by one **Team**, tracked through the **Status** workflow.
_Avoid_: Issue, ticket, card (a card is only how a task is drawn)

**Task Identifier**:
The human-readable name of a **Task**: its team's **Team Key** plus a number counted within that team (e.g. `ENG-101`). Fixed once the task is created.
_Avoid_: Task ID, ticket number, key

**Status**:
The stage of work a **Task** is in: one of Open, In Progress, In Review, Verification, or Done, in that order. The set is fixed for every team.
_Avoid_: State, column, stage

**Assignee**:
The one user responsible for a **Task**, chosen from the **Members** of the task's **Team**. A task may be unassigned only while its **Status** is Open; once work starts it must have an assignee.
_Avoid_: Owner, responsible

**Priority**:
How urgent a **Task** is: Urgent, High, Medium, Low, or None.
_Avoid_: Severity, importance

**Points**:
The estimated size of a **Task** on a fixed Fibonacci scale (1, 2, 3, 5, 8). A task without points is **Unestimated**.
_Avoid_: Estimate, story points, size

**Task Type**:
What kind of work a **Task** is: Feature (new behaviour a user will notice), Bug (something broken that needs fixing), or Chore (work that isn't user-facing, such as maintenance or cleanup). The set is fixed for every team.
_Avoid_: Kind, category, label, issue type

**Backlog**:
A **Team**'s **Tasks** with **Status** Open, whether assigned or not.
_Avoid_: Todo, queue, icebox

**In Flight**:
A **Team**'s **Tasks** with **Status** In Progress, In Review, or Verification.
_Avoid_: In-progress (when meaning the group of active statuses), WIP, active

**Archived**:
A **Task** hidden from everyday views, regardless of its **Status**.
_Avoid_: Deleted, closed

### Insights

**Team Insights**:
The view of a team's delivery metrics, used by leadership to see progress and spot bottlenecks.
_Avoid_: Dashboard, reports, analytics page

**Velocity**:
The total points of tasks a team moved to Done in a calendar week.
_Avoid_: Throughput (when meaning points), sprint velocity

**Cycle Time**:
The elapsed time from a task first entering In Progress to reaching Done.
_Avoid_: Lead time, turnaround

**Bottleneck**:
A status or assignee where tasks accumulate or stall longer than is typical for the team.
_Avoid_: Blocker
