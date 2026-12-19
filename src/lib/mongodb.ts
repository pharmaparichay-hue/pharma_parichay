import "server-only";
import { MongoClient, type Db, type Collection, type Document } from "mongodb";

const uri = process.env.MONGODB_URI!;
const dbName = "pharma-parichay";

const globalForMongo = globalThis as unknown as {
  __ppMongoClient?: MongoClient;
  __ppMongoDb?: Db;
};

export function getDb(): Db {
  if (!globalForMongo.__ppMongoDb) {
    globalForMongo.__ppMongoClient = new MongoClient(uri, { maxPoolSize: 10 });
    globalForMongo.__ppMongoDb = globalForMongo.__ppMongoClient.db(dbName);
  }
  return globalForMongo.__ppMongoDb;
}

export function getCollection<T extends Document = Document>(name: string): Collection<T> {
  return getDb().collection(name) as Collection<T>;
}

/**
 * The app works with plain integer ids all the way through the UI and server
 * code (form fields carry the id, pages look docs up by `_id`). To keep that
 * without scattering ObjectId conversions everywhere, every document in this
 * project gets a surrogate integer `_id` handed out by a `counters` sequence.
 */
export async function nextId(colName: string): Promise<number> {
  const counters = getCollection<{ _id: string; seq: number }>("counters");
  const res = await counters.findOneAndUpdate(
    { _id: colName },
    { $inc: { seq: 1 } },
    { upsert: true, returnDocument: "after" },
  );
  return res?.seq ?? 1;
}

/** Parse an id coming from a form (string) into a number; 0 if empty/invalid. */
export function parseId(v: string | number | null | undefined): number {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n : 0;
}
