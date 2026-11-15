import "server-only";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { auth, roles, type Role } from "@/lib/auth";

export { safeNext } from "@/lib/redirects";

// Data Access Layer for the signed-in user. Every read here touches request headers,
// so callers must render inside <Suspense> (Cache Components).

export type CurrentUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
  createdAt: Date;
};

/** Deduped per request. `fresh` skips the 5-minute cookie cache and reads the database. */
const readSession = cache(async (fresh: boolean) =>
  auth.api.getSession({
    headers: await headers(),
    query: fresh ? { disableCookieCache: true } : undefined,
  }),
);

function toRole(value: unknown): Role {
  return roles.includes(value as Role) ? (value as Role) : "customer";
}

export async function getCurrentUser({ fresh = false } = {}): Promise<CurrentUser | null> {
  const session = await readSession(fresh);
  if (!session) return null;
  const { id, name, email, role, createdAt } = session.user;
  return { id, name, email, role: toRole(role), createdAt };
}

export function signInPath(returnTo: string) {
  return `/sign-in?next=${encodeURIComponent(returnTo)}`;
}

export async function requireUser(returnTo: string): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect(signInPath(returnTo));
  return user;
}

/**
 * Reads the role from the database (not the cookie cache) so promotions and demotions
 * apply immediately. Non-admins get a 404 so the admin area isn't advertised.
 * Call this in every admin page, Server Action and Route Handler — not in layouts.
 */
export async function requireAdmin(returnTo = "/admin"): Promise<CurrentUser> {
  const user = await getCurrentUser({ fresh: true });
  if (!user) redirect(signInPath(returnTo));
  if (user.role !== "admin") notFound();
  return user;
}
