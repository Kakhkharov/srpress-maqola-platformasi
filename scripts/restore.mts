/**
 * Restore a backup made by scripts/backup.mts.
 *
 *   npm run restore -- <backup-dir> --check
 *       Restore drill: restores into a temporary database, compares row counts with the
 *       manifest, then drops the temporary database. The live database is not touched.
 *
 *   npm run restore -- <backup-dir> --into <database-name>
 *       Restores into a NEW database with that name (it must not exist yet). Point
 *       DATABASE_URL at it afterwards. Uploaded files are copied to <UPLOAD_DIR>-restored.
 */
import { cpSync, existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { config } from "dotenv";
import { adminQuery, countRows, parseUrl, runTool } from "./pg-tools.mts";

config({ path: [".env.local", ".env"], quiet: true });

const [dir, mode, name] = process.argv.slice(2);
const usage = "Usage: npm run restore -- <backup-dir> --check | --into <new-database-name>";
if (!dir || (mode !== "--check" && mode !== "--into") || (mode === "--into" && !name)) {
  console.error(usage);
  process.exit(1);
}
const backup = resolve(dir);
const dump = join(backup, "database.dump");
if (!existsSync(dump)) throw new Error(`No database.dump in ${backup}`);
const manifest = JSON.parse(readFileSync(join(backup, "manifest.json"), "utf8")) as {
  counts: Record<string, number>;
};

const connection = parseUrl(process.env.DATABASE_URL);
const database = mode === "--check" ? `maqola_restore_check_${Date.now()}` : name!;
if (!/^[a-z_][a-z0-9_]*$/.test(database)) throw new Error("Use a lower-case database name.");
if (database === connection.database)
  throw new Error("Refusing to restore over the live database.");

await adminQuery(connection, `create database "${database}"`);
let ok = false;
try {
  runTool(
    "pg_restore",
    ["--no-owner", "--exit-on-error", `--dbname=${database}`, dump],
    connection,
    database,
  );
  const counts = await countRows(connection, database);
  const differences = Object.entries(manifest.counts).filter(([table, n]) => counts[table] !== n);
  for (const [table, n] of Object.entries(manifest.counts)) {
    console.log(`${table}: backup ${n}, restored ${counts[table]}`);
  }
  if (differences.length)
    throw new Error(`Row counts differ: ${differences.map(([t]) => t).join(", ")}`);
  ok = true;
  if (mode === "--into") {
    const uploads = join(backup, "uploads");
    const destination = resolve(`${process.env.UPLOAD_DIR || ".data/uploads"}-restored`);
    if (existsSync(uploads)) cpSync(uploads, destination, { recursive: true });
    console.log(`Restored into database "${database}"; files in ${destination}.`);
  } else {
    console.log("Restore check passed: every counted table matches the backup.");
  }
} finally {
  if (mode === "--check" || !ok)
    await adminQuery(connection, `drop database if exists "${database}"`);
}
