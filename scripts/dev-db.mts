/**
 * Local development database without installing PostgreSQL: PGlite (PostgreSQL compiled to
 * WebAssembly) stored in .data/pglite and served on 127.0.0.1:5433 over the normal protocol.
 * Applies new migrations and seeds an empty database. Keep it running while `npm run dev` runs.
 *
 * Run: npm run db:dev        (DATABASE_URL in .env.local must point to port 5433)
 * A real PostgreSQL replaces this before deployment (Phase 16); the app code does not change.
 */
import { mkdirSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { seedDatabase } from "../prisma/seed-data";

const port = Number(process.env.DEV_DB_PORT ?? 5433);
const dataDir = join(process.cwd(), ".data", "pglite");
mkdirSync(dataDir, { recursive: true });

const pglite = await PGlite.create(dataDir);
await pglite.exec(
  `CREATE TABLE IF NOT EXISTS "_dev_migrations" (name text PRIMARY KEY, applied_at timestamptz DEFAULT now())`,
);
const applied = new Set(
  (await pglite.query<{ name: string }>(`SELECT name FROM "_dev_migrations"`)).rows.map(
    (row) => row.name,
  ),
);
const migrations = join(process.cwd(), "prisma", "migrations");
for (const name of readdirSync(migrations, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort()) {
  if (applied.has(name)) continue;
  await pglite.transaction(async (tx) => {
    await tx.exec(readFileSync(join(migrations, name, "migration.sql"), "utf8"));
    await tx.query(`INSERT INTO "_dev_migrations" (name) VALUES ($1)`, [name]);
  });
  console.log(`Applied migration ${name}`);
}

const server = new PGLiteSocketServer({ db: pglite, port, host: "127.0.0.1", maxConnections: 100 });
await server.start();
const url = `postgresql://postgres:postgres@127.0.0.1:${port}/postgres?sslmode=disable`;

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: url, max: 2 }) });
if ((await db.journal.count()) === 0) console.log(await seedDatabase(db));
await db.$disconnect();
console.log(`Development database ready: ${url}`);

const stop = () =>
  void server
    .stop()
    .then(() => pglite.close())
    .finally(() => process.exit(0));
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
