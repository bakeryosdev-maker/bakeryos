-- Migration: 00007_suppliers_enhancement
-- Description: Enhance suppliers module with codes, contacts, rating history, address, banking, and refined RLS
-- Idempotent: Uses IF NOT EXISTS / DROP IF EXISTS / CREATE OR REPLACE throughout

-- ============================================================================
-- 1. SUPPLIER CODE SEQUENCE
-- ============================================================================

CREATE SEQUENCE IF NOT EXISTS seq_supplier_code START 1000;

-- ============================================================================
-- 2. ADD COLUMNS TO SUPPLIERS TABLE
-- ============================================================================

ALTER TABLE suppliers ADD COLUMN IF NOT EXISTS supplier_code TEXT;
ALTER TABLE suppliers ADD COLUMN IF NOT EXISTS organization_id UUID REFERENCES organizations(id) ON DELETE SET NULL;
ALTER TABLE suppliers ADD COLUMN IF NOT EXISTS gst_number TEXT;
ALTER TABLE suppliers ADD COLUMN IF NOT EXISTS pan_number TEXT;
ALTER TABLE suppliers ADD COLUMN IF NOT EXISTS website TEXT;
ALTER TABLE suppliers ADD COLUMN IF NOT EXISTS contact_name_secondary TEXT;
ALTER TABLE suppliers ADD COLUMN IF NOT EXISTS phone_secondary TEXT;
ALTER TABLE suppliers ADD COLUMN IF NOT EXISTS email_secondary TEXT;
ALTER TABLE suppliers ADD COLUMN IF NOT EXISTS street TEXT;
ALTER TABLE suppliers ADD COLUMN IF NOT EXISTS city TEXT;
ALTER TABLE suppliers ADD COLUMN IF NOT EXISTS state TEXT;
ALTER TABLE suppliers ADD COLUMN IF NOT EXISTS zip TEXT;
ALTER TABLE suppliers ADD COLUMN IF NOT EXISTS country TEXT NOT NULL DEFAULT 'IN';
ALTER TABLE suppliers ADD COLUMN IF NOT EXISTS latitude DECIMAL(10,7);
ALTER TABLE suppliers ADD COLUMN IF NOT EXISTS longitude DECIMAL(10,7);
ALTER TABLE suppliers ADD COLUMN IF NOT EXISTS bank_name TEXT;
ALTER TABLE suppliers ADD COLUMN IF NOT EXISTS bank_account_number TEXT;
ALTER TABLE suppliers ADD COLUMN IF NOT EXISTS bank_ifsc TEXT;
ALTER TABLE suppliers ADD COLUMN IF NOT EXISTS bank_account_holder TEXT;
ALTER TABLE suppliers ADD COLUMN IF NOT EXISTS credit_limit DECIMAL(12,2);
ALTER TABLE suppliers ADD COLUMN IF NOT EXISTS outstanding_balance DECIMAL(12,2) NOT NULL DEFAULT 0;
ALTER TABLE suppliers ADD COLUMN IF NOT EXISTS total_purchases DECIMAL(12,2) NOT NULL DEFAULT 0;
ALTER TABLE suppliers ADD COLUMN IF NOT EXISTS total_orders INTEGER NOT NULL DEFAULT 0;
ALTER TABLE suppliers ADD COLUMN IF NOT EXISTS avg_lead_time_days INTEGER;
ALTER TABLE suppliers ADD COLUMN IF NOT EXISTS rating DECIMAL(2,1);
ALTER TABLE suppliers ADD COLUMN IF NOT EXISTS category TEXT;
ALTER TABLE suppliers ADD COLUMN IF NOT EXISTS tags TEXT[];
ALTER TABLE suppliers ADD COLUMN IF NOT EXISTS notes TEXT;
ALTER TABLE suppliers ADD COLUMN IF NOT EXISTS last_order_date DATE;

-- Unique constraint for supplier_code
DO $$ BEGIN
  ALTER TABLE suppliers ADD CONSTRAINT uq_suppliers_code UNIQUE (supplier_code);
EXCEPTION WHEN duplicate_object THEN null;
END $$;

-- Unique constraint for gst_number
DO $$ BEGIN
  ALTER TABLE suppliers ADD CONSTRAINT uq_suppliers_gst UNIQUE (gst_number);
EXCEPTION WHEN duplicate_object THEN null;
END $$;

CREATE INDEX IF NOT EXISTS idx_suppliers_code ON suppliers(supplier_code) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_suppliers_city ON suppliers(city) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_suppliers_category ON suppliers(category) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_suppliers_rating ON suppliers(rating);
CREATE INDEX IF NOT EXISTS idx_suppliers_organization ON suppliers(organization_id) WHERE deleted_at IS NULL;

-- ============================================================================
-- 3. SUPPLIER CONTACTS TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS supplier_contacts (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  supplier_id UUID NOT NULL REFERENCES suppliers(id) ON DELETE CASCADE,
  full_name   TEXT NOT NULL,
  designation TEXT,
  email       TEXT,
  phone       TEXT,
  is_primary  BOOLEAN NOT NULL DEFAULT false,
  notes       TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_supplier_contacts_supplier ON supplier_contacts(supplier_id);
CREATE INDEX IF NOT EXISTS idx_supplier_contacts_primary ON supplier_contacts(supplier_id, is_primary) WHERE is_primary = true;

-- ============================================================================
-- 4. SUPPLIER RATING HISTORY TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS supplier_rating_history (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  supplier_id UUID NOT NULL REFERENCES suppliers(id) ON DELETE CASCADE,
  rating      DECIMAL(2,1) NOT NULL,
  comment     TEXT,
  rated_by    UUID REFERENCES auth.users(id),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT ck_rating_range CHECK (rating >= 0 AND rating <= 5)
);

CREATE INDEX IF NOT EXISTS idx_supplier_rating_history_supplier ON supplier_rating_history(supplier_id);

-- ============================================================================
-- 5. TRIGGER: AUTO-GENERATE SUPPLIER CODE
-- ============================================================================

CREATE OR REPLACE FUNCTION fn_set_supplier_code()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.supplier_code IS NULL THEN
    NEW.supplier_code := 'SUP-' || TO_CHAR(NOW(), 'YY') || '-' || LPAD(NEXTVAL('seq_supplier_code')::TEXT, 5, '0');
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_suppliers_before_insert_code ON suppliers;
CREATE TRIGGER trg_suppliers_before_insert_code
  BEFORE INSERT ON suppliers FOR EACH ROW
  EXECUTE FUNCTION fn_set_supplier_code();

-- ============================================================================
-- 6. TRIGGER: AUTO-UPDATE UPDATED_AT FOR SUPPLIER CONTACTS
-- ============================================================================

DROP TRIGGER IF EXISTS trg_supplier_contacts_before_update ON supplier_contacts;
CREATE TRIGGER trg_supplier_contacts_before_update
  BEFORE UPDATE ON supplier_contacts FOR EACH ROW EXECUTE FUNCTION fn_update_updated_at();

-- ============================================================================
-- 7. ROW LEVEL SECURITY — SUPPLIER CONTACTS
-- ============================================================================

ALTER TABLE public.supplier_contacts ENABLE ROW LEVEL SECURITY;

-- 7.1 ── All authenticated can read ─────────────────────────────────────────
DROP POLICY IF EXISTS supplier_contacts_select ON public.supplier_contacts;
CREATE POLICY supplier_contacts_select ON public.supplier_contacts FOR SELECT
USING (auth.uid() IS NOT NULL);

-- 7.2 ── Manager+ can insert ───────────────────────────────────────────────
DROP POLICY IF EXISTS supplier_contacts_insert ON public.supplier_contacts;
CREATE POLICY supplier_contacts_insert ON public.supplier_contacts FOR INSERT
WITH CHECK (authorize_role('manager'));

-- 7.3 ── Manager+ can update ───────────────────────────────────────────────
DROP POLICY IF EXISTS supplier_contacts_update ON public.supplier_contacts;
CREATE POLICY supplier_contacts_update ON public.supplier_contacts FOR UPDATE
USING (authorize_role('manager'))
WITH CHECK (authorize_role('manager'));

-- 7.4 ── Manager+ can delete ───────────────────────────────────────────────
DROP POLICY IF EXISTS supplier_contacts_delete ON public.supplier_contacts;
CREATE POLICY supplier_contacts_delete ON public.supplier_contacts FOR DELETE
USING (authorize_role('manager'));

-- ============================================================================
-- 8. ROW LEVEL SECURITY — SUPPLIER RATING HISTORY
-- ============================================================================

ALTER TABLE public.supplier_rating_history ENABLE ROW LEVEL SECURITY;

-- 8.1 ── All authenticated can read ─────────────────────────────────────────
DROP POLICY IF EXISTS supplier_rating_history_select ON public.supplier_rating_history;
CREATE POLICY supplier_rating_history_select ON public.supplier_rating_history FOR SELECT
USING (auth.uid() IS NOT NULL);

-- 8.2 ── Manager+ can insert ───────────────────────────────────────────────
DROP POLICY IF EXISTS supplier_rating_history_insert ON public.supplier_rating_history;
CREATE POLICY supplier_rating_history_insert ON public.supplier_rating_history FOR INSERT
WITH CHECK (authorize_role('manager'));

-- 8.3 ── Admin can delete ───────────────────────────────────────────────────
DROP POLICY IF EXISTS supplier_rating_history_delete ON public.supplier_rating_history;
CREATE POLICY supplier_rating_history_delete ON public.supplier_rating_history FOR DELETE
USING (authorize_role('admin'));

-- ============================================================================
-- 9. ROW LEVEL SECURITY — SUPPLIERS (MANAGER CRUD)
-- ============================================================================

-- 9.1 ── Manager+ can insert ───────────────────────────────────────────────
DROP POLICY IF EXISTS suppliers_insert_manager ON public.suppliers;
CREATE POLICY suppliers_insert_manager ON public.suppliers FOR INSERT
WITH CHECK (authorize_role('manager'));

-- 9.2 ── Manager+ can update ───────────────────────────────────────────────
DROP POLICY IF EXISTS suppliers_update_manager ON public.suppliers;
CREATE POLICY suppliers_update_manager ON public.suppliers FOR UPDATE
USING (authorize_role('manager'))
WITH CHECK (authorize_role('manager'));
