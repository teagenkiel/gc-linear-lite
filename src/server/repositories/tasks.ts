import "server-only";

import type { Task } from "@/lib/types/task";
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
