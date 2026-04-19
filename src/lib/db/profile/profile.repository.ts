import { db } from "@/lib/db/schema";
import type { FinancialProfile } from "@/lib/types";
import type { IProfileRepository } from "@/lib/repositories/profile/profile.repository";

export const profileRepository: IProfileRepository = {
  async get(): Promise<FinancialProfile | undefined> {
    return db.profile.toCollection().first();
  },

  async save(data: Omit<FinancialProfile, "id">): Promise<FinancialProfile> {
    const now = new Date().toISOString();
    const withMeta = { ...data, updatedAt: now };
    const existing = await profileRepository.get();
    if (existing?.id !== undefined) {
      await db.profile.update(existing.id, withMeta);
      return { ...existing, ...withMeta };
    }
    const id = await db.profile.add(withMeta as FinancialProfile);
    return { ...withMeta, id };
  },
};
