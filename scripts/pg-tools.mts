/**
 * Shared helpers for the backup scripts: PostgreSQL client tools and connection settings taken
 * from DATABASE_URL. The password goes to the tools through PGPASSWORD, never on the command line.
 */
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";
import pg from "pg";

export function pgBin(tool: string): string {
  const dir = process.env.PG_BIN;
  const exe = process.platform === "win32" ? `${tool}.exe` : tool;
  if (dir) return join(dir, exe);
  if (process.platform === "win32") {
    for (const version of ["19", "18", "17", "16"]) {
      const candidate = `C:\\Program Files\\PostgreSQL\\${version}\\bin\\${exe}`;
      if (existsSync(candidate)) return candidate;
    }
  }
  return exe;
}

export interface Connection {
  host: string;
  port: string;
  user: string;
  password: string;
  database: string;
}

export function parseUrl(url: string | undefined): Connection {
  if (!url) throw new Error("DATABASE_URL is not set. See .env.example.");
  const parsed = new URL(url);
  return {
    host: parsed.hostname,
    port: parsed.port || "5432",
    user: decodeURIComponent(parsed.username),
    password: decodeURIComponent(parsed.password),
    database: decodeURIComponent(parsed.pathname.slice(1)),
  };
}

export function runTool(tool: string, args: string[], connection: Connection, database?: string) {
  const result = spawnSync(pgBin(tool), args, {
    env: {
      ...process.env,
      PGHOST: connection.host,
      PGPORT: connection.port,
      PGUSER: connection.user,
      PGPASSWORD: connection.password,
      PGDATABASE: database ?? connection.database,
    },
    stdio: ["ignore", "inherit", "inherit"],
  });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`${tool} exited with code ${result.status}`);
}

/** Tables whose row counts are recorded in a backup and compared after a restore. */
export const countedTables = [
  "User",
  "Journal",
  "Issue",
  "Article",
  "Submission",
  "SubmissionFile",
  "ReviewAssignment",
  "AuditLog",
  "Page",
] as const;

export async function countRows(connection: Connection, database?: string) {
  const client = new pg.Client({
    ...connection,
    port: Number(connection.port),
    database: database ?? connection.database,
  });
  await client.connect();
  try {
    const counts: Record<string, number> = {};
    for (const table of countedTables) {
      const result = await client.query(`select count(*)::int as n from "${table}"`);
      counts[table] = result.rows[0].n;
    }
    return counts;
  } finally {
    await client.end();
  }
}

export async function adminQuery(connection: Connection, sql: string) {
  const client = new pg.Client({
    ...connection,
    port: Number(connection.port),
    database: "postgres",
  });
  await client.connect();
  try {
    await client.query(sql);
  } finally {
    await client.end();
  }
}
