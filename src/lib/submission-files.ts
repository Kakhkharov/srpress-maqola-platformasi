/**
 * File rules for manuscript uploads, shared by the form (hints, `accept`) and the server (checks).
 * As on the reference site, every file is an MS Word document.
 */
export const fileKinds = ["MANUSCRIPT", "OTHER", "TABLE", "FIGURE"] as const;
export type FileKind = (typeof fileKinds)[number];

export const MAX_FILE_MB = 10;
export const MAX_FILE_BYTES = MAX_FILE_MB * 1024 * 1024;
/** Files per manuscript, all kinds together. */
export const MAX_FILES = 10;

export const allowedExtensions = [".doc", ".docx"] as const;
export const acceptAttribute = [
  ...allowedExtensions,
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
].join(",");

const mimeByExtension: Record<(typeof allowedExtensions)[number], string> = {
  ".doc": "application/msword",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

export type FileProblem = "fileType" | "fileSize" | "fileEmpty" | "fileContent";

function extensionOf(name: string) {
  const dot = name.lastIndexOf(".");
  return dot < 0 ? "" : name.slice(dot).toLowerCase();
}

/**
 * Checks name, size and the first bytes (a .docx is a ZIP archive, a .doc an OLE compound file),
 * so a renamed PDF or executable is refused. Returns the MIME type to store, or the problem.
 */
export function checkWordFile(
  name: string,
  size: number,
  head: Uint8Array,
): { ok: true; mimeType: string } | { ok: false; problem: FileProblem } {
  const extension = extensionOf(name) as (typeof allowedExtensions)[number];
  if (!allowedExtensions.includes(extension)) return { ok: false, problem: "fileType" };
  if (size === 0) return { ok: false, problem: "fileEmpty" };
  if (size > MAX_FILE_BYTES) return { ok: false, problem: "fileSize" };
  const zip = [0x50, 0x4b, 0x03, 0x04];
  const ole = [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1];
  const signature = extension === ".docx" ? zip : ole;
  if (!signature.every((byte, index) => head[index] === byte)) {
    return { ok: false, problem: "fileContent" };
  }
  return { ok: true, mimeType: mimeByExtension[extension] };
}

/** File name safe for a Content-Disposition header and for display: no paths or control characters. */
export function cleanFileName(name: string) {
  const base = name.split(/[\\/]/).pop() ?? "";
  const cleaned = base.replace(/[\u0000-\u001f\u007f"]/g, "").trim();
  return cleaned.slice(-150) || "file";
}
