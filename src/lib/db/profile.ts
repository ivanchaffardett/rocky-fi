import { db } from "./schema";
import type { FinancialProfile } from "@/lib/types/profile";

export async function getProfile(): Promise<FinancialProfile | undefined> {
  return db.profile.toCollection().first();
}

export async function saveProfile(
  data: Omit<FinancialProfile, "id">
): Promise<FinancialProfile> {
  const existing = await getProfile();
  if (existing?.id !== undefined) {
    await db.profile.update(existing.id, data);
    return { ...existing, ...data };
  }
  const id = await db.profile.add(data as FinancialProfile);
  return { ...data, id };
}
