import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { db } from "@/db";
import * as schema from "@/db/schema";

export const roles = ["customer", "admin"] as const;
export type Role = (typeof roles)[number];

export const auth = betterAuth({
  appName: "Aterlier",
  // BETTER_AUTH_SECRET and BETTER_AUTH_URL are read from the environment.
  database: drizzleAdapter(db, { provider: "pg", schema }),
  emailAndPassword: {
    enabled: true,
    autoSignIn: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
  },
  session: {
    expiresIn: 60 * 60 * 24 * 30, // 30 days
    updateAge: 60 * 60 * 24, // extend the expiry at most once a day
    // Signed cookie copy of the session so most reads skip the database.
    // Role checks bypass it (see requireAdmin in src/lib/session.ts).
    cookieCache: { enabled: true, maxAge: 60 * 5 },
  },
  user: {
    additionalFields: {
      // input: false — clients can never set this; change it with `npm run auth:set-role`.
      role: { type: "string", required: false, defaultValue: "customer", input: false },
    },
  },
  // nextCookies must stay last so server actions can set auth cookies.
  plugins: [nextCookies()],
});

export type Session = typeof auth.$Infer.Session;
