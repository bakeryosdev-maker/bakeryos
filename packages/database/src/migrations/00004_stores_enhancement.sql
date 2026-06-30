-- Migration: 00004_stores_enhancement
-- Description: Enhance stores table with address, contact, features, and refined RLS policies
-- Idempotent: Uses IF NOT EXISTS / DROP IF EXISTS / CREATE OR REPLACE throughout

-- ============================================================================
-- 1. STORE TYPE ENUM
-- ============================================================================

DO $$ BEGIN
  CREATE TYPE store_type AS ENUM ('retail', 'warehouse', 'kiosk', 'food_truck', 'popup');
EXCEPTION WHEN duplicate_object THEN null;
END $$;

-- ============================================================================
-- 2. ADD COLUMNS TO STORES TABLE
-- ============================================================================

ALTER TABLE stores ADD COLUMN IF NOT EXISTS manager_id UUID REFERENCES employees(id) ON DELETE SET NULL;
ALTER TABLE stores ADD COLUMN IF NOT EXISTS store_type store_type NOT NULL DEFAULT 'retail';
ALTER TABLE stores ADD COLUMN IF NOT EXISTS street TEXT;
ALTER TABLE stores ADD COLUMN IF NOT EXISTS city TEXT;
ALTER TABLE stores ADD COLUMN IF NOT EXISTS state TEXT;
ALTER TABLE stores ADD COLUMN IF NOT EXISTS zip TEXT;
ALTER TABLE stores ADD COLUMN IF NOT EXISTS country TEXT NOT NULL DEFAULT 'IN';
ALTER TABLE stores ADD COLUMN IF NOT EXISTS latitude DECIMAL(10,7);
ALTER TABLE stores ADD COLUMN IF NOT EXISTS longitude DECIMAL(10,7);
ALTER TABLE stores ADD COLUMN IF NOT EXISTS phone_secondary TEXT;
ALTER TABLE stores ADD COLUMN IF NOT EXISTS emergency_phone TEXT;
ALTER TABLE stores ADD COLUMN IF NOT EXISTS email_secondary TEXT;
ALTER TABLE stores ADD COLUMN IF NOT EXISTS website TEXT;
ALTER TABLE stores ADD COLUMN IF NOT EXISTS opening_date DATE;
ALTER TABLE stores ADD COLUMN IF NOT EXISTS has_dine_in BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE stores ADD COLUMN IF NOT EXISTS has_takeaway BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE stores ADD COLUMN IF NOT EXISTS has_delivery BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE stores ADD COLUMN IF NOT EXISTS has_drive_through BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE stores ADD COLUMN IF NOT EXISTS has_parking BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE stores ADD COLUMN IF NOT EXISTS seating_capacity INTEGER;
ALTER TABLE stores ADD COLUMN IF NOT EXISTS rating DECIMAL(2,1);
ALTER TABLE stores ADD COLUMN IF NOT EXISTS image_url TEXT;

-- ============================================================================
-- 3. INDEXES
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_stores_manager_id ON stores(manager_id) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_stores_store_type ON stores(store_type) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_stores_city ON stores(city) WHERE deleted_at IS NULL;

-- ============================================================================
-- 4. ROW LEVEL SECURITY — STORES
-- ============================================================================

ALTER TABLE public.stores ENABLE ROW LEVEL SECURITY;

-- 4.1 ── Authenticated users can read active stores ──────────────────────────
DROP POLICY IF EXISTS stores_select_active ON public.stores;
CREATE POLICY stores_select_active ON public.stores FOR SELECT
USING (auth.uid() IS NOT NULL AND deleted_at IS NULL);

-- 4.2 ── Admin can read all (including deleted) ─────────────────────────────
DROP POLICY IF EXISTS stores_select_admin ON public.stores;
CREATE POLICY stores_select_admin ON public.stores FOR SELECT
USING (authorize_role('admin'));

-- 4.3 ── Admin can insert ───────────────────────────────────────────────────
DROP POLICY IF EXISTS stores_insert ON public.stores;
CREATE POLICY stores_insert ON public.stores FOR INSERT
WITH CHECK (authorize_role('admin'));

-- 4.4 ── Admin can update any store ─────────────────────────────────────────
DROP POLICY IF EXISTS stores_update_admin ON public.stores;
CREATE POLICY stores_update_admin ON public.stores FOR UPDATE
USING (authorize_role('admin'))
WITH CHECK (authorize_role('admin'));

-- 4.5 ── Store manager can update their own store (non-sensitive fields) ────
DROP POLICY IF EXISTS stores_update_manager ON public.stores;
CREATE POLICY stores_update_manager ON public.stores FOR UPDATE
USING (authorize_role('manager') AND manager_id = auth.uid())
WITH CHECK (authorize_role('manager') AND manager_id = auth.uid());

-- 4.6 ── Admin can delete ───────────────────────────────────────────────────
DROP POLICY IF EXISTS stores_delete ON public.stores;
CREATE POLICY stores_delete ON public.stores FOR DELETE
USING (authorize_role('admin'));

-- ============================================================================
-- 5. ROW LEVEL SECURITY — STORE HOURS
-- ============================================================================

ALTER TABLE public.store_hours ENABLE ROW LEVEL SECURITY;

-- 5.1 ── All authenticated can read ─────────────────────────────────────────
DROP POLICY IF EXISTS store_hours_select ON public.store_hours;
CREATE POLICY store_hours_select ON public.store_hours FOR SELECT
USING (auth.uid() IS NOT NULL);

-- 5.2 ── Admin can insert ───────────────────────────────────────────────────
DROP POLICY IF EXISTS store_hours_insert ON public.store_hours;
CREATE POLICY store_hours_insert ON public.store_hours FOR INSERT
WITH CHECK (authorize_role('admin'));

-- 5.3 ── Admin can update ───────────────────────────────────────────────────
DROP POLICY IF EXISTS store_hours_update ON public.store_hours;
CREATE POLICY store_hours_update ON public.store_hours FOR UPDATE
USING (authorize_role('admin'))
WITH CHECK (authorize_role('admin'));

-- 5.4 ── Admin can delete ───────────────────────────────────────────────────
DROP POLICY IF EXISTS store_hours_delete ON public.store_hours;
CREATE POLICY store_hours_delete ON public.store_hours FOR DELETE
USING (authorize_role('admin'));

-- ============================================================================
-- 6. HELPER FUNCTION: is_store_manager
-- ============================================================================

CREATE OR REPLACE FUNCTION public.is_store_manager(store_id UUID)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM stores
    WHERE id = store_id
    AND manager_id = auth.uid()
    AND deleted_at IS NULL
  );
END;
$$;
