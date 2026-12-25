import { inject } from "vitest";

// Read by src/config/env.ts when the content layer first connects.
process.env.DATABASE_URL = inject("databaseUrl");
