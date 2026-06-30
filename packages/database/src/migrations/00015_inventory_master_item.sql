ALTER TABLE public.inventory
  ALTER COLUMN product_id DROP NOT NULL;

ALTER TABLE public.inventory
  ADD COLUMN IF NOT EXISTS master_inventory_item_id UUID
  REFERENCES public.master_inventory_items(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_inventory_master_item
  ON public.inventory(master_inventory_item_id)
  WHERE master_inventory_item_id IS NOT NULL AND deleted_at IS NULL;
