import type { SavingsBucket } from "@/lib/types";

export interface ISavingsBucketRepository {
  getAll(): Promise<SavingsBucket[]>;
  add(bucket: Omit<SavingsBucket, "id">): Promise<SavingsBucket>;
  update(id: number, data: Partial<SavingsBucket>): Promise<SavingsBucket>;
  remove(id: number): Promise<void>;
}
