import { z } from "zod";

export const apiErrorResponseSchema = z.object({
  error: z.string().optional(),
});

export type ApiErrorResponse = z.infer<typeof apiErrorResponseSchema>;

export async function readApiErrorMessage(
  response: Response,
  fallbackMessage: string,
): Promise<string> {
  try {
    const parsed = apiErrorResponseSchema.safeParse(await response.json());
    if (parsed.success && parsed.data.error) {
      return parsed.data.error;
    }
  } catch {
    // Fall back to default message when response is not JSON.
  }

  return fallbackMessage;
}
