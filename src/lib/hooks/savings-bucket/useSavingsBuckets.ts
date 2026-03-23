"use client";

import { useState, useEffect, useCallback } from "react";
import { savingsBucketRepository } from "@/lib/db/savings-bucket/savings-bucket.repository";
import type { SavingsBucket } from "@/lib/types";

export function useSavingsBuckets() {
  const [buckets, setBuckets] = useState<SavingsBucket[]>([]);
  const [loading, setLoading] = useState(true);

  const loadBuckets = useCallback(async () => {
    try {
      const all = await savingsBucketRepository.getAll();
      setBuckets(all);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBuckets();
  }, [loadBuckets]);

  async function addBucket(data: Omit<SavingsBucket, "id">): Promise<SavingsBucket> {
    const created = await savingsBucketRepository.add(data);
    setBuckets((prev) => [...prev, created]);
    return created;
  }

  async function updateBucket(id: number, data: Partial<SavingsBucket>): Promise<void> {
    const updated = await savingsBucketRepository.update(id, data);
    setBuckets((prev) => prev.map((b) => (b.id === id ? updated : b)));
  }

  async function removeBucket(id: number): Promise<void> {
    await savingsBucketRepository.remove(id);
    setBuckets((prev) => prev.filter((b) => b.id !== id));
  }

  return { buckets, loading, addBucket, updateBucket, removeBucket, reload: loadBuckets };
}
