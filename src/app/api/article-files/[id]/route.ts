import { getArticlePdf } from "@/server/services/production";
import { readStoredFile } from "@/server/storage";

/** The PDF of a published article. Open access: no sign-in, cached by browsers for a day. */
export async function GET(_request: Request, { params }: RouteContext<"/api/article-files/[id]">) {
  const { id } = await params;
  const file = await getArticlePdf(id);
  if (!file || file.storageKey.startsWith("/")) return new Response("Not found", { status: 404 });
  const bytes = await readStoredFile(file.storageKey).catch(() => null);
  if (!bytes) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(bytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Length": String(bytes.byteLength),
      "Content-Disposition": `inline; filename="${file.article.articleNo}.pdf"`,
      "Cache-Control": "public, max-age=86400",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
