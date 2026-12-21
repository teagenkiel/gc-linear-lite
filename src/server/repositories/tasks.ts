import "server-only";

import type {
  Task,
  TaskPriority,
  TaskStatus,
  TaskType,
} from "@/lib/types/task";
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
      avatarUrl: true,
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
    type: record.type,
    points: toTaskPoints(record.points),
    assignee: record.assignee
      ? {
          id: record.assignee.id,
          name: record.assignee.name,
          avatarUrl: record.assignee.avatarUrl,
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
  type: TaskType;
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
        type: input.type,
        points: input.points,
        assigneeId: input.assigneeId,
        creatorId: input.creatorId,
      },
      include: taskInclude,
    });
  });

  return toTask(created);
}

export async function findActiveTaskById(taskId: string): Promise<Task | null> {
  const record = await db.task.findFirst({
    where: {
      id: taskId,
      archivedAt: null,
    },
    include: taskInclude,
  });

  return record ? toTask(record) : null;
}

export type UpdateTaskRecordInput = {
  title?: string;
  description?: string | null;
  status?: TaskStatus;
  priority?: TaskPriority;
  type?: TaskType;
  points?: TaskPoints | null;
  assigneeId?: string | null;
};

export async function updateTaskRecord(
  taskId: string,
  patch: UpdateTaskRecordInput,
): Promise<Task> {
  const data: Prisma.TaskUncheckedUpdateInput = {};

  if (patch.title !== undefined) {
    data.title = patch.title;
  }

  if (patch.description !== undefined) {
    data.description = patch.description;
  }

  if (patch.status !== undefined) {
    data.status = patch.status;
  }

  if (patch.priority !== undefined) {
    data.priority = patch.priority;
  }

  if (patch.type !== undefined) {
    data.type = patch.type;
  }

  if (patch.points !== undefined) {
    data.points = patch.points;
  }

  if (patch.assigneeId !== undefined) {
    data.assigneeId = patch.assigneeId;
  }

  const updated = await db.task.update({
    where: { id: taskId },
    data,
    include: taskInclude,
  });

  return toTask(updated);
}

export type AdvanceTaskStatusRecordPatch = {
  status: TaskStatus;
  assigneeId?: string | null;
};

export async function advanceTaskStatusRecord(
  taskId: string,
  fromStatus: TaskStatus,
  patch: AdvanceTaskStatusRecordPatch,
): Promise<Task | null> {
  return db.$transaction(async (tx) => {
    const data: Prisma.TaskUncheckedUpdateManyInput = {
      status: patch.status,
    };

    if (patch.assigneeId !== undefined) {
      data.assigneeId = patch.assigneeId;
    }

    const updated = await tx.task.updateMany({
      where: {
        id: taskId,
        archivedAt: null,
        status: fromStatus,
      },
      data,
    });

    if (updated.count === 0) {
      return null;
    }

    const record = await tx.task.findFirst({
      where: {
        id: taskId,
        archivedAt: null,
      },
      include: taskInclude,
    });

    return record ? toTask(record) : null;
  });
}
