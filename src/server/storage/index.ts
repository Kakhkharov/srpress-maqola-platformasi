import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { env } from "@/config/env";

/**
 * Private file storage for manuscripts. Files live outside public/ and are only served by
 * /api/files/[id] after a permission check. The local folder suits one server; an S3-compatible
 * driver with the same three functions can replace it at deploy time (Phase 16).
 */
const root = path.resolve(/* turbopackIgnore: true */ process.cwd(), env.UPLOAD_DIR);

function resolveKey(key: string) {
  if (!/^[a-z0-9/_-]+$/i.test(key) || key.includes("..")) throw new Error("Invalid storage key");
  return path.join(root, key);
}

/** Stores the bytes under a new random key inside `prefix` and returns the key. */
export async function putFile(prefix: string, bytes: Uint8Array) {
  const key = `${prefix}/${randomUUID()}`;
  const file = resolveKey(key);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, bytes, { flag: "wx" });
  return key;
}

export async function readStoredFile(key: string) {
  return readFile(resolveKey(key));
}

export async function deleteStoredFile(key: string) {
  await rm(resolveKey(key), { force: true });
}
