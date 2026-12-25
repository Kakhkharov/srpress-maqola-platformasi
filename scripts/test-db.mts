/**
 * Throw-away PostgreSQL for tests: PGlite (PostgreSQL compiled to WebAssembly) in memory,
 * served over the normal PostgreSQL protocol so the app's `pg` driver connects unchanged.
 * Applies prisma/migrations and the sample seed.
 *
 * CLI (Playwright webServer): tsx scripts/test-db.ts [port]   — runs until killed.
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { seedDatabase } from "../prisma/seed-data";

export const TEST_DB_PORT = 5544;

export async function startTestDb(port = TEST_DB_PORT) {
  const pglite = await PGlite.create();
  const migrations = join(process.cwd(), "prisma", "migrations");
  for (const dir of readdirSync(migrations, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort()) {
    await pglite.exec(readFileSync(join(migrations, dir, "migration.sql"), "utf8"));
  }
  const server = new PGLiteSocketServer({
    db: pglite,
    port,
    host: "127.0.0.1",
    maxConnections: 200,
  });
  await server.start();
  const url = `postgresql://postgres:postgres@127.0.0.1:${port}/postgres?sslmode=disable`;

  const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });
  const summary = await seedDatabase(db);
  await db.$disconnect();

  return {
    url,
    summary,
    async stop() {
      await server.stop();
      await pglite.close();
    },
  };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const port = Number(process.argv[2] ?? TEST_DB_PORT);
  const testDb = await startTestDb(port);
  console.log(`Test database ready on ${testDb.url} (${testDb.summary})`);
  const stop = () => void testDb.stop().finally(() => process.exit(0));
  process.on("SIGINT", stop);
  process.on("SIGTERM", stop);
}
