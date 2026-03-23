import type { Allocation } from "@/lib/types";

export interface IAllocationRepository {
  get(): Promise<Allocation | undefined>;
  save(data: Omit<Allocation, "id">): Promise<Allocation>;
}
