/**
 * Grants or removes roles (until the admin panel arrives in Phase 14).
 *
 *   npm run user:role -- <email> ADMIN|USER
 *   npm run user:role -- <email> <journal-slug> CHIEF_EDITOR|EDITOR|REVIEWER|PRODUCTION [--remove]
 */
import { config } from "dotenv";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

config({ path: [".env.local", ".env"] });

const [email, second, third, flag] = process.argv.slice(2);
const usage =
  "Usage: npm run user:role -- <email> ADMIN|USER\n" +
  "       npm run user:role -- <email> <journal-slug> CHIEF_EDITOR|EDITOR|REVIEWER|PRODUCTION [--remove]";
if (!email || !second) {
  console.error(usage);
  process.exit(1);
}

const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

try {
  const user = await db.user.findUnique({ where: { email: email.toLowerCase() } });
  if (!user) throw new Error(`No user with email ${email}`);
  if (second === "ADMIN" || second === "USER") {
    await db.user.update({ where: { id: user.id }, data: { role: second } });
    console.log(`${user.email}: site role ${second}`);
  } else {
    const roles = ["CHIEF_EDITOR", "EDITOR", "REVIEWER", "PRODUCTION"] as const;
    const role = roles.find((value) => value === third);
    if (!role) throw new Error(usage);
    const journal = await db.journal.findUnique({ where: { slug: second } });
    if (!journal) throw new Error(`No journal with slug ${second}`);
    const key = { userId: user.id, journalId: journal.id, role };
    if (flag === "--remove") {
      await db.journalMembership.deleteMany({ where: key });
      console.log(`${user.email}: removed ${role} in ${journal.slug}`);
    } else {
      await db.journalMembership.upsert({
        where: { userId_journalId_role: key },
        create: key,
        update: {},
      });
      console.log(`${user.email}: ${role} in ${journal.slug}`);
    }
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await db.$disconnect();
}
