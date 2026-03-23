import { db } from "@/lib/db/schema";
import type { SavingsBucket } from "@/lib/types";
import type { ISavingsBucketRepository } from "@/lib/repositories/savings-bucket/savings-bucket.repository";

export const savingsBucketRepository: ISavingsBucketRepository = {
  async getAll(): Promise<SavingsBucket[]> {
    return db.savingsBuckets.toArray();
  },

  async add(bucket: Omit<SavingsBucket, "id">): Promise<SavingsBucket> {
    const id = await db.savingsBuckets.add(bucket as SavingsBucket);
    return { ...bucket, id };
  },

  async update(id: number, data: Partial<SavingsBucket>): Promise<SavingsBucket> {
    await db.savingsBuckets.update(id, data);
    const updated = await db.savingsBuckets.get(id);
    return updated!;
  },

  async remove(id: number): Promise<void> {
    await db.savingsBuckets.delete(id);
  },
};
