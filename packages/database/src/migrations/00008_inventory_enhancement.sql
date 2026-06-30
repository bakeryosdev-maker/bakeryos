-- Migration: 00008_inventory_enhancement
-- Description: Enhance inventory module with batch tracking, transfers, stock counts, closing stock snapshots, and RLS
-- Idempotent: Uses IF NOT EXISTS / DROP IF EXISTS / CREATE OR REPLACE / DO $$ blocks throughout

-- ============================================================================
-- 1. NEW MOVEMENT TYPES
-- ============================================================================

-- 1.1 ── 'opening' before 'received' ────────────────────────────────────────
DO $$ BEGIN
  ALTER TYPE inventory_movement_type ADD VALUE IF NOT EXISTS 'opening' BEFORE 'received';
EXCEPTION WHEN duplicate_object THEN null;
END $$;

-- 1.2 ── 'transferred_in' after 'transferred' ───────────────────────────────
DO $$ BEGIN
  ALTER TYPE inventory_movement_type ADD VALUE IF NOT EXISTS 'transferred_in' AFTER 'transferred';
EXCEPTION WHEN duplicate_object THEN null;
END $$;

-- 1.3 ── 'transferred_out' after 'transferred_in' ───────────────────────────
DO $$ BEGIN
  ALTER TYPE inventory_movement_type ADD VALUE IF NOT EXISTS 'transferred_out' AFTER 'transferred_in';
EXCEPTION WHEN duplicate_object THEN null;
END $$;

-- 1.4 ── 'wasted' after 'damaged' ───────────────────────────────────────────
DO $$ BEGIN
  ALTER TYPE inventory_movement_type ADD VALUE IF NOT EXISTS 'wasted' AFTER 'damaged';
EXCEPTION WHEN duplicate_object THEN null;
END $$;

-- 1.5 ── 'expired' after 'wasted' ───────────────────────────────────────────
DO $$ BEGIN
  ALTER TYPE inventory_movement_type ADD VALUE IF NOT EXISTS 'expired' AFTER 'wasted';
EXCEPTION WHEN duplicate_object THEN null;
END $$;

-- 1.6 ── 'counted' after 'expired' ──────────────────────────────────────────
DO $$ BEGIN
  ALTER TYPE inventory_movement_type ADD VALUE IF NOT EXISTS 'counted' AFTER 'expired';
EXCEPTION WHEN duplicate_object THEN null;
END $$;

-- ============================================================================
-- 2. ENHANCE INVENTORY TABLE
-- ============================================================================

ALTER TABLE inventory ADD COLUMN IF NOT EXISTS batch_number TEXT;
ALTER TABLE inventory ADD COLUMN IF NOT EXISTS expiry_date DATE;
ALTER TABLE inventory ADD COLUMN IF NOT EXISTS manufactured_date DATE;
ALTER TABLE inventory ADD COLUMN IF NOT EXISTS received_date DATE;
ALTER TABLE inventory ADD COLUMN IF NOT EXISTS location TEXT;
ALTER TABLE inventory ADD COLUMN IF NOT EXISTS unit_cost DECIMAL(10,2);
ALTER TABLE inventory ADD COLUMN IF NOT EXISTS total_cost DECIMAL(12,2);
ALTER TABLE inventory ADD COLUMN IF NOT EXISTS min_stock_level DECIMAL(10,2);
ALTER TABLE inventory ADD COLUMN IF NOT EXISTS max_stock_level DECIMAL(10,2);
ALTER TABLE inventory ADD COLUMN IF NOT EXISTS reorder_point DECIMAL(10,2);

CREATE INDEX IF NOT EXISTS idx_inventory_batch ON inventory(batch_number) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_inventory_expiry ON inventory(expiry_date) WHERE expiry_date IS NOT NULL AND deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_inventory_location ON inventory(location) WHERE deleted_at IS NULL;

-- ============================================================================
-- 3. INVENTORY BATCHES TABLE (lot/batch tracking with expiry)
-- ============================================================================

CREATE TABLE IF NOT EXISTS inventory_batches (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  inventory_id     UUID NOT NULL REFERENCES inventory(id) ON DELETE CASCADE,
  store_id         UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  product_id       UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  batch_number     TEXT NOT NULL,
  quantity         DECIMAL(10,2) NOT NULL DEFAULT 0,
  unit             TEXT NOT NULL DEFAULT 'unit',
  unit_cost        DECIMAL(10,2),
  total_cost       DECIMAL(12,2),
  manufactured_date DATE,
  expiry_date      DATE,
  received_date    DATE NOT NULL DEFAULT CURRENT_DATE,
  supplier_id      UUID REFERENCES suppliers(id) ON DELETE SET NULL,
  supplier_order_id UUID REFERENCES supplier_orders(id) ON DELETE SET NULL,
  notes            TEXT,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at       TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_inventory_batches_inventory ON inventory_batches(inventory_id) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_inventory_batches_batch ON inventory_batches(batch_number);
CREATE INDEX IF NOT EXISTS idx_inventory_batches_expiry ON inventory_batches(expiry_date) WHERE expiry_date IS NOT NULL AND deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_inventory_batches_supplier ON inventory_batches(supplier_id);

-- ============================================================================
-- 4. INVENTORY TRANSFERS TABLE
-- ============================================================================

-- 4.1 ── Transfer status enum ───────────────────────────────────────────────
DO $$ BEGIN
  CREATE TYPE transfer_status AS ENUM ('draft', 'pending', 'approved', 'in_transit', 'completed', 'cancelled');
EXCEPTION WHEN duplicate_object THEN null;
END $$;

-- 4.2 ── Transfers parent table ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS inventory_transfers (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  transfer_number TEXT,
  from_store_id   UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  to_store_id     UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  status          transfer_status NOT NULL DEFAULT 'draft',
  total_items     INTEGER NOT NULL DEFAULT 0,
  total_quantity  DECIMAL(10,2) NOT NULL DEFAULT 0,
  notes           TEXT,
  requested_by    UUID REFERENCES auth.users(id),
  approved_by     UUID REFERENCES auth.users(id),
  approved_at     TIMESTAMPTZ,
  completed_at    TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at      TIMESTAMPTZ,

  CONSTRAINT ck_transfer_different_stores CHECK (from_store_id != to_store_id)
);

CREATE INDEX IF NOT EXISTS idx_inventory_transfers_from ON inventory_transfers(from_store_id) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_inventory_transfers_to ON inventory_transfers(to_store_id) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_inventory_transfers_status ON inventory_transfers(status) WHERE deleted_at IS NULL;

-- 4.3 ── Transfer items table ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS inventory_transfer_items (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  transfer_id  UUID NOT NULL REFERENCES inventory_transfers(id) ON DELETE CASCADE,
  inventory_id UUID REFERENCES inventory(id) ON DELETE SET NULL,
  product_id   UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  variant_id   UUID REFERENCES product_variants(id) ON DELETE SET NULL,
  batch_number TEXT,
  quantity     DECIMAL(10,2) NOT NULL,
  unit         TEXT NOT NULL DEFAULT 'unit',
  unit_cost    DECIMAL(10,2),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),

  CONSTRAINT ck_transfer_item_quantity_positive CHECK (quantity > 0)
);

CREATE INDEX IF NOT EXISTS idx_transfer_items_transfer ON inventory_transfer_items(transfer_id);
CREATE INDEX IF NOT EXISTS idx_transfer_items_product ON inventory_transfer_items(product_id);

-- ============================================================================
-- 5. INVENTORY STOCK COUNTS (periodic audit)
-- ============================================================================

-- 5.1 ── Counts parent table ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS inventory_counts (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id    UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  count_date  DATE NOT NULL DEFAULT CURRENT_DATE,
  status      TEXT NOT NULL DEFAULT 'draft',
  notes       TEXT,
  counted_by  UUID REFERENCES auth.users(id),
  verified_by UUID REFERENCES auth.users(id),
  verified_at TIMESTAMPTZ,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_inventory_counts_store ON inventory_counts(store_id);
CREATE INDEX IF NOT EXISTS idx_inventory_counts_date ON inventory_counts(count_date DESC);
CREATE INDEX IF NOT EXISTS idx_inventory_counts_status ON inventory_counts(status);

-- 5.2 ── Count items table ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS inventory_count_items (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  count_id           UUID NOT NULL REFERENCES inventory_counts(id) ON DELETE CASCADE,
  inventory_id       UUID NOT NULL REFERENCES inventory(id) ON DELETE CASCADE,
  product_id         UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  variant_id         UUID REFERENCES product_variants(id) ON DELETE SET NULL,
  expected_quantity  DECIMAL(10,2) NOT NULL,
  counted_quantity   DECIMAL(10,2) NOT NULL,
  variance           DECIMAL(10,2) GENERATED ALWAYS AS (counted_quantity - expected_quantity) STORED,
  notes              TEXT,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT now(),

  CONSTRAINT ck_count_quantity_non_negative CHECK (counted_quantity >= 0)
);

CREATE INDEX IF NOT EXISTS idx_count_items_count ON inventory_count_items(count_id);
CREATE INDEX IF NOT EXISTS idx_count_items_inventory ON inventory_count_items(inventory_id);

-- ============================================================================
-- 6. CLOSING STOCK SNAPSHOTS
-- ============================================================================

CREATE TABLE IF NOT EXISTS inventory_closing_stock (
  id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id               UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  product_id             UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  variant_id             UUID REFERENCES product_variants(id) ON DELETE SET NULL,
  snapshot_date          DATE NOT NULL,
  opening_quantity       DECIMAL(10,2) NOT NULL DEFAULT 0,
  quantity_received      DECIMAL(10,2) NOT NULL DEFAULT 0,
  quantity_sold          DECIMAL(10,2) NOT NULL DEFAULT 0,
  quantity_transferred_in  DECIMAL(10,2) NOT NULL DEFAULT 0,
  quantity_transferred_out DECIMAL(10,2) NOT NULL DEFAULT 0,
  quantity_adjusted      DECIMAL(10,2) NOT NULL DEFAULT 0,
  quantity_wasted        DECIMAL(10,2) NOT NULL DEFAULT 0,
  closing_quantity       DECIMAL(10,2) NOT NULL DEFAULT 0,
  unit_cost              DECIMAL(10,2),
  total_value            DECIMAL(12,2),
  created_at             TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_closing_stock_store ON inventory_closing_stock(store_id);
CREATE INDEX IF NOT EXISTS idx_closing_stock_date ON inventory_closing_stock(snapshot_date DESC);
CREATE UNIQUE INDEX IF NOT EXISTS uq_closing_stock_date ON inventory_closing_stock (
  store_id,
  product_id,
  COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid),
  snapshot_date
);

-- ============================================================================
-- 7. AUTO-GENERATE TRANSFER NUMBER TRIGGER
-- ============================================================================

CREATE SEQUENCE IF NOT EXISTS seq_transfer_number START 1000;

CREATE OR REPLACE FUNCTION fn_set_transfer_number()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.transfer_number IS NULL THEN
    NEW.transfer_number := 'TFR-' || TO_CHAR(NOW(), 'YY') || '-' || LPAD(NEXTVAL('seq_transfer_number')::TEXT, 5, '0');
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_inventory_transfers_number ON inventory_transfers;
CREATE TRIGGER trg_inventory_transfers_number
  BEFORE INSERT ON inventory_transfers FOR EACH ROW
  EXECUTE FUNCTION fn_set_transfer_number();

-- ============================================================================
-- 8. UPDATED-AT TRIGGERS FOR NEW TABLES
-- ============================================================================

-- 8.1 ── inventory_batches ──────────────────────────────────────────────────
DROP TRIGGER IF EXISTS trg_inventory_batches_before_update ON inventory_batches;
CREATE TRIGGER trg_inventory_batches_before_update
  BEFORE UPDATE ON inventory_batches FOR EACH ROW EXECUTE FUNCTION fn_update_updated_at();

-- 8.2 ── inventory_transfers ────────────────────────────────────────────────
DROP TRIGGER IF EXISTS trg_inventory_transfers_before_update ON inventory_transfers;
CREATE TRIGGER trg_inventory_transfers_before_update
  BEFORE UPDATE ON inventory_transfers FOR EACH ROW EXECUTE FUNCTION fn_update_updated_at();

-- 8.3 ── inventory_counts ───────────────────────────────────────────────────
DROP TRIGGER IF EXISTS trg_inventory_counts_before_update ON inventory_counts;
CREATE TRIGGER trg_inventory_counts_before_update
  BEFORE UPDATE ON inventory_counts FOR EACH ROW EXECUTE FUNCTION fn_update_updated_at();

-- ============================================================================
-- 9. ROW LEVEL SECURITY — INVENTORY BATCHES
-- ============================================================================

ALTER TABLE public.inventory_batches ENABLE ROW LEVEL SECURITY;

-- 9.1 ── All authenticated can read ─────────────────────────────────────────
DROP POLICY IF EXISTS inventory_batches_select ON public.inventory_batches;
CREATE POLICY inventory_batches_select ON public.inventory_batches FOR SELECT
USING (auth.uid() IS NOT NULL);

-- 9.2 ── Manager+ can insert ───────────────────────────────────────────────
DROP POLICY IF EXISTS inventory_batches_insert ON public.inventory_batches;
CREATE POLICY inventory_batches_insert ON public.inventory_batches FOR INSERT
WITH CHECK (authorize_role('manager'));

-- 9.3 ── Manager+ can update ───────────────────────────────────────────────
DROP POLICY IF EXISTS inventory_batches_update ON public.inventory_batches;
CREATE POLICY inventory_batches_update ON public.inventory_batches FOR UPDATE
USING (authorize_role('manager'))
WITH CHECK (authorize_role('manager'));

-- 9.4 ── Admin can delete ───────────────────────────────────────────────────
DROP POLICY IF EXISTS inventory_batches_delete ON public.inventory_batches;
CREATE POLICY inventory_batches_delete ON public.inventory_batches FOR DELETE
USING (authorize_role('admin'));

-- ============================================================================
-- 10. ROW LEVEL SECURITY — INVENTORY TRANSFERS
-- ============================================================================

ALTER TABLE public.inventory_transfers ENABLE ROW LEVEL SECURITY;

-- 10.1 ── All authenticated can read ────────────────────────────────────────
DROP POLICY IF EXISTS inventory_transfers_select ON public.inventory_transfers;
CREATE POLICY inventory_transfers_select ON public.inventory_transfers FOR SELECT
USING (auth.uid() IS NOT NULL);

-- 10.2 ── Manager+ can insert ──────────────────────────────────────────────
DROP POLICY IF EXISTS inventory_transfers_insert ON public.inventory_transfers;
CREATE POLICY inventory_transfers_insert ON public.inventory_transfers FOR INSERT
WITH CHECK (authorize_role('manager'));

-- 10.3 ── Manager+ can update ──────────────────────────────────────────────
DROP POLICY IF EXISTS inventory_transfers_update ON public.inventory_transfers;
CREATE POLICY inventory_transfers_update ON public.inventory_transfers FOR UPDATE
USING (authorize_role('manager'))
WITH CHECK (authorize_role('manager'));

-- 10.4 ── Admin can delete ─────────────────────────────────────────────────
DROP POLICY IF EXISTS inventory_transfers_delete ON public.inventory_transfers;
CREATE POLICY inventory_transfers_delete ON public.inventory_transfers FOR DELETE
USING (authorize_role('admin'));

-- ============================================================================
-- 11. ROW LEVEL SECURITY — INVENTORY TRANSFER ITEMS
-- ============================================================================

ALTER TABLE public.inventory_transfer_items ENABLE ROW LEVEL SECURITY;

-- 11.1 ── All authenticated can read ────────────────────────────────────────
DROP POLICY IF EXISTS transfer_items_select ON public.inventory_transfer_items;
CREATE POLICY transfer_items_select ON public.inventory_transfer_items FOR SELECT
USING (auth.uid() IS NOT NULL);

-- 11.2 ── Manager+ can insert ──────────────────────────────────────────────
DROP POLICY IF EXISTS transfer_items_insert ON public.inventory_transfer_items;
CREATE POLICY transfer_items_insert ON public.inventory_transfer_items FOR INSERT
WITH CHECK (authorize_role('manager'));

-- 11.3 ── Admin can delete ─────────────────────────────────────────────────
DROP POLICY IF EXISTS transfer_items_delete ON public.inventory_transfer_items;
CREATE POLICY transfer_items_delete ON public.inventory_transfer_items FOR DELETE
USING (authorize_role('admin'));

-- ============================================================================
-- 12. ROW LEVEL SECURITY — INVENTORY COUNTS
-- ============================================================================

ALTER TABLE public.inventory_counts ENABLE ROW LEVEL SECURITY;

-- 12.1 ── All authenticated can read ────────────────────────────────────────
DROP POLICY IF EXISTS inventory_counts_select ON public.inventory_counts;
CREATE POLICY inventory_counts_select ON public.inventory_counts FOR SELECT
USING (auth.uid() IS NOT NULL);

-- 12.2 ── Manager+ can insert ──────────────────────────────────────────────
DROP POLICY IF EXISTS inventory_counts_insert ON public.inventory_counts;
CREATE POLICY inventory_counts_insert ON public.inventory_counts FOR INSERT
WITH CHECK (authorize_role('manager'));

-- 12.3 ── Manager+ can update ──────────────────────────────────────────────
DROP POLICY IF EXISTS inventory_counts_update ON public.inventory_counts;
CREATE POLICY inventory_counts_update ON public.inventory_counts FOR UPDATE
USING (authorize_role('manager'))
WITH CHECK (authorize_role('manager'));

-- 12.4 ── Admin can delete ─────────────────────────────────────────────────
DROP POLICY IF EXISTS inventory_counts_delete ON public.inventory_counts;
CREATE POLICY inventory_counts_delete ON public.inventory_counts FOR DELETE
USING (authorize_role('admin'));

-- ============================================================================
-- 13. ROW LEVEL SECURITY — INVENTORY COUNT ITEMS
-- ============================================================================

ALTER TABLE public.inventory_count_items ENABLE ROW LEVEL SECURITY;

-- 13.1 ── All authenticated can read ────────────────────────────────────────
DROP POLICY IF EXISTS count_items_select ON public.inventory_count_items;
CREATE POLICY count_items_select ON public.inventory_count_items FOR SELECT
USING (auth.uid() IS NOT NULL);

-- 13.2 ── Manager+ can insert ──────────────────────────────────────────────
DROP POLICY IF EXISTS count_items_insert ON public.inventory_count_items;
CREATE POLICY count_items_insert ON public.inventory_count_items FOR INSERT
WITH CHECK (authorize_role('manager'));

-- 13.3 ── Manager+ can update ──────────────────────────────────────────────
DROP POLICY IF EXISTS count_items_update ON public.inventory_count_items;
CREATE POLICY count_items_update ON public.inventory_count_items FOR UPDATE
USING (authorize_role('manager'))
WITH CHECK (authorize_role('manager'));

-- ============================================================================
-- 14. ROW LEVEL SECURITY — INVENTORY CLOSING STOCK
-- ============================================================================

ALTER TABLE public.inventory_closing_stock ENABLE ROW LEVEL SECURITY;

-- 14.1 ── All authenticated can read ────────────────────────────────────────
DROP POLICY IF EXISTS closing_stock_select ON public.inventory_closing_stock;
CREATE POLICY closing_stock_select ON public.inventory_closing_stock FOR SELECT
USING (auth.uid() IS NOT NULL);

-- 14.2 ── Manager+ can insert ──────────────────────────────────────────────
DROP POLICY IF EXISTS closing_stock_insert ON public.inventory_closing_stock;
CREATE POLICY closing_stock_insert ON public.inventory_closing_stock FOR INSERT
WITH CHECK (authorize_role('manager'));
