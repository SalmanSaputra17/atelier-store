// Sets a user's role: `npm run auth:set-role -- someone@example.com admin`.
// The only way to grant admin; the role field is not writable through the auth API.
import { config } from "dotenv";
import { eq } from "drizzle-orm";

config({ path: [".env.local", ".env"], quiet: true });

const roles = ["customer", "admin"] as const;

async function main() {
  const [email, role] = process.argv.slice(2);
  if (!email || !roles.includes(role as (typeof roles)[number])) {
    console.error(`Usage: npm run auth:set-role -- <email> <${roles.join("|")}>`);
    process.exit(1);
  }

  // Imported after dotenv so DATABASE_URL is set when the client is created.
  const { db } = await import("./index");
  const { user } = await import("./schema");

  const updated = await db
    .update(user)
    .set({ role })
    .where(eq(user.email, email.toLowerCase()))
    .returning({ email: user.email, role: user.role });

  if (updated.length === 0) {
    console.error(`No user with email ${email}`);
    process.exit(1);
  }
  console.log(`${updated[0].email} is now ${updated[0].role}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
