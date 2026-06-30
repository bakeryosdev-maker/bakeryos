-- Migration: 00014_master_inventory_items
-- Description: Master inventory items list (allowed ingredients/categories)

CREATE TABLE IF NOT EXISTS master_inventory_items (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category    TEXT NOT NULL,
  code        TEXT NOT NULL UNIQUE,
  name        TEXT NOT NULL,
  unit        TEXT NOT NULL DEFAULT 'unit',
  is_active   BOOLEAN NOT NULL DEFAULT true,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at  TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_master_inventory_items_category ON master_inventory_items(category) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_master_inventory_items_code ON master_inventory_items(code) WHERE deleted_at IS NULL;

-- RLS
ALTER TABLE public.master_inventory_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS master_inventory_items_select ON public.master_inventory_items;
CREATE POLICY master_inventory_items_select ON public.master_inventory_items FOR SELECT
  USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS master_inventory_items_insert ON public.master_inventory_items;
CREATE POLICY master_inventory_items_insert ON public.master_inventory_items FOR INSERT
  WITH CHECK (authorize_role('manager'));

DROP POLICY IF EXISTS master_inventory_items_update ON public.master_inventory_items;
CREATE POLICY master_inventory_items_update ON public.master_inventory_items FOR UPDATE
  USING (authorize_role('manager'))
  WITH CHECK (authorize_role('manager'));

DROP POLICY IF EXISTS master_inventory_items_delete ON public.master_inventory_items;
CREATE POLICY master_inventory_items_delete ON public.master_inventory_items FOR DELETE
  USING (authorize_role('admin'));

-- Trigger
DROP TRIGGER IF EXISTS trg_master_inventory_items_before_update ON master_inventory_items;
CREATE TRIGGER trg_master_inventory_items_before_update
  BEFORE UPDATE ON master_inventory_items FOR EACH ROW EXECUTE FUNCTION fn_update_updated_at();
