import "server-only";

import type { Task, TaskPriority, TaskStatus } from "@/lib/types/task";
import { TaskPoints } from "@/lib/types/task";
import { db } from "@/server/db";
import type { Prisma } from "@/server/generated/prisma/client";

const taskInclude = {
  team: {
    select: {
      key: true,
    },
  },
  assignee: {
    select: {
      id: true,
      name: true,
    },
  },
} satisfies Prisma.TaskInclude;

type TaskRecordWithRelations = Prisma.TaskGetPayload<{
  include: typeof taskInclude;
}>;

const TASK_POINT_VALUES: ReadonlyArray<TaskPoints> = Object.values(TaskPoints);

function toTaskPoints(value: number | null): TaskPoints | null {
  if (value === null) {
    return null;
  }

  return TASK_POINT_VALUES.find((points) => points === value) ?? null;
}

function toTask(record: TaskRecordWithRelations): Task {
  return {
    id: record.id,
    teamId: record.teamId,
    number: record.number,
    identifier: `${record.team.key}-${record.number}`,
    title: record.title,
    description: record.description,
    status: record.status,
    priority: record.priority,
    points: toTaskPoints(record.points),
    assignee: record.assignee
      ? {
          id: record.assignee.id,
          name: record.assignee.name,
        }
      : null,
    creatorId: record.creatorId,
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
  };
}

export async function listActiveTasksByTeamId(
  teamId: string,
): Promise<Array<Task>> {
  const records = await db.task.findMany({
    where: {
      teamId,
      archivedAt: null,
    },
    orderBy: [{ number: "desc" }],
    include: taskInclude,
  });

  return records.map(toTask);
}

export type CreateTaskRecordInput = {
  teamId: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  points: TaskPoints | null;
  assigneeId: string | null;
  creatorId: string;
};

export async function createTaskRecord(
  input: CreateTaskRecordInput,
): Promise<Task> {
  const created = await db.$transaction(async (tx) => {
    const updatedTeam = await tx.team.update({
      where: { id: input.teamId },
      data: { nextTaskNumber: { increment: 1 } },
      select: { nextTaskNumber: true },
    });

    const number = updatedTeam.nextTaskNumber - 1;

    return tx.task.create({
      data: {
        teamId: input.teamId,
        number,
        title: input.title,
        description: input.description,
        status: input.status,
        priority: input.priority,
        points: input.points,
        assigneeId: input.assigneeId,
        creatorId: input.creatorId,
      },
      include: taskInclude,
    });
  });

  return toTask(created);
}
