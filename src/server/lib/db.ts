import { neon } from "@neondatabase/serverless";

/**
 * Neon Postgres client for the `public` schema.
 * neon_auth is managed by Neon — do not migrate or alter it from app code.
 */
export function getDb() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is not set");
  }
  return neon(databaseUrl);
}
