import { getCurrentUser } from "@/server/auth/session";
import { getFileForDownload } from "@/server/services/manuscripts";

/**
 * Manuscript file download. Only the author, the journal's editors and administrators get the
 * file; everyone else gets the same 404 as for a missing file.
 */
export async function GET(_request: Request, { params }: RouteContext<"/api/files/[id]">) {
  const { id } = await params;
  const user = await getCurrentUser();
  const file = user ? await getFileForDownload(user, id) : null;
  if (!file) return new Response("Not found", { status: 404 });
  const ascii = file.fileName.replace(/[^\x20-\x7e]/g, "_");
  return new Response(new Uint8Array(file.bytes), {
    headers: {
      "Content-Type": file.mimeType,
      "Content-Length": String(file.bytes.byteLength),
      "Content-Disposition": `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(file.fileName)}`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
