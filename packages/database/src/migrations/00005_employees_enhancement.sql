-- Migration: 00005_employees_enhancement
-- Description: Enhance employees module with employee codes, contact info, invitation flow, and refined RLS
-- Idempotent: Uses IF NOT EXISTS / DROP IF EXISTS / CREATE OR REPLACE throughout

-- ============================================================================
-- 1. EMPLOYEE CODE SEQUENCE
-- ============================================================================

CREATE SEQUENCE IF NOT EXISTS seq_employee_code START 1000;

-- ============================================================================
-- 2. ADD COLUMNS TO EMPLOYEES TABLE
-- ============================================================================

ALTER TABLE employees ADD COLUMN IF NOT EXISTS employee_code TEXT;
ALTER TABLE employees ADD COLUMN IF NOT EXISTS phone TEXT;
ALTER TABLE employees ADD COLUMN IF NOT EXISTS email TEXT;
ALTER TABLE employees ADD COLUMN IF NOT EXISTS emergency_contact TEXT;
ALTER TABLE employees ADD COLUMN IF NOT EXISTS emergency_phone TEXT;
ALTER TABLE employees ADD COLUMN IF NOT EXISTS date_of_birth DATE;
ALTER TABLE employees ADD COLUMN IF NOT EXISTS address TEXT;
ALTER TABLE employees ADD COLUMN IF NOT EXISTS photo_url TEXT;
ALTER TABLE employees ADD COLUMN IF NOT EXISTS notes TEXT;
ALTER TABLE employees ADD COLUMN IF NOT EXISTS invitation_status TEXT NOT NULL DEFAULT 'pending';
ALTER TABLE employees ADD COLUMN IF NOT EXISTS invitation_token TEXT;
ALTER TABLE employees ADD COLUMN IF NOT EXISTS invitation_sent_at TIMESTAMPTZ;
ALTER TABLE employees ADD COLUMN IF NOT EXISTS invitation_accepted_at TIMESTAMPTZ;
ALTER TABLE employees ADD COLUMN IF NOT EXISTS password_reset_token TEXT;
ALTER TABLE employees ADD COLUMN IF NOT EXISTS password_reset_sent_at TIMESTAMPTZ;
ALTER TABLE employees ADD COLUMN IF NOT EXISTS password_reset_at TIMESTAMPTZ;
ALTER TABLE employees ADD COLUMN IF NOT EXISTS password_reset_by UUID REFERENCES auth.users(id);
ALTER TABLE employees ADD COLUMN IF NOT EXISTS last_login_at TIMESTAMPTZ;

-- Unique constraints (separate from ALTER ADD COLUMN for idempotency)
DO $$ BEGIN
  ALTER TABLE employees ADD CONSTRAINT uq_employees_employee_code UNIQUE (employee_code);
EXCEPTION WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  ALTER TABLE employees ADD CONSTRAINT uq_employees_invitation_token UNIQUE (invitation_token);
EXCEPTION WHEN duplicate_object THEN null;
END $$;

-- Check constraint for invitation_status valid values
DO $$ BEGIN
  ALTER TABLE employees ADD CONSTRAINT ck_employees_invitation_status
    CHECK (invitation_status IN ('pending', 'invited', 'active', 'suspended'));
EXCEPTION WHEN duplicate_object THEN null;
END $$;

-- ============================================================================
-- 3. EMPLOYEE-STORES JUNCTION TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS employee_stores (
  employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  store_id    UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  is_primary  BOOLEAN NOT NULL DEFAULT false,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),

  PRIMARY KEY (employee_id, store_id)
);

CREATE INDEX IF NOT EXISTS idx_employee_stores_store ON employee_stores(store_id);

-- ============================================================================
-- 4. INDEXES
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_employees_code ON employees(employee_code) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_employees_email ON employees(email) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_employees_status ON employees(invitation_status) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_employees_last_login ON employees(last_login_at DESC);

-- ============================================================================
-- 5. TRIGGER: AUTO-GENERATE EMPLOYEE CODE
-- ============================================================================

CREATE OR REPLACE FUNCTION fn_set_employee_code()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.employee_code IS NULL THEN
    NEW.employee_code := 'EMP-' || TO_CHAR(NOW(), 'YY') || '-' || LPAD(NEXTVAL('seq_employee_code')::TEXT, 5, '0');
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_employees_before_insert_code ON employees;
CREATE TRIGGER trg_employees_before_insert_code
  BEFORE INSERT ON employees FOR EACH ROW
  EXECUTE FUNCTION fn_set_employee_code();

-- ============================================================================
-- 6. TRIGGER: AUTO-UPDATE UPDATED_AT
-- ============================================================================

DROP TRIGGER IF EXISTS trg_employees_before_update ON employees;
CREATE TRIGGER trg_employees_before_update
  BEFORE UPDATE ON employees FOR EACH ROW EXECUTE FUNCTION fn_update_updated_at();

-- ============================================================================
-- 7. TRIGGER: EMPLOYEE AUDIT LOGGING
-- ============================================================================

CREATE OR REPLACE FUNCTION fn_employee_audit()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO activity_log (actor_id, action, entity_type, entity_id, old_values, new_values)
  VALUES (
    auth.uid(),
    CASE
      WHEN TG_OP = 'INSERT' THEN 'created'
      WHEN TG_OP = 'UPDATE' AND OLD.deleted_at IS NULL AND NEW.deleted_at IS NOT NULL THEN 'deleted'
      WHEN TG_OP = 'UPDATE' AND OLD.deleted_at IS NOT NULL AND NEW.deleted_at IS NULL THEN 'restored'
      ELSE 'updated'
    END,
    'employees',
    COALESCE(NEW.id, OLD.id),
    CASE WHEN TG_OP IN ('UPDATE', 'DELETE') THEN to_jsonb(OLD) ELSE NULL END,
    CASE WHEN TG_OP IN ('INSERT', 'UPDATE') THEN to_jsonb(NEW) ELSE NULL END
  );
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_employees_audit ON employees;
CREATE TRIGGER trg_employees_audit
  AFTER INSERT OR UPDATE OR DELETE ON employees FOR EACH ROW
  EXECUTE FUNCTION fn_employee_audit();

-- ============================================================================
-- 8. ROW LEVEL SECURITY — EMPLOYEES
-- ============================================================================

ALTER TABLE public.employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.employee_stores ENABLE ROW LEVEL SECURITY;

-- 8.1 ── Users can read their own employee record ────────────────────────────
DROP POLICY IF EXISTS employees_select_own ON public.employees;
CREATE POLICY employees_select_own ON public.employees FOR SELECT
USING (profile_id = auth.uid());

-- 8.2 ── Manager+ can read all employees ─────────────────────────────────────
DROP POLICY IF EXISTS employees_select_all ON public.employees;
CREATE POLICY employees_select_all ON public.employees FOR SELECT
USING (authorize_role('manager'));

-- 8.3 ── Admin can insert ────────────────────────────────────────────────────
DROP POLICY IF EXISTS employees_insert ON public.employees;
CREATE POLICY employees_insert ON public.employees FOR INSERT
WITH CHECK (authorize_role('admin'));

-- 8.4 ── Admin can update any employee ───────────────────────────────────────
DROP POLICY IF EXISTS employees_update ON public.employees;
CREATE POLICY employees_update ON public.employees FOR UPDATE
USING (authorize_role('admin'))
WITH CHECK (authorize_role('admin'));

-- 8.5 ── Manager can update their store's employees (non-sensitive) ──────────
DROP POLICY IF EXISTS employees_update_manager ON public.employees;
CREATE POLICY employees_update_manager ON public.employees FOR UPDATE
USING (
  authorize_role('manager')
  AND store_id IN (
    SELECT e2.store_id FROM employees e2 WHERE e2.profile_id = auth.uid()
  )
)
WITH CHECK (
  authorize_role('manager')
  AND store_id IN (
    SELECT e2.store_id FROM employees e2 WHERE e2.profile_id = auth.uid()
  )
);

-- 8.6 ── Admin can delete ────────────────────────────────────────────────────
DROP POLICY IF EXISTS employees_delete ON public.employees;
CREATE POLICY employees_delete ON public.employees FOR DELETE
USING (authorize_role('admin'));

-- ============================================================================
-- 9. ROW LEVEL SECURITY — EMPLOYEE STORES
-- ============================================================================

-- 9.1 ── All authenticated can read ──────────────────────────────────────────
DROP POLICY IF EXISTS employee_stores_select ON public.employee_stores;
CREATE POLICY employee_stores_select ON public.employee_stores FOR SELECT
USING (
  auth.uid() IS NOT NULL
);

-- 9.2 ── Manager+ can insert ─────────────────────────────────────────────────
DROP POLICY IF EXISTS employee_stores_insert ON public.employee_stores;
CREATE POLICY employee_stores_insert ON public.employee_stores FOR INSERT
WITH CHECK (authorize_role('manager'));

-- 9.3 ── Manager+ can update ─────────────────────────────────────────────────
DROP POLICY IF EXISTS employee_stores_update ON public.employee_stores;
CREATE POLICY employee_stores_update ON public.employee_stores FOR UPDATE
USING (authorize_role('manager'))
WITH CHECK (authorize_role('manager'));

-- 9.4 ── Manager+ can delete ─────────────────────────────────────────────────
DROP POLICY IF EXISTS employee_stores_delete ON public.employee_stores;
CREATE POLICY employee_stores_delete ON public.employee_stores FOR DELETE
USING (authorize_role('manager'));
