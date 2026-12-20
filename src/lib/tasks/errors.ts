import type { TaskFieldErrors } from "@/lib/schemas/task";

export class TaskMutationError extends Error {
  readonly fieldErrors?: TaskFieldErrors;

  constructor(message: string, fieldErrors?: TaskFieldErrors) {
    super(message);
    this.name = "TaskMutationError";
    this.fieldErrors = fieldErrors;
  }
}
