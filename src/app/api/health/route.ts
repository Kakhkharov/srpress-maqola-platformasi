import { connection } from "next/server";
import { getDb } from "@/server/db";

/**
 * Health check for uptime monitoring: 200 when the app and the database answer, 503 otherwise.
 * Says nothing about versions or configuration.
 */
export async function GET() {
  await connection();
  const started = Date.now();
  try {
    await getDb().$queryRaw`select 1`;
    return Response.json(
      { status: "ok", database: "ok", ms: Date.now() - started },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return Response.json(
      { status: "error", database: "unreachable" },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
