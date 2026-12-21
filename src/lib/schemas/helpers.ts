import type { z } from "zod";

export function filterValidItems<T>(
  raw: unknown,
  itemSchema: z.ZodType<T>,
): Array<T> {
  if (!Array.isArray(raw)) {
    return [];
  }

  const valid: Array<T> = [];
  for (const item of raw) {
    const parsed = itemSchema.safeParse(item);
    if (parsed.success) {
      valid.push(parsed.data);
    }
  }

  return valid;
}
