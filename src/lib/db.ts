import "server-only";
import { getDb } from "./mongodb";
import { seedDatabase } from "./seed";

/**
 * Connection + seeding layer. All store-domain queries live in `./stores`,
 * user/OTP/session access in `./auth`. This module only hands out the
 * connected (and seeded) database handle.
 */

const globalForSeed = globalThis as unknown as { __ppSeedPromise?: Promise<void> };

/** Seeds the demo data on first use, once, for the life of the process. */
export function ensureSeeded(): Promise<void> {
  if (!globalForSeed.__ppSeedPromise) {
    globalForSeed.__ppSeedPromise = seedDatabase(getDb());
  }
  return globalForSeed.__ppSeedPromise;
}

/** Returns the connected database after demo data is guaranteed present. */
export async function getDbAndEnsureSeed() {
  await ensureSeeded();
  return getDb();
}

export { getDb, getCollection } from "./mongodb";
