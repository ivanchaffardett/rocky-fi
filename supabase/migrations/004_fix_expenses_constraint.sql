-- ============================================================
-- Rocky-Fi: Ensure expenses table has unique constraint for sync
-- Run this in Supabase Dashboard → SQL Editor
-- ============================================================

-- Add unique constraint on (user_id, local_id) if it doesn't exist
-- This is needed for the upsert onConflict to work
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'expenses_user_id_local_id_key'
  ) THEN
    ALTER TABLE expenses ADD CONSTRAINT expenses_user_id_local_id_key UNIQUE (user_id, local_id);
  END IF;
END $$;

-- Ensure local_id column exists (original table may not have it)
ALTER TABLE expenses ADD COLUMN IF NOT EXISTS local_id int;
