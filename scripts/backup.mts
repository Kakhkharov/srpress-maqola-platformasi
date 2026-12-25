/**
 * Backup: database (pg_dump custom format) + uploaded files + manifest with row counts.
 *
 *   npm run backup                 -> backups/<time>/
 *   BACKUP_DIR=E:/backups npm run backup
 *
 * Keeps the newest BACKUP_KEEP backups (default 14) and deletes older ones.
 */
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { config } from "dotenv";
import { countRows, parseUrl, runTool } from "./pg-tools.mts";

config({ path: [".env.local", ".env"], quiet: true });

const root = resolve(process.env.BACKUP_DIR || "backups");
const keep = Number(process.env.BACKUP_KEEP || 14);
const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
const target = join(root, stamp);
const connection = parseUrl(process.env.DATABASE_URL);
mkdirSync(target, { recursive: true });

runTool(
  "pg_dump",
  ["--format=custom", "--no-owner", `--file=${join(target, "database.dump")}`],
  connection,
);

const uploads = resolve(process.env.UPLOAD_DIR || ".data/uploads");
if (existsSync(uploads)) cpSync(uploads, join(target, "uploads"), { recursive: true });

let commit = "";
try {
  commit = execFileSync("git", ["rev-parse", "--short", "HEAD"], { encoding: "utf8" }).trim();
} catch {
  // Not a git checkout (for example a deployed copy).
}
const counts = await countRows(connection);
writeFileSync(
  join(target, "manifest.json"),
  JSON.stringify(
    { createdAt: new Date().toISOString(), database: connection.database, commit, counts },
    null,
    2,
  ),
);

const old = readdirSync(root, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort()
  .reverse()
  .slice(keep);
for (const name of old) rmSync(join(root, name), { recursive: true, force: true });

console.log(`Backup written to ${target}`);
console.log(
  Object.entries(counts)
    .map(([table, n]) => `${table}: ${n}`)
    .join(", "),
);
if (old.length) console.log(`Removed ${old.length} old backup(s).`);
