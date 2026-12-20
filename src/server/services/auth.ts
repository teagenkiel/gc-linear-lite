import "server-only";

import { cookies, headers } from "next/headers";

import type { User } from "@/lib/types/user";
import { findUserById, listUsers } from "@/server/repositories/users";

const USER_COOKIE_NAME = "spectral_user_id";
const USER_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 30;

/**
 * Resolves the currently signed-in user from the session cookie.
 * This is the single place that reads the cookie so SSO can replace it later.
 */
export async function getCurrentUser(): Promise<User | null> {
  const cookieStore = await cookies();
  const userId = cookieStore.get(USER_COOKIE_NAME)?.value;

  if (!userId) {
    return null;
  }

  return findUserById(userId);
}

export async function listSignInUsers(): Promise<Array<User>> {
  return listUsers();
}

export async function signInAsUser(userId: string): Promise<User | null> {
  const user = await findUserById(userId);
  if (!user) {
    return null;
  }

  const requestHeaders = await headers();
  const isHttps = requestHeaders.get("x-forwarded-proto") === "https";
  const cookieStore = await cookies();

  cookieStore.set(USER_COOKIE_NAME, user.id, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: isHttps,
    maxAge: USER_COOKIE_MAX_AGE_SECONDS,
  });

  return user;
}

export async function signOutCurrentUser(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(USER_COOKIE_NAME);
}
