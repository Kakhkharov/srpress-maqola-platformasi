import type { TestProject } from "vitest/node";
import { startTestDb } from "../../scripts/test-db.mjs";

/** Starts the in-memory test database once for the whole unit test run. */
export default async function setup(project: TestProject) {
  const testDb = await startTestDb(5546);
  project.provide("databaseUrl", testDb.url);
  return () => testDb.stop();
}

declare module "vitest" {
  export interface ProvidedContext {
    databaseUrl: string;
  }
}
