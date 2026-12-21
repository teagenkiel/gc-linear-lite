import "server-only";

import type { TaskAssignee } from "@/lib/types/task";
import { listUsers } from "@/server/repositories/users";

export async function listKnownUsers(): Promise<Array<TaskAssignee>> {
  const users = await listUsers();
  return users.map((user) => ({
    id: user.id,
    name: user.name,
  }));
}
