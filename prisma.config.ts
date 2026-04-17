import path from "node:path";
import { defineConfig } from "prisma/config";
import { config } from "dotenv";

// Load .env so CLI commands (db push, migrate, etc.) can read env vars
config({ path: path.join(process.cwd(), ".env") });

export default defineConfig({
  schema: path.join("prisma", "schema.prisma"),
  datasource: {
    url: process.env.DIRECT_URL ?? process.env.DATABASE_URL ?? "",
  },
});
