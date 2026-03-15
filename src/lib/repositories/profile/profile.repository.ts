import type { FinancialProfile } from "@/lib/types";

export interface IProfileRepository {
  get(): Promise<FinancialProfile | undefined>;
  save(profile: Omit<FinancialProfile, "id">): Promise<FinancialProfile>;
}
