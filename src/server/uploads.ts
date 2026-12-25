import "server-only";
import {
  checkWordFile,
  cleanFileName,
  fileKinds,
  MAX_FILES,
  type FileKind,
} from "@/lib/submission-files";
import type { Upload } from "@/server/services/manuscripts";

/**
 * Reads the Word files of a form (fields `files.<KIND>`), checks each one and returns the
 * uploads with per-field problems. Only one manuscript file is taken.
 */
export async function readUploads(
  formData: FormData,
): Promise<{ uploads: Upload[]; errors: Record<string, string> }> {
  const uploads: Upload[] = [];
  const errors: Record<string, string> = {};
  for (const kind of fileKinds) {
    const entries = formData.getAll(`files.${kind}`);
    for (const entry of kind === "MANUSCRIPT" ? entries.slice(0, 1) : entries) {
      // An empty file input still sends a nameless, zero-byte part.
      if (!(entry instanceof File) || (entry.size === 0 && !/\.\w+$/.test(entry.name))) continue;
      const bytes = new Uint8Array(await entry.arrayBuffer());
      const checked = checkWordFile(entry.name, entry.size, bytes.subarray(0, 8));
      if (!checked.ok) {
        errors[`files.${kind}`] ??= checked.problem;
        continue;
      }
      uploads.push({
        kind: kind as FileKind,
        fileName: cleanFileName(entry.name),
        mimeType: checked.mimeType,
        bytes,
      });
    }
  }
  if (uploads.length > MAX_FILES) errors.files = "tooManyFiles";
  return { uploads, errors };
}
