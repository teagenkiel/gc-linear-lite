import type { TaskValidationErrors } from "@/lib/schemas/task";

export class TaskMutationError extends Error {
  readonly fieldErrors?: TaskValidationErrors;

  constructor(message: string, fieldErrors?: TaskValidationErrors) {
    super(message);
    this.name = "TaskMutationError";
    this.fieldErrors = fieldErrors;
  }
}
