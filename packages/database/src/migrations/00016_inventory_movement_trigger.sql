-- Migration: 00016_inventory_movement_trigger
-- Description: Auto-create inventory_movements rows when inventory quantity changes
-- Uses session variable app.movement_type set by the application

-- ============================================================================
-- 0. SCHEMA FIX: Allow null product_id in inventory_movements
-- ============================================================================

ALTER TABLE inventory_movements ALTER COLUMN product_id DROP NOT NULL;

-- ============================================================================
-- 0b. HELPER: set_config RPC wrapper (2-param version for Supabase client)
-- ============================================================================

DROP FUNCTION IF EXISTS public.set_config(text, text);
CREATE OR REPLACE FUNCTION public.set_config(name text, value text)
RETURNS void AS $$
BEGIN
  PERFORM set_config(name, value, false);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- 1. TRIGGER FUNCTION
-- ============================================================================

CREATE OR REPLACE FUNCTION fn_inventory_track_movement()
RETURNS TRIGGER AS $$
DECLARE
  v_movement_type inventory_movement_type;
  v_reason TEXT;
  v_reference_type TEXT;
  v_reference_id UUID;
  v_created_by UUID;
  v_delta DECIMAL(10,2);
BEGIN
  IF NEW.quantity = OLD.quantity THEN
    RETURN NEW;
  END IF;

  BEGIN
    v_movement_type := current_setting('app.movement_type', true)::inventory_movement_type;
  EXCEPTION WHEN OTHERS THEN
    v_movement_type := NULL;
  END;

  IF v_movement_type IS NULL THEN
    IF NEW.quantity > OLD.quantity THEN
      v_movement_type := 'received';
    ELSE
      v_movement_type := 'adjusted';
    END IF;
  END IF;

  BEGIN
    v_reason := current_setting('app.movement_reason', true);
  EXCEPTION WHEN OTHERS THEN
    v_reason := NULL;
  END;

  BEGIN
    v_reference_type := current_setting('app.movement_reference_type', true);
  EXCEPTION WHEN OTHERS THEN
    v_reference_type := NULL;
  END;

  BEGIN
    v_reference_id := current_setting('app.movement_reference_id', true)::UUID;
  EXCEPTION WHEN OTHERS THEN
    v_reference_id := NULL;
  END;

  BEGIN
    v_created_by := current_setting('app.movement_created_by', true)::UUID;
  EXCEPTION WHEN OTHERS THEN
    v_created_by := NULL;
  END;

  v_delta := NEW.quantity - OLD.quantity;

  INSERT INTO inventory_movements (
    inventory_id, store_id, product_id, variant_id,
    movement_type, quantity, quantity_before, quantity_after,
    reference_type, reference_id, reason, created_by
  ) VALUES (
    NEW.id, NEW.store_id, NEW.product_id, NEW.variant_id,
    v_movement_type, v_delta, OLD.quantity, NEW.quantity,
    v_reference_type, v_reference_id,
    CASE WHEN v_reason IS NULL OR v_reason = '' THEN NULL ELSE v_reason END,
    v_created_by
  );

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- 2. TRIGGER
-- ============================================================================

DROP TRIGGER IF EXISTS trg_inventory_track_movement ON inventory;
CREATE TRIGGER trg_inventory_track_movement
  AFTER UPDATE OF quantity ON inventory
  FOR EACH ROW
  WHEN (OLD.quantity IS DISTINCT FROM NEW.quantity)
  EXECUTE FUNCTION fn_inventory_track_movement();
