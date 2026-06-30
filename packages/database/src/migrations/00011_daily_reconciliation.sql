-- Migration: 00011_daily_reconciliation
-- Description: Daily reconciliation — stock, cash, variance tracking, health scoring, root cause analysis
-- Idempotent: Uses IF NOT EXISTS / DROP IF EXISTS / CREATE OR REPLACE throughout

-- ============================================================================
-- 1. ENUMS
-- ============================================================================

DO $$ BEGIN
  CREATE TYPE reconciliation_status AS ENUM ('draft', 'completed', 'verified');
EXCEPTION WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE analysis_status AS ENUM ('open', 'resolved');
EXCEPTION WHEN duplicate_object THEN null;
END $$;

-- ============================================================================
-- 2. TABLES
-- ============================================================================

-- 2.1. Daily Reconciliation (main table)
CREATE TABLE IF NOT EXISTS daily_reconciliation (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id              UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  reconciliation_date   DATE NOT NULL DEFAULT CURRENT_DATE,
  status                reconciliation_status NOT NULL DEFAULT 'draft',

  -- Stock summary (value in rupees)
  opening_stock_value   DECIMAL(12,2) NOT NULL DEFAULT 0,
  received_value        DECIMAL(12,2) NOT NULL DEFAULT 0,
  sales_value           DECIMAL(12,2) NOT NULL DEFAULT 0,
  transfer_out_value    DECIMAL(12,2) NOT NULL DEFAULT 0,
  transfer_in_value     DECIMAL(12,2) NOT NULL DEFAULT 0,
  waste_value           DECIMAL(12,2) NOT NULL DEFAULT 0,
  staff_consumption_value DECIMAL(12,2) NOT NULL DEFAULT 0,
  free_items_value      DECIMAL(12,2) NOT NULL DEFAULT 0,
  expected_closing_value DECIMAL(12,2) NOT NULL DEFAULT 0,
  actual_closing_value  DECIMAL(12,2) NOT NULL DEFAULT 0,
  stock_variance        DECIMAL(12,2) NOT NULL DEFAULT 0,

  -- Cash summary
  cash_expected         DECIMAL(12,2) NOT NULL DEFAULT 0,
  cash_actual           DECIMAL(12,2) NOT NULL DEFAULT 0,
  cash_variance         DECIMAL(12,2) NOT NULL DEFAULT 0,

  -- Health score (0-100)
  health_score          DECIMAL(5,2) NOT NULL DEFAULT 100,

  -- Metadata
  notes                 TEXT,
  reconciled_at         TIMESTAMPTZ,
  verified_at           TIMESTAMPTZ,
  verified_by           UUID REFERENCES auth.users(id),
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by            UUID REFERENCES auth.users(id),
  updated_by            UUID REFERENCES auth.users(id),
  deleted_at            TIMESTAMPTZ,

  CONSTRAINT uq_store_daily_reconciliation UNIQUE (store_id, reconciliation_date)
);

-- 2.2. Reconciliation Stock Items (per-product detail)
CREATE TABLE IF NOT EXISTS reconciliation_stock_items (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reconciliation_id   UUID NOT NULL REFERENCES daily_reconciliation(id) ON DELETE CASCADE,
  product_id          UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  product_name        TEXT,
  sku                 TEXT,
  unit                TEXT NOT NULL DEFAULT 'unit',

  opening_stock       DECIMAL(12,3) NOT NULL DEFAULT 0,
  received            DECIMAL(12,3) NOT NULL DEFAULT 0,
  sold                DECIMAL(12,3) NOT NULL DEFAULT 0,
  transferred         DECIMAL(12,3) NOT NULL DEFAULT 0,
  wasted              DECIMAL(12,3) NOT NULL DEFAULT 0,
  staff_consumed      DECIMAL(12,3) NOT NULL DEFAULT 0,
  free_items          DECIMAL(12,3) NOT NULL DEFAULT 0,

  expected_closing    DECIMAL(12,3) NOT NULL DEFAULT 0,
  actual_closing      DECIMAL(12,3) NOT NULL DEFAULT 0,
  variance            DECIMAL(12,3) NOT NULL DEFAULT 0,
  unit_cost           DECIMAL(12,2) DEFAULT 0,

  notes               TEXT,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),

  CONSTRAINT uq_reconciliation_product UNIQUE (reconciliation_id, product_id)
);

-- 2.3. Waste Details
CREATE TABLE IF NOT EXISTS reconciliation_waste (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reconciliation_id   UUID NOT NULL REFERENCES daily_reconciliation(id) ON DELETE CASCADE,
  product_id          UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  quantity            DECIMAL(12,3) NOT NULL,
  unit                TEXT NOT NULL DEFAULT 'unit',
  reason              TEXT NOT NULL,
  notes               TEXT,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by          UUID REFERENCES auth.users(id)
);

-- 2.4. Staff Consumption
CREATE TABLE IF NOT EXISTS reconciliation_consumption (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reconciliation_id   UUID NOT NULL REFERENCES daily_reconciliation(id) ON DELETE CASCADE,
  product_id          UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  quantity            DECIMAL(12,3) NOT NULL,
  unit                TEXT NOT NULL DEFAULT 'unit',
  consumed_by         TEXT,
  notes               TEXT,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by          UUID REFERENCES auth.users(id)
);

-- 2.5. Free Items
CREATE TABLE IF NOT EXISTS reconciliation_freebies (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reconciliation_id   UUID NOT NULL REFERENCES daily_reconciliation(id) ON DELETE CASCADE,
  product_id          UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  quantity            DECIMAL(12,3) NOT NULL,
  unit                TEXT NOT NULL DEFAULT 'unit',
  reason              TEXT,
  notes               TEXT,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by          UUID REFERENCES auth.users(id)
);

-- 2.6. Cash Breakdown
CREATE TABLE IF NOT EXISTS reconciliation_cash (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reconciliation_id   UUID NOT NULL REFERENCES daily_reconciliation(id) ON DELETE CASCADE UNIQUE,
  denominations       JSONB DEFAULT '{}',
  cash_total          DECIMAL(12,2) NOT NULL DEFAULT 0,
  card_total          DECIMAL(12,2) NOT NULL DEFAULT 0,
  upi_total           DECIMAL(12,2) NOT NULL DEFAULT 0,
  total_collections   DECIMAL(12,2) NOT NULL DEFAULT 0,
  notes               TEXT,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by          UUID REFERENCES auth.users(id)
);

-- 2.7. Root Cause Analysis
CREATE TABLE IF NOT EXISTS root_cause_analyses (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reconciliation_id   UUID NOT NULL REFERENCES daily_reconciliation(id) ON DELETE CASCADE,
  category            TEXT NOT NULL,
  issue_description   TEXT NOT NULL,
  root_cause          TEXT,
  impact_amount       DECIMAL(12,2) NOT NULL DEFAULT 0,
  action_taken        TEXT,
  action_owner        TEXT,
  status              analysis_status NOT NULL DEFAULT 'open',
  resolution_date     TIMESTAMPTZ,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by          UUID REFERENCES auth.users(id),
  updated_by          UUID REFERENCES auth.users(id)
);

-- 2.8. Health Score Log (historical tracking)
CREATE TABLE IF NOT EXISTS health_score_log (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id            UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  reconciliation_id   UUID REFERENCES daily_reconciliation(id) ON DELETE SET NULL,
  reconciliation_date DATE NOT NULL,
  health_score        DECIMAL(5,2) NOT NULL,
  stock_variance_pct  DECIMAL(6,2) DEFAULT 0,
  cash_variance_pct   DECIMAL(6,2) DEFAULT 0,
  waste_pct           DECIMAL(6,2) DEFAULT 0,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================================
-- 3. INDEXES
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_recon_store_date ON daily_reconciliation(store_id, reconciliation_date DESC);
CREATE INDEX IF NOT EXISTS idx_recon_status ON daily_reconciliation(status);
CREATE INDEX IF NOT EXISTS idx_recon_date ON daily_reconciliation(reconciliation_date DESC);
CREATE INDEX IF NOT EXISTS idx_recon_deleted ON daily_reconciliation(deleted_at) WHERE deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_recon_items_recon ON reconciliation_stock_items(reconciliation_id);
CREATE INDEX IF NOT EXISTS idx_recon_items_product ON reconciliation_stock_items(product_id);

CREATE INDEX IF NOT EXISTS idx_recon_waste_recon ON reconciliation_waste(reconciliation_id);
CREATE INDEX IF NOT EXISTS idx_recon_consumption_recon ON reconciliation_consumption(reconciliation_id);
CREATE INDEX IF NOT EXISTS idx_recon_freebies_recon ON reconciliation_freebies(reconciliation_id);

CREATE INDEX IF NOT EXISTS idx_root_cause_recon ON root_cause_analyses(reconciliation_id);
CREATE INDEX IF NOT EXISTS idx_root_cause_category ON root_cause_analyses(category);
CREATE INDEX IF NOT EXISTS idx_root_cause_status ON root_cause_analyses(status);

CREATE INDEX IF NOT EXISTS idx_health_score_store ON health_score_log(store_id, reconciliation_date DESC);

-- ============================================================================
-- 4. COMPUTED COLUMN FUNCTION (expected_closing_value)
-- ============================================================================

CREATE OR REPLACE FUNCTION fn_calculate_expected_closing()
RETURNS TRIGGER AS $$
BEGIN
  NEW.expected_closing_value := NEW.opening_stock_value + NEW.received_value + NEW.transfer_in_value
    - NEW.sales_value - NEW.transfer_out_value - NEW.waste_value
    - NEW.staff_consumption_value - NEW.free_items_value;
  NEW.stock_variance := NEW.expected_closing_value - NEW.actual_closing_value;
  NEW.cash_variance := NEW.cash_expected - NEW.cash_actual;

  -- Health score calculation
  DECLARE
    v_stock_var_pct DECIMAL(6,2);
    v_cash_var_pct DECIMAL(6,2);
    v_waste_pct DECIMAL(6,2);
    v_score DECIMAL(5,2) := 0;
  BEGIN
    v_stock_var_pct := CASE WHEN NEW.expected_closing_value > 0
      THEN ABS(NEW.stock_variance) / NULLIF(NEW.expected_closing_value, 0) * 100 ELSE 0 END;
    v_cash_var_pct := CASE WHEN NEW.cash_expected > 0
      THEN ABS(NEW.cash_variance) / NULLIF(NEW.cash_expected, 0) * 100 ELSE 0 END;
    v_waste_pct := CASE WHEN NEW.sales_value > 0
      THEN NEW.waste_value / NULLIF(NEW.sales_value, 0) * 100 ELSE 0 END;

    -- Stock score (max 40)
    IF v_stock_var_pct <= 0.5 THEN v_score := v_score + 40;
    ELSIF v_stock_var_pct <= 1 THEN v_score := v_score + 30;
    ELSIF v_stock_var_pct <= 2 THEN v_score := v_score + 20;
    ELSIF v_stock_var_pct <= 5 THEN v_score := v_score + 10;
    END IF;

    -- Cash score (max 30)
    IF v_cash_var_pct <= 0.5 THEN v_score := v_score + 30;
    ELSIF v_cash_var_pct <= 1 THEN v_score := v_score + 20;
    ELSIF v_cash_var_pct <= 2 THEN v_score := v_score + 10;
    END IF;

    -- Waste score (max 20)
    IF v_waste_pct <= 1 THEN v_score := v_score + 20;
    ELSIF v_waste_pct <= 3 THEN v_score := v_score + 15;
    ELSIF v_waste_pct <= 5 THEN v_score := v_score + 10;
    ELSIF v_waste_pct <= 10 THEN v_score := v_score + 5;
    END IF;

    -- Timeliness score (max 10): assume 10, ideally check reconciled_at vs closed_at
    IF NEW.status = 'verified' OR NEW.status = 'completed' THEN v_score := v_score + 10; END IF;

    NEW.health_score := v_score;
  END;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_recon_before_upsert ON daily_reconciliation;
CREATE TRIGGER trg_recon_before_upsert
  BEFORE INSERT OR UPDATE ON daily_reconciliation FOR EACH ROW
  EXECUTE FUNCTION fn_calculate_expected_closing();

-- ============================================================================
-- 5. UPDATED AT TRIGGERS
-- ============================================================================

DROP TRIGGER IF EXISTS trg_daily_recon_before_update ON daily_reconciliation;
CREATE TRIGGER trg_daily_recon_before_update
  BEFORE UPDATE ON daily_reconciliation FOR EACH ROW
  EXECUTE FUNCTION fn_update_updated_at();

DROP TRIGGER IF EXISTS trg_root_cause_before_update ON root_cause_analyses;
CREATE TRIGGER trg_root_cause_before_update
  BEFORE UPDATE ON root_cause_analyses FOR EACH ROW
  EXECUTE FUNCTION fn_update_updated_at();

-- ============================================================================
-- 6. ROW LEVEL SECURITY
-- ============================================================================

ALTER TABLE daily_reconciliation ENABLE ROW LEVEL SECURITY;
ALTER TABLE reconciliation_stock_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE reconciliation_waste ENABLE ROW LEVEL SECURITY;
ALTER TABLE reconciliation_consumption ENABLE ROW LEVEL SECURITY;
ALTER TABLE reconciliation_freebies ENABLE ROW LEVEL SECURITY;
ALTER TABLE reconciliation_cash ENABLE ROW LEVEL SECURITY;
ALTER TABLE root_cause_analyses ENABLE ROW LEVEL SECURITY;
ALTER TABLE health_score_log ENABLE ROW LEVEL SECURITY;

-- Daily Reconciliation
DROP POLICY IF EXISTS recon_select ON daily_reconciliation;
CREATE POLICY recon_select ON daily_reconciliation FOR SELECT
  USING (auth.uid() IS NOT NULL AND deleted_at IS NULL);

DROP POLICY IF EXISTS recon_insert ON daily_reconciliation;
CREATE POLICY recon_insert ON daily_reconciliation FOR INSERT
  WITH CHECK (authorize_role('manager'));

DROP POLICY IF EXISTS recon_update ON daily_reconciliation;
CREATE POLICY recon_update ON daily_reconciliation FOR UPDATE
  USING (authorize_role('manager'))
  WITH CHECK (authorize_role('manager'));

DROP POLICY IF EXISTS recon_delete ON daily_reconciliation;
CREATE POLICY recon_delete ON daily_reconciliation FOR DELETE
  USING (authorize_role('admin'));

-- Stock Items
DROP POLICY IF EXISTS recon_items_select ON reconciliation_stock_items;
CREATE POLICY recon_items_select ON reconciliation_stock_items FOR SELECT
  USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS recon_items_insert ON reconciliation_stock_items;
CREATE POLICY recon_items_insert ON reconciliation_stock_items FOR INSERT
  WITH CHECK (authorize_role('manager'));

DROP POLICY IF EXISTS recon_items_update ON reconciliation_stock_items;
CREATE POLICY recon_items_update ON reconciliation_stock_items FOR UPDATE
  USING (authorize_role('manager'))
  WITH CHECK (authorize_role('manager'));

DROP POLICY IF EXISTS recon_items_delete ON reconciliation_stock_items;
CREATE POLICY recon_items_delete ON reconciliation_stock_items FOR DELETE
  USING (authorize_role('manager'));

-- Waste
DROP POLICY IF EXISTS waste_select ON reconciliation_waste;
CREATE POLICY waste_select ON reconciliation_waste FOR SELECT
  USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS waste_insert ON reconciliation_waste;
CREATE POLICY waste_insert ON reconciliation_waste FOR INSERT
  WITH CHECK (authorize_role('manager'));

-- Consumption
DROP POLICY IF EXISTS consumption_select ON reconciliation_consumption;
CREATE POLICY consumption_select ON reconciliation_consumption FOR SELECT
  USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS consumption_insert ON reconciliation_consumption;
CREATE POLICY consumption_insert ON reconciliation_consumption FOR INSERT
  WITH CHECK (authorize_role('manager'));

-- Freebies
DROP POLICY IF EXISTS freebies_select ON reconciliation_freebies;
CREATE POLICY freebies_select ON reconciliation_freebies FOR SELECT
  USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS freebies_insert ON reconciliation_freebies;
CREATE POLICY freebies_insert ON reconciliation_freebies FOR INSERT
  WITH CHECK (authorize_role('manager'));

-- Cash
DROP POLICY IF EXISTS recon_cash_select ON reconciliation_cash;
CREATE POLICY recon_cash_select ON reconciliation_cash FOR SELECT
  USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS recon_cash_insert ON reconciliation_cash;
CREATE POLICY recon_cash_insert ON reconciliation_cash FOR INSERT
  WITH CHECK (authorize_role('manager'));

DROP POLICY IF EXISTS recon_cash_update ON reconciliation_cash;
CREATE POLICY recon_cash_update ON reconciliation_cash FOR UPDATE
  USING (authorize_role('manager'))
  WITH CHECK (authorize_role('manager'));

-- Root Cause Analysis
DROP POLICY IF EXISTS rca_select ON root_cause_analyses;
CREATE POLICY rca_select ON root_cause_analyses FOR SELECT
  USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS rca_insert ON root_cause_analyses;
CREATE POLICY rca_insert ON root_cause_analyses FOR INSERT
  WITH CHECK (authorize_role('manager'));

DROP POLICY IF EXISTS rca_update ON root_cause_analyses;
CREATE POLICY rca_update ON root_cause_analyses FOR UPDATE
  USING (authorize_role('manager'))
  WITH CHECK (authorize_role('manager'));

-- Health Score Log (read-only for most users)
DROP POLICY IF EXISTS health_score_select ON health_score_log;
CREATE POLICY health_score_select ON health_score_log FOR SELECT
  USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS health_score_insert ON health_score_log;
CREATE POLICY health_score_insert ON health_score_log FOR INSERT
  WITH CHECK (authorize_role('manager'));
