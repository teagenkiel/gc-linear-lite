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

### Work

**Status**:
The stage of work a **Task** is in: one of Open, In Progress, In Review, or Done. The set is fixed for every team.
_Avoid_: State, column, stage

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
