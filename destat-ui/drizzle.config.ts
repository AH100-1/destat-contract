import { config } from "dotenv";
import { defineConfig } from "drizzle-kit";

// DATABASE_URL 은 .env.local 또는 .env 에 둔다
config({ path: ".env.local" });
config();

export default defineConfig({
  out: "./db/migration",
  schema: "./app/features/*/schema.ts",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
});
