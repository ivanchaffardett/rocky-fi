import { db } from "@/lib/db/schema";
import type { Allocation } from "@/lib/types";
import type { IAllocationRepository } from "@/lib/repositories/allocation/allocation.repository";

export const allocationRepository: IAllocationRepository = {
  async get(): Promise<Allocation | undefined> {
    return db.allocation.toCollection().first();
  },

  async save(data: Omit<Allocation, "id">): Promise<Allocation> {
    const now = new Date().toISOString();
    const withMeta = { ...data, updatedAt: now };
    const existing = await allocationRepository.get();
    if (existing?.id !== undefined) {
      await db.allocation.update(existing.id, withMeta);
      return { ...existing, ...withMeta };
    }
    const id = await db.allocation.add(withMeta as Allocation);
    return { ...withMeta, id };
  },
};
