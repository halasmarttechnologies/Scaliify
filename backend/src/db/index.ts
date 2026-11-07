import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema.js";
import { config } from "../config/index.js";

// Connection client with connection pooling
const client = postgres(config.databaseUrl, {
  max: 10,
  idle_timeout: 20,
  connect_timeout: 10,
  onnotice: () => {}, // suppress verbose notices
  // Require TLS in production rather than leaving it to whatever the
  // connection string happens to say. Hosted Postgres (Neon, Supabase, RDS)
  // all support it; local development keeps plain connections working.
  ssl: config.nodeEnv === "production" ? "require" : undefined,
});

export const db = drizzle(client, { schema });
export { client };
export { schema };
