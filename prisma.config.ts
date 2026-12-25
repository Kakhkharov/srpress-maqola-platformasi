import { config } from "dotenv";
import { defineConfig } from "prisma/config";

// Same files as Next.js: .env.local wins over .env.
config({ path: [".env.local", ".env"], quiet: true });

/** Prisma 7 reads the connection string here, not from schema.prisma. */
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url: process.env.DATABASE_URL ?? "",
  },
});
