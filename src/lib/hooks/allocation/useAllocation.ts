"use client";

import { useState, useEffect } from "react";
import { allocationRepository } from "@/lib/db/allocation/allocation.repository";
import type { Allocation } from "@/lib/types";

export function useAllocation() {
  const [allocation, setAllocation] = useState<Allocation | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    allocationRepository.get().then((a) => {
      setAllocation(a ?? null);
      setLoading(false);
    });
  }, []);

  async function saveAllocation(data: Omit<Allocation, "id">): Promise<void> {
    const saved = await allocationRepository.save(data);
    setAllocation(saved);
  }

  return { allocation, loading, saveAllocation };
}
