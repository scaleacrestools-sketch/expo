import "server-only";
import type { CollectionName, Collections } from "./models";
import { isDemoMode } from "@/lib/config";
import { demoSeed } from "./seed";

/** Minimal persistence port. Adapters: in-memory demo data, MongoDB for production. */
export interface Store {
  readonly kind: "demo" | "mongodb";
  list<K extends CollectionName>(c: K, filter?: Partial<Collections[K]>): Promise<Collections[K][]>;
  get<K extends CollectionName>(c: K, id: string): Promise<Collections[K] | null>;
  insert<K extends CollectionName>(c: K, doc: Collections[K]): Promise<Collections[K]>;
  update<K extends CollectionName>(c: K, id: string, patch: Partial<Collections[K]>): Promise<Collections[K] | null>;
  /** Atomically move a stall from `available` to a held state. Returns false if someone else got there first. */
  reserveStall(eventId: string, number: number, patch: Partial<Collections["stalls"]>): Promise<boolean>;
}

const matches = (doc: object, filter?: object) => !filter || Object.entries(filter).every(([k, v]) => v === undefined || (doc as Record<string, unknown>)[k] === v);

/** Read-mostly demonstration store. Seeded with clearly fictional, flagged records. */
class DemoStore implements Store {
  readonly kind = "demo" as const;
  private data = structuredClone(demoSeed) as { [K in CollectionName]: Collections[K][] };
  async list<K extends CollectionName>(c: K, filter?: Partial<Collections[K]>) { return this.data[c].filter((d) => matches(d, filter)); }
  async get<K extends CollectionName>(c: K, id: string) { return this.data[c].find((d) => d.id === id) ?? null; }
  async insert<K extends CollectionName>(c: K, doc: Collections[K]) { this.data[c].push(doc); return doc; }
  async update<K extends CollectionName>(c: K, id: string, patch: Partial<Collections[K]>) {
    const doc = this.data[c].find((d) => d.id === id); if (!doc) return null;
    Object.assign(doc, patch, { updatedAt: new Date().toISOString() }); return doc;
  }
  async reserveStall(eventId: string, number: number, patch: Partial<Collections["stalls"]>) {
    const s = this.data.stalls.find((x) => x.eventId === eventId && x.number === number);
    if (!s || s.status !== "available") return false;
    Object.assign(s, patch); return true;
  }
}

/**
 * MongoDB adapter. Loaded lazily so the preview build never needs the driver at runtime.
 * NOTE: written against the driver API but not exercised against a live cluster in this
 * repository's test run — verify with a staging database before going live (docs/deployment.md).
 */
class MongoStore implements Store {
  readonly kind = "mongodb" as const;
  private clientPromise: Promise<import("mongodb").MongoClient> | null = null;
  private async db() {
    if (!this.clientPromise) {
      const { MongoClient } = await import("mongodb");
      this.clientPromise = new MongoClient(process.env.MONGODB_URI!).connect().then(async (client) => {
        const db = client.db(process.env.MONGODB_DB || "smart_mega_expo");
        // One stall number per event; one booking per stall — the database enforces no duplicate bookings.
        await db.collection("stalls").createIndex({ eventId: 1, number: 1 }, { unique: true });
        await db.collection("parentRegistrations").createIndex({ eventId: 1, mobile: 1 });
        await db.collection("qrPasses").createIndex({ token: 1 }, { unique: true });
        await db.collection("users").createIndex({ email: 1 }, { unique: true });
        return client;
      });
    }
    return (await this.clientPromise).db(process.env.MONGODB_DB || "smart_mega_expo");
  }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private strip = (d: any) => { if (d) delete d._id; return d; };
  async list<K extends CollectionName>(c: K, filter?: Partial<Collections[K]>) {
    const docs = await (await this.db()).collection(c).find((filter ?? {}) as object).sort({ createdAt: -1 }).limit(5000).toArray();
    return docs.map(this.strip) as Collections[K][];
  }
  async get<K extends CollectionName>(c: K, id: string) { return this.strip(await (await this.db()).collection(c).findOne({ id })) as Collections[K] | null; }
  async insert<K extends CollectionName>(c: K, doc: Collections[K]) { await (await this.db()).collection(c).insertOne({ ...doc }); return doc; }
  async update<K extends CollectionName>(c: K, id: string, patch: Partial<Collections[K]>) {
    const r = await (await this.db()).collection(c).findOneAndUpdate({ id }, { $set: { ...patch, updatedAt: new Date().toISOString() } }, { returnDocument: "after" });
    return this.strip(r) as Collections[K] | null;
  }
  async reserveStall(eventId: string, number: number, patch: Partial<Collections["stalls"]>) {
    // Single-document conditional update: atomic, so two buyers cannot both win the same stall.
    const r = await (await this.db()).collection("stalls").updateOne({ eventId, number, status: "available" }, { $set: patch });
    return r.modifiedCount === 1;
  }
}

let store: Store | null = null;
export function getStore(): Store {
  if (!store) store = isDemoMode() ? new DemoStore() : new MongoStore();
  return store;
}
