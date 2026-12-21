import { z } from "zod";

import { taskFiltersSchema } from "@/lib/schemas/filter";

export const savedViewNameSchema = z
  .string()
  .trim()
  .min(1, "View name is required.")
  .max(50, "View name must be 50 characters or fewer.");

export const createSavedViewSchema = z.object({
  name: savedViewNameSchema,
  filters: taskFiltersSchema,
});

export const deleteSavedViewSchema = z.object({
  viewId: z.string().min(1, "Saved view is required."),
});

export const savedViewSchema = z.object({
  id: z.string(),
  userId: z.string(),
  teamId: z.string(),
  name: z.string(),
  filters: taskFiltersSchema,
  createdAt: z.string(),
});

export const listSavedViewsResponseSchema = z.object({
  savedViews: z.array(savedViewSchema),
});

export type CreateSavedViewInput = z.input<typeof createSavedViewSchema>;
export type DeleteSavedViewInput = z.infer<typeof deleteSavedViewSchema>;

// Client form schema & values — kept strictly for client forms.
export const saveViewFormSchema = z.object({
  name: savedViewNameSchema,
});

export type SaveViewFormValues = z.infer<typeof saveViewFormSchema>;
