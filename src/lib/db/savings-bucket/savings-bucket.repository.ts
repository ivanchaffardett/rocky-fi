import { db } from "@/lib/db/schema";
import type { SavingsBucket } from "@/lib/types";
import type { ISavingsBucketRepository } from "@/lib/repositories/savings-bucket/savings-bucket.repository";

export const savingsBucketRepository: ISavingsBucketRepository = {
  async getAll(): Promise<SavingsBucket[]> {
    return db.savingsBuckets.filter((b) => !b.deletedAt).toArray();
  },

  async add(bucket: Omit<SavingsBucket, "id">): Promise<SavingsBucket> {
    const now = new Date().toISOString();
    const withMeta = { ...bucket, updatedAt: now, synced: false } as SavingsBucket;
    const id = await db.savingsBuckets.add(withMeta);
    return { ...withMeta, id };
  },

  async update(id: number, data: Partial<SavingsBucket>): Promise<SavingsBucket> {
    const now = new Date().toISOString();
    await db.savingsBuckets.update(id, { ...data, updatedAt: now, synced: false });
    const updated = await db.savingsBuckets.get(id);
    return updated!;
  },

  async remove(id: number): Promise<void> {
    const now = new Date().toISOString();
    await db.savingsBuckets.update(id, { deletedAt: now, updatedAt: now, synced: false });
  },
};
