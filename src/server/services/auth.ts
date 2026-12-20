import "server-only";

import type { User } from "@/lib/types/user";
import { findFirstUser } from "@/server/repositories/users";

/**
 * Resolves the currently signed-in user.
 * Stubbed to return the seeded user until cookie-backed sign-in lands (GCAI-11).
 */
export async function getCurrentUser(): Promise<User | null> {
  return findFirstUser();
}
