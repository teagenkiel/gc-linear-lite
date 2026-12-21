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

type SeedTaskInput = {
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  type: TaskType;
  points: 1 | 2 | 3 | 5 | 8 | null;
  assignedToSeedUser: boolean;
};

const SEED_TASKS: ReadonlyArray<SeedTaskInput> = [
  {
    title: "Audit keyboard focus states across navigation",
    description:
      "Verify visible 2px focus outlines and tab order on all interactive controls.",
    status: TaskStatus.OPEN,
    priority: TaskPriority.URGENT,
    type: TaskType.CHORE,
    points: 3,
    assignedToSeedUser: false,
  },
  {
    title: "Build Team Home backlog grid layout",
    description:
      "Render priority rows by Fibonacci points columns with thermal priority styling.",
    status: TaskStatus.IN_PROGRESS,
    priority: TaskPriority.HIGH,
    type: TaskType.FEATURE,
    points: 5,
    assignedToSeedUser: true,
  },
  {
    title: "Persist active filter selections in the URL",
    description:
      "Keep grid and list filters synced with query parameters so views can be shared.",
    status: TaskStatus.IN_REVIEW,
    priority: TaskPriority.MEDIUM,
    type: TaskType.FEATURE,
    points: 2,
    assignedToSeedUser: true,
  },
  {
    title: "Verify task edit rollback preserves draft input",
    description:
      "Confirm failed saves restore the edited draft and surface an inline error.",
    status: TaskStatus.VERIFICATION,
    priority: TaskPriority.LOW,
    type: TaskType.BUG,
    points: 1,
    assignedToSeedUser: true,
  },
];

async function createSeedTask(
  teamId: string,
  creatorId: string,
  input: SeedTaskInput,
): Promise<{ number: number }> {
  if (input.status !== TaskStatus.OPEN && !input.assignedToSeedUser) {
    throw new Error(
      `Seed task "${input.title}" with status ${input.status} must have an assignee.`,
    );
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
        assigneeId: input.assignedToSeedUser ? creatorId : null,
        creatorId,
      },
    });

    return { number };
  });
}

async function main(): Promise<void> {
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

  const team = await prisma.team.create({
    data: {
      workspaceId: workspace.id,
      name: "Engineering",
      key: "ENG",
      nextTaskNumber: 1,
    },
  });

  const user = await prisma.user.create({
    data: {
      name: "Teagen Kiel",
    },
  });

  await prisma.teamMembership.create({
    data: {
      userId: user.id,
      teamId: team.id,
    },
  });

  const createdNumbers: Array<number> = [];
  for (const taskInput of SEED_TASKS) {
    const { number } = await createSeedTask(team.id, user.id, taskInput);
    createdNumbers.push(number);
  }

  const identifiers = createdNumbers
    .map((number) => `${team.key}-${number}`)
    .join(", ");

  console.log(
    `Seeded workspace "${workspace.name}" (${workspace.slug}), team "${team.name}" (${team.key}), user "${user.name}", and ${createdNumbers.length} tasks (${identifiers}).`,
  );
}

try {
  await main();
} finally {
  await prisma.$disconnect();
}
