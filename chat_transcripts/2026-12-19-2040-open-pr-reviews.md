# Open PR reviews

## User · 2026-12-19 20:40:57 EST

over the current open PRs in the repository. Leave comments for any issues. DO NOT merge.

## Codex · 2026-12-19 20:43:47 EST

I reviewed the local branches linked to PRs #5–#7 and the transcript-renaming branch; the findings affect #5 and #7. GitHub was unreachable, so I could not confirm the live open-PR list or post inline comments. Nothing was merged.

Full review comments:

- [P2] Match Team Keys literally and enforce canonical uniqueness — /Users/teagenkiel/workspace/gc-linear-lite/src/server/repositories/teams.ts:56-59
  In PR #7, Prisma compiles this comparison to PostgreSQL `ILIKE`, so an unknown key containing a pattern character can match a real team and redirect instead of returning 404. The case-sensitive database constraint also permits two keys that produce the same lowercase URL, making one team unreachable. Normalize Team Keys consistently, enforce uniqueness on the normalized value, and look it up with exact equality. See [Foundation: Team Keys](docs/chunks/01-foundation.md#schema) and [team URLs](docs/chunks/01-foundation.md#urls-and-app-shell).

- [P2] Preserve keyboard focus when a joined team moves — /Users/teagenkiel/workspace/gc-linear-lite/src/components/app-sidebar.tsx:145-153
  In PR #7, activating Join from the keyboard removes the focused button when the team moves from Browse teams to Your teams. Nothing transfers focus to the new row, so the next Tab can restart navigation instead of continuing from that team. Focus the team's link in Your teams after a successful keyboard join, in keeping with the project's [keyboard-first requirement](AGENTS.md#components).

- [P3] Make concurrent Join requests idempotent — /Users/teagenkiel/workspace/gc-linear-lite/src/server/repositories/memberships.ts:27-32
  In PR #7, Prisma compiles this empty-update upsert to a read followed by an insert. If the same user joins the same team from two tabs before either insert commits, one request can hit the unique constraint and show “Could not join team” even though the user is now a member. Use an atomic insert-on-conflict or handle that specific conflict by returning the existing membership.

- [P3] Avoid a second route refresh after Join or Leave — /Users/teagenkiel/workspace/gc-linear-lite/src/components/use-membership-mutation.ts:29-31
  In PR #7, both membership actions already call `revalidatePath` and return updated route data. Calling `router.refresh()` on success sends another request that reruns the dynamic workspace and team queries without a second data change. Use the action response to update the sidebar and team header.

- [P3] Enforce the fixed Points scale in the Task migration — /Users/teagenkiel/workspace/gc-linear-lite/prisma/migrations/20261220005012_init_domain_schema/migration.sql:60-60
  In PR #5, the nullable integer accepts values such as 4, which cannot be placed in any of the defined Points columns. Add a database check that permits only `NULL`, 1, 2, 3, 5, or 8, as specified by the [Foundation Task schema](docs/chunks/01-foundation.md#schema).

- [P3] Enforce nonblank, single-line Task titles — /Users/teagenkiel/workspace/gc-linear-lite/prisma/migrations/20261220005012_init_domain_schema/migration.sql:56-56
  In PR #5, `VARCHAR(200) NOT NULL` caps the title length but still accepts empty, whitespace-only, and multiline titles. A direct insert or import can therefore create a Task with no usable display title. Add a check for the remaining title rules in the [Foundation Task schema](docs/chunks/01-foundation.md#schema).

## User · 2026-12-19 20:58:28 EST

Where are the comments on the PRs?

## Codex · 2026-12-19 20:58:37 EST

The six review comments are only in this chat. GitHub was unreachable during the review, so I didn’t post them on PRs #5 and #7. Would you like me to post them inline now?

## User · 2026-12-19 20:58:45 EST

Yes

## Codex · 2026-12-19 20:58:46 EST

I’ll use the code-review skill to check both PRs and post the six findings inline.

## Codex · 2026-12-19 20:59:52 EST

GitHub shows both PRs are open. I matched all six findings to lines in their current diffs and will submit them as inline review comments.

## Codex · 2026-12-19 21:26:57 EST

Posted and verified all six inline comments on GitHub.

- [PR #5 review](https://github.com/teagenkiel/gc-linear-lite/pull/5#pullrequestreview-6427771569) — [Points scale](https://github.com/teagenkiel/gc-linear-lite/pull/5#discussion_r4991010929) and [Task title validation](https://github.com/teagenkiel/gc-linear-lite/pull/5#discussion_r4991010937).
- [PR #7 review](https://github.com/teagenkiel/gc-linear-lite/pull/7#pullrequestreview-6427771724) — [Team Key matching](https://github.com/teagenkiel/gc-linear-lite/pull/7#discussion_r4991011058), [keyboard focus](https://github.com/teagenkiel/gc-linear-lite/pull/7#discussion_r4991011065), [concurrent Join requests](https://github.com/teagenkiel/gc-linear-lite/pull/7#discussion_r4991011076), and [duplicate route refresh](https://github.com/teagenkiel/gc-linear-lite/pull/7#discussion_r4991011081).

## User · 2026-12-20 00:22:54 EST

Do you have addyosmani/agent-skills accessible here

## Codex · 2026-12-20 00:22:58 EST

I’ll check which skills are installed here and whether they came from `addyosmani/agent-skills`.

## Codex · 2026-12-20 00:23:08 EST

Yes. This session has access to 26 installed skills from `addyosmani/agent-skills`, including `code-review-and-quality`, `spec-driven-development`, and `test-driven-development`. I verified their source in the [local skill lockfile](/Users/teagenkiel/.agents/.skill-lock.json).

For the PR comments above, I used the separate `code-review` skill.

## User · 2026-12-20 00:23:34 EST

How do I access code-review-and-quality

## Codex · 2026-12-20 00:23:38 EST

In Codex, mention `$code-review-and-quality` in your prompt. For example:

> Use $code-review-and-quality to review PR #7. Summarize the findings here.

It’s already installed. You can read its instructions in [SKILL.md](/Users/teagenkiel/.agents/skills/code-review-and-quality/SKILL.md).

## User · 2026-12-20 00:24:18 EST

$code-review-and-quality over the open PRs. leave comments on the PRs and do not make any changes.

## Codex · 2026-12-20 00:24:19 EST

I’ll use `code-review-and-quality` to review each open PR, check the existing threads, and post any new findings on GitHub. The checkout will stay untouched.

## Codex · 2026-12-20 00:25:48 EST

GitHub shows three open PRs, #10 through #12, with no existing review threads. I found a layout overflow in the Task list and am checking how the create and edit flows handle slow requests and failed saves.

## Codex · 2026-12-20 00:31:45 EST

TypeScript, Oxlint, and ESLint passed on all three PR commits. Targeted checks confirmed the cache and draft recovery failures. I’ll post the findings at the relevant lines.

## Codex · 2026-12-20 00:36:46 EST

All seven comments are live. GitHub showed new commits on all three PRs during verification, so I’ll check what changed and whether the findings still apply.

## Codex · 2026-12-20 00:37:45 EST

Posted and verified **7 inline comments** across all three open PRs. I made no code changes.

- Task list columns overflow at narrower widths, and a failed background refresh hides cached Tasks. [PR #10 review](https://github.com/teagenkiel/gc-linear-lite/pull/10#pullrequestreview-6428552338)
- Creating a Task during initial loading can hide existing Tasks, and overlapping saves can lose a draft. [PR #11 review](https://github.com/teagenkiel/gc-linear-lite/pull/11#pullrequestreview-6428552406)
- **Critical:** Retrying a failed edit can overwrite a teammate’s changes to fields the user never edited. Two other comments cover draft recovery and unnecessary server navigation. [PR #12 review](https://github.com/teagenkiel/gc-linear-lite/pull/12#pullrequestreview-6428552464)

TypeScript and lint passed on the latest commits for all three PRs. The stacked production build passed on PR #12.

## User · 2026-12-20 13:13:44 EST

Export this chat transcript to chat_transcripts

## Codex · 2026-12-20 13:13:47 EST

I’ll check how existing transcripts are exported and save this chat in `chat_transcripts`.
