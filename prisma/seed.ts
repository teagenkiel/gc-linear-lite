import "dotenv/config";

import { PrismaPg } from "@prisma/adapter-pg";

import { getEnv } from "../src/server/env";
import {
  PrismaClient,
  TaskStatus,
} from "../src/server/generated/prisma/client";
import { APPLIED_AI_TEAM } from "./seed-data/applied-ai";
import { PLATFORM_TEAM } from "./seed-data/platform";
import { PRODUCT_TEAM } from "./seed-data/product";
import type {
  SeedTaskInput,
  SeedTeamInput,
  SeedUserKey,
} from "./seed-data/shared";
import { SEED_USERS } from "./seed-data/shared";
import { SPECTRAL_APP_TEAM } from "./seed-data/spectral-app";

const adapter = new PrismaPg({ connectionString: getEnv().DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const SEED_TEAMS: ReadonlyArray<SeedTeamInput> = [
  PRODUCT_TEAM,
  APPLIED_AI_TEAM,
  PLATFORM_TEAM,
  SPECTRAL_APP_TEAM,
];

type SeededUser = {
  id: string;
  name: string;
  avatarUrl: string;
};

type StatusCounts = Record<TaskStatus, number>;

function createEmptyStatusCounts(): StatusCounts {
  return {
    [TaskStatus.OPEN]: 0,
    [TaskStatus.IN_PROGRESS]: 0,
    [TaskStatus.IN_REVIEW]: 0,
    [TaskStatus.VERIFICATION]: 0,
    [TaskStatus.DONE]: 0,
  };
}

async function resetDatabase(): Promise<void> {
  console.log("Resetting database tables...");
  await prisma.savedView.deleteMany();
  await prisma.task.deleteMany();
  await prisma.teamMembership.deleteMany();
  await prisma.team.deleteMany();
  await prisma.user.deleteMany();
  await prisma.workspace.deleteMany();
}

async function seedUsers(): Promise<Map<SeedUserKey, SeededUser>> {
  const usersByKey = new Map<SeedUserKey, SeededUser>();
  console.log(`\nCreating ${SEED_USERS.length} users...`);

  for (const userInput of SEED_USERS) {
    const user = await prisma.user.create({
      data: {
        name: userInput.name,
        avatarUrl: userInput.avatarUrl,
      },
    });

    usersByKey.set(userInput.key, {
      id: user.id,
      name: user.name,
      avatarUrl: userInput.avatarUrl,
    });
  }

  return usersByKey;
}

async function createSeedTask(
  teamId: string,
  membersByKey: ReadonlyMap<SeedUserKey, SeededUser>,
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

async function seedTeam(
  workspaceId: string,
  usersByKey: ReadonlyMap<SeedUserKey, SeededUser>,
  teamInput: SeedTeamInput,
): Promise<{ taskCount: number; statusCounts: StatusCounts }> {
  const team = await prisma.team.create({
    data: {
      workspaceId,
      name: teamInput.name,
      key: teamInput.key,
      nextTaskNumber: 1,
    },
  });
  console.log(`\nCreated team "${team.name}" (key: ${team.key})`);

  const teamMembersByKey = new Map<SeedUserKey, SeededUser>();
  console.log(`  Members (${teamInput.memberKeys.length}):`);
  for (const memberKey of teamInput.memberKeys) {
    const user = usersByKey.get(memberKey);
    if (!user) {
      throw new Error(`Unknown seed user key "${memberKey}".`);
    }

    await prisma.teamMembership.create({
      data: {
        userId: user.id,
        teamId: team.id,
      },
    });

    teamMembersByKey.set(memberKey, user);
    console.log(`    - ${user.name} (${user.avatarUrl})`);
  }

  const statusCounts = createEmptyStatusCounts();
  console.log(`  Tasks (${teamInput.tasks.length}) — ${teamInput.focus}:`);
  for (const taskInput of teamInput.tasks) {
    const { number, assigneeName } = await createSeedTask(
      team.id,
      teamMembersByKey,
      taskInput,
    );
    statusCounts[taskInput.status] += 1;

    const identifier = `${team.key}-${number}`;
    const pointsLabel =
      taskInput.points === null ? "unestimated" : `${taskInput.points}pt`;
    console.log(
      `    [${identifier}] (${taskInput.status} | ${taskInput.priority} | ${taskInput.type} | ${pointsLabel} | ${assigneeName}) ${taskInput.title}`,
    );
  }

  return {
    taskCount: teamInput.tasks.length,
    statusCounts,
  };
}

async function main(): Promise<void> {
  await resetDatabase();

  const workspace = await prisma.workspace.create({
    data: {
      name: "GC AI",
      slug: "gc-ai",
    },
  });
  console.log(
    `Created workspace "${workspace.name}" (slug: ${workspace.slug})`,
  );

  const usersByKey = await seedUsers();

  let totalTasks = 0;
  const totalStatusCounts = createEmptyStatusCounts();

  for (const teamInput of SEED_TEAMS) {
    const { taskCount, statusCounts } = await seedTeam(
      workspace.id,
      usersByKey,
      teamInput,
    );
    totalTasks += taskCount;
    for (const status of Object.values(TaskStatus)) {
      totalStatusCounts[status] += statusCounts[status];
    }
  }

  const statusSummary = Object.entries(totalStatusCounts)
    .map(([status, count]) => `${status}: ${count}`)
    .join(", ");

  console.log(
    `\nSeed complete: ${SEED_TEAMS.length} teams, ${SEED_USERS.length} unique users, and ${totalTasks} tasks (${statusSummary}).`,
  );
}

try {
  await main();
} finally {
  await prisma.$disconnect();
}
