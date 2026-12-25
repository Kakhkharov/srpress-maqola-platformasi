import { getCurrentUser } from "@/server/auth/session";
import { getCrossrefDeposit } from "@/server/services/production";

/** Crossref deposit XML of a published manuscript, for its production staff. */
export async function GET(
  _request: Request,
  { params }: RouteContext<"/api/production/[id]/crossref">,
) {
  const { id } = await params;
  const user = await getCurrentUser();
  const deposit = user ? await getCrossrefDeposit(user, id) : null;
  if (!deposit) return new Response("Not found", { status: 404 });
  return new Response(deposit.xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Content-Disposition": `attachment; filename="${deposit.fileName}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
