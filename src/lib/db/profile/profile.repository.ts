import { db } from "@/lib/db/schema";
import type { FinancialProfile } from "@/lib/types";
import type { IProfileRepository } from "@/lib/repositories/profile/profile.repository";

export const profileRepository: IProfileRepository = {
  async get(): Promise<FinancialProfile | undefined> {
    return db.profile.toCollection().first();
  },

  async save(data: Omit<FinancialProfile, "id">): Promise<FinancialProfile> {
    const existing = await profileRepository.get();
    if (existing?.id !== undefined) {
      await db.profile.update(existing.id, data);
      return { ...existing, ...data };
    }
    const id = await db.profile.add(data as FinancialProfile);
    return { ...data, id };
  },
};
