-- Migration: 00009_production_enhancement
-- Description: Production module — recipes, ingredients, production batches, costs, variances, dispatches
-- Idempotent: Uses IF NOT EXISTS / DROP IF EXISTS / CREATE OR REPLACE throughout

-- ============================================================================
-- 1. ENUMS
-- ============================================================================

DO $$ BEGIN
  CREATE TYPE production_status AS ENUM ('planned', 'in_progress', 'completed', 'cancelled');
EXCEPTION WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE dispatch_status AS ENUM ('pending', 'dispatched', 'in_transit', 'delivered', 'cancelled');
EXCEPTION WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE receipt_status AS ENUM ('received', 'partially_received', 'damaged');
EXCEPTION WHEN duplicate_object THEN null;
END $$;

-- ─────────────────────────────────────────────────────────────────────────────
-- 2. SEQUENCES
-- ─────────────────────────────────────────────────────────────────────────────

CREATE SEQUENCE IF NOT EXISTS seq_recipe_code START 1 INCREMENT 1;
CREATE SEQUENCE IF NOT EXISTS seq_batch_number START 1 INCREMENT 1;
CREATE SEQUENCE IF NOT EXISTS seq_dispatch_number START 1 INCREMENT 1;

-- ============================================================================
-- 3. TABLES
-- ============================================================================

-- 3.1. Recipes
CREATE TABLE IF NOT EXISTS recipes (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name            TEXT NOT NULL,
  recipe_code     TEXT,
  product_id      UUID REFERENCES products(id) ON DELETE SET NULL,
  description     TEXT,
  yield_quantity  DECIMAL(10,3) NOT NULL DEFAULT 1,
  yield_unit      TEXT NOT NULL DEFAULT 'unit',
  instructions    TEXT,
  prep_time       INT,
  cook_time       INT,
  is_active       BOOLEAN NOT NULL DEFAULT true,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by      UUID REFERENCES auth.users(id),
  updated_by      UUID REFERENCES auth.users(id),
  deleted_at      TIMESTAMPTZ
);

-- 3.2. Ingredients
CREATE TABLE IF NOT EXISTS ingredients (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id  UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name             TEXT NOT NULL,
  sku              TEXT,
  category         TEXT,
  unit             TEXT NOT NULL,
  cost_per_unit    DECIMAL(10,2) DEFAULT 0,
  stock_quantity   DECIMAL(10,3) DEFAULT 0,
  minimum_stock    DECIMAL(10,3) DEFAULT 0,
  description      TEXT,
  is_active        BOOLEAN NOT NULL DEFAULT true,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by       UUID REFERENCES auth.users(id),
  updated_by       UUID REFERENCES auth.users(id),
  deleted_at       TIMESTAMPTZ
);

-- 3.3. Recipe-Ingredient junction
CREATE TABLE IF NOT EXISTS recipe_ingredients (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recipe_id          UUID NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
  ingredient_id      UUID NOT NULL REFERENCES ingredients(id) ON DELETE CASCADE,
  quantity           DECIMAL(10,3) NOT NULL,
  unit               TEXT NOT NULL,
  wastage_percentage DECIMAL(5,2) DEFAULT 0,
  sort_order         INT DEFAULT 0,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT now(),

  CONSTRAINT uq_recipe_ingredient UNIQUE (recipe_id, ingredient_id)
);

-- 3.4. Production Batches
CREATE TABLE IF NOT EXISTS production_batches (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id        UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  recipe_id       UUID REFERENCES recipes(id) ON DELETE SET NULL,
  batch_number    TEXT NOT NULL,
  production_date DATE NOT NULL DEFAULT CURRENT_DATE,
  quantity        INT NOT NULL DEFAULT 0,
  yield_quantity  DECIMAL(10,3),
  yield_unit      TEXT,
  status          production_status NOT NULL DEFAULT 'planned',
  started_at      TIMESTAMPTZ,
  completed_at    TIMESTAMPTZ,
  notes           TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by      UUID REFERENCES auth.users(id),
  updated_by      UUID REFERENCES auth.users(id),
  deleted_at      TIMESTAMPTZ
);

-- 3.5. Batch Ingredients (actual usage)
CREATE TABLE IF NOT EXISTS batch_ingredients (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_id         UUID NOT NULL REFERENCES production_batches(id) ON DELETE CASCADE,
  ingredient_id    UUID NOT NULL REFERENCES ingredients(id) ON DELETE CASCADE,
  planned_quantity DECIMAL(10,3) NOT NULL DEFAULT 0,
  actual_quantity  DECIMAL(10,3) NOT NULL DEFAULT 0,
  unit             TEXT NOT NULL,
  cost_per_unit    DECIMAL(10,2) DEFAULT 0,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3.6. Production Costs
CREATE TABLE IF NOT EXISTS production_costs (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_id        UUID NOT NULL REFERENCES production_batches(id) ON DELETE CASCADE,
  ingredient_cost DECIMAL(12,2) DEFAULT 0,
  labor_cost      DECIMAL(12,2) DEFAULT 0,
  overhead_cost   DECIMAL(12,2) DEFAULT 0,
  total_cost      DECIMAL(12,2) DEFAULT 0,
  cost_per_unit   DECIMAL(10,2) DEFAULT 0,
  notes           TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by      UUID REFERENCES auth.users(id),
  updated_by      UUID REFERENCES auth.users(id),

  CONSTRAINT uq_production_costs_batch UNIQUE (batch_id)
);

-- 3.7. Production Variances
CREATE TABLE IF NOT EXISTS production_variances (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_id           UUID NOT NULL REFERENCES production_batches(id) ON DELETE CASCADE,
  variance_type      TEXT NOT NULL,
  expected_value     DECIMAL(12,2) NOT NULL DEFAULT 0,
  actual_value       DECIMAL(12,2) NOT NULL DEFAULT 0,
  variance_amount    DECIMAL(12,2) NOT NULL DEFAULT 0,
  variance_percentage DECIMAL(6,2) DEFAULT 0,
  reason             TEXT,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by         UUID REFERENCES auth.users(id)
);

-- 3.8. Dispatches
CREATE TABLE IF NOT EXISTS dispatches (
  id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id             UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  destination_store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  dispatch_number      TEXT NOT NULL,
  status               dispatch_status NOT NULL DEFAULT 'pending',
  dispatched_at        TIMESTAMPTZ,
  notes                TEXT,
  created_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by           UUID REFERENCES auth.users(id),
  updated_by           UUID REFERENCES auth.users(id),
  deleted_at           TIMESTAMPTZ,

  CONSTRAINT ck_dispatch_different_stores CHECK (store_id <> destination_store_id)
);

-- 3.9. Dispatch Items
CREATE TABLE IF NOT EXISTS dispatch_items (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  dispatch_id UUID NOT NULL REFERENCES dispatches(id) ON DELETE CASCADE,
  product_id  UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  batch_id    UUID REFERENCES production_batches(id) ON DELETE SET NULL,
  quantity    INT NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3.10. Dispatch Receipts
CREATE TABLE IF NOT EXISTS dispatch_receipts (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  dispatch_id UUID NOT NULL REFERENCES dispatches(id) ON DELETE CASCADE UNIQUE,
  received_by UUID REFERENCES auth.users(id),
  received_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  status      receipt_status NOT NULL DEFAULT 'received',
  notes       TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================================
-- 4. INDEXES
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_recipes_organization ON recipes(organization_id);
CREATE INDEX IF NOT EXISTS idx_recipes_product ON recipes(product_id);
CREATE INDEX IF NOT EXISTS idx_recipes_active ON recipes(is_active) WHERE deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_ingredients_organization ON ingredients(organization_id);
CREATE INDEX IF NOT EXISTS idx_ingredients_sku ON ingredients(sku) WHERE sku IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_ingredients_category ON ingredients(category);
CREATE INDEX IF NOT EXISTS idx_ingredients_active ON ingredients(is_active) WHERE deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_recipe_ingredients_recipe ON recipe_ingredients(recipe_id);
CREATE INDEX IF NOT EXISTS idx_recipe_ingredients_ingredient ON recipe_ingredients(ingredient_id);

CREATE INDEX IF NOT EXISTS idx_batches_store ON production_batches(store_id);
CREATE INDEX IF NOT EXISTS idx_batches_recipe ON production_batches(recipe_id);
CREATE INDEX IF NOT EXISTS idx_batches_status ON production_batches(status);
CREATE INDEX IF NOT EXISTS idx_batches_date ON production_batches(production_date DESC);
CREATE INDEX IF NOT EXISTS idx_batches_number ON production_batches(batch_number);

CREATE INDEX IF NOT EXISTS idx_batch_ingredients_batch ON batch_ingredients(batch_id);
CREATE INDEX IF NOT EXISTS idx_batch_ingredients_ingredient ON batch_ingredients(ingredient_id);

CREATE INDEX IF NOT EXISTS idx_costs_batch ON production_costs(batch_id);

CREATE INDEX IF NOT EXISTS idx_variances_batch ON production_variances(batch_id);
CREATE INDEX IF NOT EXISTS idx_variances_type ON production_variances(variance_type);

CREATE INDEX IF NOT EXISTS idx_dispatches_store ON dispatches(store_id);
CREATE INDEX IF NOT EXISTS idx_dispatches_destination ON dispatches(destination_store_id);
CREATE INDEX IF NOT EXISTS idx_dispatches_status ON dispatches(status);
CREATE INDEX IF NOT EXISTS idx_dispatches_number ON dispatches(dispatch_number);

CREATE INDEX IF NOT EXISTS idx_dispatch_items_dispatch ON dispatch_items(dispatch_id);
CREATE INDEX IF NOT EXISTS idx_dispatch_items_product ON dispatch_items(product_id);

CREATE INDEX IF NOT EXISTS idx_receipts_dispatch ON dispatch_receipts(dispatch_id);

-- ============================================================================
-- 5. TRIGGER FUNCTIONS
-- ============================================================================

-- 5.1. Auto-generate recipe code
CREATE OR REPLACE FUNCTION fn_set_recipe_code()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.recipe_code IS NULL THEN
    NEW.recipe_code := 'RCP-' || TO_CHAR(NOW(), 'YY') || '-' || LPAD(NEXTVAL('seq_recipe_code')::TEXT, 5, '0');
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_recipes_before_insert_code ON recipes;
CREATE TRIGGER trg_recipes_before_insert_code
  BEFORE INSERT ON recipes FOR EACH ROW
  EXECUTE FUNCTION fn_set_recipe_code();

-- 5.2. Auto-generate batch number
CREATE OR REPLACE FUNCTION fn_set_batch_number()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.batch_number IS NULL THEN
    NEW.batch_number := 'BCH-' || TO_CHAR(NOW(), 'YY') || '-' || LPAD(NEXTVAL('seq_batch_number')::TEXT, 5, '0');
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_batches_before_insert_code ON production_batches;
CREATE TRIGGER trg_batches_before_insert_code
  BEFORE INSERT ON production_batches FOR EACH ROW
  EXECUTE FUNCTION fn_set_batch_number();

-- 5.3. Auto-generate dispatch number
CREATE OR REPLACE FUNCTION fn_set_dispatch_number()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.dispatch_number IS NULL THEN
    NEW.dispatch_number := 'DSP-' || TO_CHAR(NOW(), 'YY') || '-' || LPAD(NEXTVAL('seq_dispatch_number')::TEXT, 5, '0');
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_dispatches_before_insert_code ON dispatches;
CREATE TRIGGER trg_dispatches_before_insert_code
  BEFORE INSERT ON dispatches FOR EACH ROW
  EXECUTE FUNCTION fn_set_dispatch_number();

-- 5.4. Updated_at triggers
CREATE OR REPLACE FUNCTION fn_recipes_before_update()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_recipes_before_update ON recipes;
CREATE TRIGGER trg_recipes_before_update
  BEFORE UPDATE ON recipes FOR EACH ROW
  EXECUTE FUNCTION fn_update_updated_at();

DROP TRIGGER IF EXISTS trg_ingredients_before_update ON ingredients;
CREATE TRIGGER trg_ingredients_before_update
  BEFORE UPDATE ON ingredients FOR EACH ROW
  EXECUTE FUNCTION fn_update_updated_at();

DROP TRIGGER IF EXISTS trg_production_batches_before_update ON production_batches;
CREATE TRIGGER trg_production_batches_before_update
  BEFORE UPDATE ON production_batches FOR EACH ROW
  EXECUTE FUNCTION fn_update_updated_at();

DROP TRIGGER IF EXISTS trg_production_costs_before_update ON production_costs;
CREATE TRIGGER trg_production_costs_before_update
  BEFORE UPDATE ON production_costs FOR EACH ROW
  EXECUTE FUNCTION fn_update_updated_at();

DROP TRIGGER IF EXISTS trg_dispatches_before_update ON dispatches;
CREATE TRIGGER trg_dispatches_before_update
  BEFORE UPDATE ON dispatches FOR EACH ROW
  EXECUTE FUNCTION fn_update_updated_at();

-- ============================================================================
-- 6. ROW LEVEL SECURITY
-- ============================================================================

ALTER TABLE recipes ENABLE ROW LEVEL SECURITY;
ALTER TABLE ingredients ENABLE ROW LEVEL SECURITY;
ALTER TABLE recipe_ingredients ENABLE ROW LEVEL SECURITY;
ALTER TABLE production_batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE batch_ingredients ENABLE ROW LEVEL SECURITY;
ALTER TABLE production_costs ENABLE ROW LEVEL SECURITY;
ALTER TABLE production_variances ENABLE ROW LEVEL SECURITY;
ALTER TABLE dispatches ENABLE ROW LEVEL SECURITY;
ALTER TABLE dispatch_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE dispatch_receipts ENABLE ROW LEVEL SECURITY;

-- Recipes
DROP POLICY IF EXISTS recipes_select ON recipes;
CREATE POLICY recipes_select ON recipes FOR SELECT
  USING (auth.uid() IS NOT NULL AND deleted_at IS NULL);

DROP POLICY IF EXISTS recipes_insert ON recipes;
CREATE POLICY recipes_insert ON recipes FOR INSERT
  WITH CHECK (authorize_role('manager'));

DROP POLICY IF EXISTS recipes_update ON recipes;
CREATE POLICY recipes_update ON recipes FOR UPDATE
  USING (authorize_role('manager'))
  WITH CHECK (authorize_role('manager'));

DROP POLICY IF EXISTS recipes_delete ON recipes;
CREATE POLICY recipes_delete ON recipes FOR DELETE
  USING (authorize_role('admin'));

-- Ingredients
DROP POLICY IF EXISTS ingredients_select ON ingredients;
CREATE POLICY ingredients_select ON ingredients FOR SELECT
  USING (auth.uid() IS NOT NULL AND deleted_at IS NULL);

DROP POLICY IF EXISTS ingredients_insert ON ingredients;
CREATE POLICY ingredients_insert ON ingredients FOR INSERT
  WITH CHECK (authorize_role('manager'));

DROP POLICY IF EXISTS ingredients_update ON ingredients;
CREATE POLICY ingredients_update ON ingredients FOR UPDATE
  USING (authorize_role('manager'))
  WITH CHECK (authorize_role('manager'));

DROP POLICY IF EXISTS ingredients_delete ON ingredients;
CREATE POLICY ingredients_delete ON ingredients FOR DELETE
  USING (authorize_role('admin'));

-- Recipe Ingredients (junction)
DROP POLICY IF EXISTS recipe_ingredients_select ON recipe_ingredients;
CREATE POLICY recipe_ingredients_select ON recipe_ingredients FOR SELECT
  USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS recipe_ingredients_insert ON recipe_ingredients;
CREATE POLICY recipe_ingredients_insert ON recipe_ingredients FOR INSERT
  WITH CHECK (authorize_role('manager'));

DROP POLICY IF EXISTS recipe_ingredients_update ON recipe_ingredients;
CREATE POLICY recipe_ingredients_update ON recipe_ingredients FOR UPDATE
  USING (authorize_role('manager'))
  WITH CHECK (authorize_role('manager'));

DROP POLICY IF EXISTS recipe_ingredients_delete ON recipe_ingredients;
CREATE POLICY recipe_ingredients_delete ON recipe_ingredients FOR DELETE
  USING (authorize_role('manager'));

-- Production Batches
DROP POLICY IF EXISTS batches_select ON production_batches;
CREATE POLICY batches_select ON production_batches FOR SELECT
  USING (auth.uid() IS NOT NULL AND deleted_at IS NULL);

DROP POLICY IF EXISTS batches_insert ON production_batches;
CREATE POLICY batches_insert ON production_batches FOR INSERT
  WITH CHECK (authorize_role('manager'));

DROP POLICY IF EXISTS batches_update ON production_batches;
CREATE POLICY batches_update ON production_batches FOR UPDATE
  USING (authorize_role('manager'))
  WITH CHECK (authorize_role('manager'));

DROP POLICY IF EXISTS batches_delete ON production_batches;
CREATE POLICY batches_delete ON production_batches FOR DELETE
  USING (authorize_role('admin'));

-- Batch Ingredients
DROP POLICY IF EXISTS batch_ingredients_select ON batch_ingredients;
CREATE POLICY batch_ingredients_select ON batch_ingredients FOR SELECT
  USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS batch_ingredients_insert ON batch_ingredients;
CREATE POLICY batch_ingredients_insert ON batch_ingredients FOR INSERT
  WITH CHECK (authorize_role('manager'));

DROP POLICY IF EXISTS batch_ingredients_update ON batch_ingredients;
CREATE POLICY batch_ingredients_update ON batch_ingredients FOR UPDATE
  USING (authorize_role('manager'))
  WITH CHECK (authorize_role('manager'));

DROP POLICY IF EXISTS batch_ingredients_delete ON batch_ingredients;
CREATE POLICY batch_ingredients_delete ON batch_ingredients FOR DELETE
  USING (authorize_role('manager'));

-- Production Costs
DROP POLICY IF EXISTS costs_select ON production_costs;
CREATE POLICY costs_select ON production_costs FOR SELECT
  USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS costs_insert ON production_costs;
CREATE POLICY costs_insert ON production_costs FOR INSERT
  WITH CHECK (authorize_role('manager'));

DROP POLICY IF EXISTS costs_update ON production_costs;
CREATE POLICY costs_update ON production_costs FOR UPDATE
  USING (authorize_role('manager'))
  WITH CHECK (authorize_role('manager'));

-- Production Variances
DROP POLICY IF EXISTS variances_select ON production_variances;
CREATE POLICY variances_select ON production_variances FOR SELECT
  USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS variances_insert ON production_variances;
CREATE POLICY variances_insert ON production_variances FOR INSERT
  WITH CHECK (authorize_role('manager'));

-- Dispatches
DROP POLICY IF EXISTS dispatches_select ON dispatches;
CREATE POLICY dispatches_select ON dispatches FOR SELECT
  USING (auth.uid() IS NOT NULL AND deleted_at IS NULL);

DROP POLICY IF EXISTS dispatches_insert ON dispatches;
CREATE POLICY dispatches_insert ON dispatches FOR INSERT
  WITH CHECK (authorize_role('manager'));

DROP POLICY IF EXISTS dispatches_update ON dispatches;
CREATE POLICY dispatches_update ON dispatches FOR UPDATE
  USING (authorize_role('manager'))
  WITH CHECK (authorize_role('manager'));

DROP POLICY IF EXISTS dispatches_delete ON dispatches;
CREATE POLICY dispatches_delete ON dispatches FOR DELETE
  USING (authorize_role('admin'));

-- Dispatch Items
DROP POLICY IF EXISTS dispatch_items_select ON dispatch_items;
CREATE POLICY dispatch_items_select ON dispatch_items FOR SELECT
  USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS dispatch_items_insert ON dispatch_items;
CREATE POLICY dispatch_items_insert ON dispatch_items FOR INSERT
  WITH CHECK (authorize_role('manager'));

DROP POLICY IF EXISTS dispatch_items_delete ON dispatch_items;
CREATE POLICY dispatch_items_delete ON dispatch_items FOR DELETE
  USING (authorize_role('manager'));

-- Dispatch Receipts
DROP POLICY IF EXISTS receipts_select ON dispatch_receipts;
CREATE POLICY receipts_select ON dispatch_receipts FOR SELECT
  USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS receipts_insert ON dispatch_receipts;
CREATE POLICY receipts_insert ON dispatch_receipts FOR INSERT
  WITH CHECK (authorize_role('manager'));

DROP POLICY IF EXISTS receipts_update ON dispatch_receipts;
CREATE POLICY receipts_update ON dispatch_receipts FOR UPDATE
  USING (authorize_role('manager'))
  WITH CHECK (authorize_role('manager'));
