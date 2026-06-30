-- Migration: 00006_products_enhancement
-- Description: Enhance products module with product codes, images, nutrition, full-text search, and refined RLS
-- Idempotent: Uses IF NOT EXISTS / DROP IF EXISTS / CREATE OR REPLACE throughout

-- ============================================================================
-- 1. PRODUCT CODE SEQUENCE
-- ============================================================================

CREATE SEQUENCE IF NOT EXISTS seq_product_code START 1000;

-- ============================================================================
-- 2. ADD COLUMNS TO CATEGORIES TABLE
-- ============================================================================

ALTER TABLE categories ADD COLUMN IF NOT EXISTS icon TEXT;
ALTER TABLE categories ADD COLUMN IF NOT EXISTS image_url TEXT;
ALTER TABLE categories ADD COLUMN IF NOT EXISTS display_on_pos BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE categories ADD COLUMN IF NOT EXISTS tax_category TEXT;

CREATE INDEX IF NOT EXISTS idx_categories_display_pos ON categories(display_on_pos) WHERE deleted_at IS NULL;

-- ============================================================================
-- 3. ADD COLUMNS TO PRODUCTS TABLE
-- ============================================================================

ALTER TABLE products ADD COLUMN IF NOT EXISTS sku TEXT;
ALTER TABLE products ADD COLUMN IF NOT EXISTS barcode TEXT;
ALTER TABLE products ADD COLUMN IF NOT EXISTS gst_rate DECIMAL(5,2) NOT NULL DEFAULT 0;
ALTER TABLE products ADD COLUMN IF NOT EXISTS hsn_code TEXT;
ALTER TABLE products ADD COLUMN IF NOT EXISTS shelf_life_days INTEGER;
ALTER TABLE products ADD COLUMN IF NOT EXISTS unit TEXT NOT NULL DEFAULT 'pcs';
ALTER TABLE products ADD COLUMN IF NOT EXISTS weight DECIMAL(10,2);
ALTER TABLE products ADD COLUMN IF NOT EXISTS weight_unit TEXT DEFAULT 'g';
ALTER TABLE products ADD COLUMN IF NOT EXISTS is_taxable BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE products ADD COLUMN IF NOT EXISTS tax_inclusive BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE products ADD COLUMN IF NOT EXISTS tags TEXT[];
ALTER TABLE products ADD COLUMN IF NOT EXISTS search_vector tsvector;
ALTER TABLE products ADD COLUMN IF NOT EXISTS product_code TEXT;
ALTER TABLE products ADD COLUMN IF NOT EXISTS available_from TIMESTAMPTZ;
ALTER TABLE products ADD COLUMN IF NOT EXISTS available_to TIMESTAMPTZ;
ALTER TABLE products ADD COLUMN IF NOT EXISTS min_order_qty INTEGER NOT NULL DEFAULT 1;
ALTER TABLE products ADD COLUMN IF NOT EXISTS max_order_qty INTEGER;
ALTER TABLE products ADD COLUMN IF NOT EXISTS preparation_time INTEGER;
ALTER TABLE products ADD COLUMN IF NOT EXISTS calorie_info TEXT;
ALTER TABLE products ADD COLUMN IF NOT EXISTS allergen_info TEXT;
ALTER TABLE products ADD COLUMN IF NOT EXISTS dietary_info TEXT[];

-- Unique constraint for SKU
DO $$ BEGIN
  ALTER TABLE products ADD CONSTRAINT uq_products_sku UNIQUE (sku);
EXCEPTION WHEN duplicate_object THEN null;
END $$;

CREATE INDEX IF NOT EXISTS idx_products_barcode ON products(barcode) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_products_gst_rate ON products(gst_rate);
CREATE INDEX IF NOT EXISTS idx_products_tags ON products USING gin(tags);

-- ============================================================================
-- 4. FULL-TEXT SEARCH
-- ============================================================================

-- Update search vectors for existing products
UPDATE products SET search_vector = to_tsvector('english', coalesce(name,'') || ' ' || coalesce(description,'') || ' ' || coalesce(sku,''));

-- Create trigger to auto-update search_vector
CREATE OR REPLACE FUNCTION fn_products_search_update()
RETURNS TRIGGER AS $$
BEGIN
  NEW.search_vector := to_tsvector('english', coalesce(NEW.name,'') || ' ' || coalesce(NEW.description,'') || ' ' || coalesce(NEW.sku,''));
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_products_search_vector ON products;
CREATE TRIGGER trg_products_search_vector
  BEFORE INSERT OR UPDATE OF name, description, sku ON products FOR EACH ROW
  EXECUTE FUNCTION fn_products_search_update();

CREATE INDEX IF NOT EXISTS idx_products_search ON products USING gin(search_vector);

-- ============================================================================
-- 5. PRODUCT IMAGES TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS product_images (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id  UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  url         TEXT NOT NULL,
  alt         TEXT,
  sort_order  INTEGER NOT NULL DEFAULT 0,
  is_primary  BOOLEAN NOT NULL DEFAULT false,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_product_images_product ON product_images(product_id);
CREATE INDEX IF NOT EXISTS idx_product_images_primary ON product_images(product_id, is_primary) WHERE is_primary = true;

-- ============================================================================
-- 6. PRODUCT NUTRITION TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS product_nutrition (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id        UUID UNIQUE NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  serving_size      TEXT,
  serving_size_unit TEXT,
  calories          DECIMAL(8,2),
  protein_g         DECIMAL(8,2),
  carbs_g           DECIMAL(8,2),
  fat_g             DECIMAL(8,2),
  fiber_g           DECIMAL(8,2),
  sugar_g           DECIMAL(8,2),
  sodium_mg         DECIMAL(8,2),
  cholesterol_mg    DECIMAL(8,2),
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_product_nutrition_product ON product_nutrition(product_id);

-- ============================================================================
-- 7. TRIGGER: AUTO-GENERATE PRODUCT CODE
-- ============================================================================

CREATE OR REPLACE FUNCTION fn_set_product_code()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.product_code IS NULL THEN
    NEW.product_code := 'PRD-' || TO_CHAR(NOW(), 'YY') || '-' || LPAD(NEXTVAL('seq_product_code')::TEXT, 5, '0');
  END IF;
  IF NEW.slug IS NULL THEN
    NEW.slug := lower(regexp_replace(NEW.name, '[^a-zA-Z0-9]+', '-', 'g'));
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_products_before_insert_code ON products;
CREATE TRIGGER trg_products_before_insert_code
  BEFORE INSERT ON products FOR EACH ROW
  EXECUTE FUNCTION fn_set_product_code();

-- ============================================================================
-- 8. TRIGGER: AUTO-UPDATE UPDATED_AT FOR PRODUCT NUTRITION
-- ============================================================================

DROP TRIGGER IF EXISTS trg_product_nutrition_before_update ON product_nutrition;
CREATE TRIGGER trg_product_nutrition_before_update
  BEFORE UPDATE ON product_nutrition FOR EACH ROW EXECUTE FUNCTION fn_update_updated_at();

-- ============================================================================
-- 9. ROW LEVEL SECURITY — PRODUCT IMAGES
-- ============================================================================

ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;

-- 9.1 ── All authenticated can read ─────────────────────────────────────────
DROP POLICY IF EXISTS product_images_select ON public.product_images;
CREATE POLICY product_images_select ON public.product_images FOR SELECT
USING (auth.uid() IS NOT NULL);

-- 9.2 ── Manager+ can insert ───────────────────────────────────────────────
DROP POLICY IF EXISTS product_images_insert ON public.product_images;
CREATE POLICY product_images_insert ON public.product_images FOR INSERT
WITH CHECK (authorize_role('manager'));

-- 9.3 ── Manager+ can update ───────────────────────────────────────────────
DROP POLICY IF EXISTS product_images_update ON public.product_images;
CREATE POLICY product_images_update ON public.product_images FOR UPDATE
USING (authorize_role('manager'))
WITH CHECK (authorize_role('manager'));

-- 9.4 ── Manager+ can delete ───────────────────────────────────────────────
DROP POLICY IF EXISTS product_images_delete ON public.product_images;
CREATE POLICY product_images_delete ON public.product_images FOR DELETE
USING (authorize_role('manager'));

-- ============================================================================
-- 10. ROW LEVEL SECURITY — PRODUCT NUTRITION
-- ============================================================================

ALTER TABLE public.product_nutrition ENABLE ROW LEVEL SECURITY;

-- 10.1 ── All authenticated can read ───────────────────────────────────────
DROP POLICY IF EXISTS product_nutrition_select ON public.product_nutrition;
CREATE POLICY product_nutrition_select ON public.product_nutrition FOR SELECT
USING (auth.uid() IS NOT NULL);

-- 10.2 ── Manager+ can insert ─────────────────────────────────────────────
DROP POLICY IF EXISTS product_nutrition_insert ON public.product_nutrition;
CREATE POLICY product_nutrition_insert ON public.product_nutrition FOR INSERT
WITH CHECK (authorize_role('manager'));

-- 10.3 ── Manager+ can update ─────────────────────────────────────────────
DROP POLICY IF EXISTS product_nutrition_update ON public.product_nutrition;
CREATE POLICY product_nutrition_update ON public.product_nutrition FOR UPDATE
USING (authorize_role('manager'))
WITH CHECK (authorize_role('manager'));

-- 10.4 ── Manager+ can delete ─────────────────────────────────────────────
DROP POLICY IF EXISTS product_nutrition_delete ON public.product_nutrition;
CREATE POLICY product_nutrition_delete ON public.product_nutrition FOR DELETE
USING (authorize_role('manager'));
