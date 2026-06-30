-- Migration: 00003_organizations
-- Description: Add organizations module - table, RLS policies, and helper functions
-- Idempotent: Uses IF NOT EXISTS / DROP IF EXISTS / CREATE OR REPLACE throughout

-- ============================================================================
-- 1. ORGANIZATIONS TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS organizations (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name                  TEXT NOT NULL,
  slug                  TEXT NOT NULL,
  business_name         TEXT,
  gst_number            TEXT,
  pan_number            TEXT,
  financial_year_start  SMALLINT NOT NULL DEFAULT 4,
  financial_year_end    SMALLINT NOT NULL DEFAULT 3,
  timezone              TEXT NOT NULL DEFAULT 'Asia/Kolkata',
  currency              TEXT NOT NULL DEFAULT 'INR',
  date_format           TEXT NOT NULL DEFAULT 'DD/MM/YYYY',
  time_format           TEXT NOT NULL DEFAULT '24h',
  address               TEXT,
  phone                 TEXT,
  email                 TEXT,
  website               TEXT,
  logo_url              TEXT,
  default_tax_rate      DECIMAL(5,2) NOT NULL DEFAULT 0,
  default_discount      DECIMAL(5,2) NOT NULL DEFAULT 0,
  settings              JSONB NOT NULL DEFAULT '{}',
  is_active             BOOLEAN NOT NULL DEFAULT true,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by            UUID REFERENCES auth.users(id),
  updated_by            UUID REFERENCES auth.users(id),
  deleted_at            TIMESTAMPTZ,

  CONSTRAINT uq_organizations_slug UNIQUE (slug),
  CONSTRAINT uq_organizations_gst_number UNIQUE (gst_number),
  CONSTRAINT ck_organizations_financial_year_start CHECK (financial_year_start BETWEEN 1 AND 12),
  CONSTRAINT ck_organizations_financial_year_end CHECK (financial_year_end BETWEEN 1 AND 12),
  CONSTRAINT ck_organizations_tax_rate_non_negative CHECK (default_tax_rate >= 0),
  CONSTRAINT ck_organizations_discount_non_negative CHECK (default_discount >= 0)
);

CREATE INDEX IF NOT EXISTS idx_organizations_slug ON organizations(slug) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_organizations_is_active ON organizations(is_active) WHERE deleted_at IS NULL;

-- ============================================================================
-- 2. ADD ORGANIZATION_ID TO EXISTING TABLES
-- ============================================================================

ALTER TABLE stores ADD COLUMN IF NOT EXISTS organization_id UUID REFERENCES organizations(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS idx_stores_organization_id ON stores(organization_id) WHERE deleted_at IS NULL;

ALTER TABLE profiles ADD COLUMN IF NOT EXISTS organization_id UUID REFERENCES organizations(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS idx_profiles_organization_id ON profiles(organization_id) WHERE deleted_at IS NULL;

-- ============================================================================
-- 3. TRIGGER (auto-update updated_at)
-- ============================================================================

DROP TRIGGER IF EXISTS trg_organizations_before_update ON organizations;
CREATE TRIGGER trg_organizations_before_update
  BEFORE UPDATE ON organizations FOR EACH ROW EXECUTE FUNCTION fn_update_updated_at();

-- ============================================================================
-- 4. HELPER FUNCTION: get_current_organization_id
-- ============================================================================

CREATE OR REPLACE FUNCTION public.get_current_organization_id()
RETURNS UUID
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN (
    SELECT organization_id
    FROM public.profiles
    WHERE id = auth.uid() AND deleted_at IS NULL
  );
END;
$$;

-- ============================================================================
-- 5. ROW LEVEL SECURITY
-- ============================================================================

ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;

-- 5.1 ── All authenticated can read active (non-deleted) organizations ──────
DROP POLICY IF EXISTS organizations_select_active ON public.organizations;
CREATE POLICY organizations_select_active ON public.organizations FOR SELECT
USING (auth.uid() IS NOT NULL AND deleted_at IS NULL);

-- 5.2 ── Admin can read all (including soft-deleted) ──────────────────────
DROP POLICY IF EXISTS organizations_select_admin ON public.organizations;
CREATE POLICY organizations_select_admin ON public.organizations FOR SELECT
USING (authorize_role('admin'));

-- 5.3 ── Admin can insert ─────────────────────────────────────────────────
DROP POLICY IF EXISTS organizations_insert ON public.organizations;
CREATE POLICY organizations_insert ON public.organizations FOR INSERT
WITH CHECK (authorize_role('admin'));

-- 5.4 ── Admin can update any organization ─────────────────────────────────
DROP POLICY IF EXISTS organizations_update_admin ON public.organizations;
CREATE POLICY organizations_update_admin ON public.organizations FOR UPDATE
USING (authorize_role('admin'))
WITH CHECK (authorize_role('admin'));

-- 5.5 ── Manager can update their own organization's basic settings ───────
DROP POLICY IF EXISTS organizations_update_manager ON public.organizations;
CREATE POLICY organizations_update_manager ON public.organizations FOR UPDATE
USING (authorize_role('manager') AND id = public.get_current_organization_id())
WITH CHECK (authorize_role('manager') AND id = public.get_current_organization_id());

-- 5.6 ── Admin can delete (soft-delete via updated_at trigger) ────────────
DROP POLICY IF EXISTS organizations_delete ON public.organizations;
CREATE POLICY organizations_delete ON public.organizations FOR DELETE
USING (authorize_role('admin'));

-- ============================================================================
-- 6. SENSITIVE FIELD PROTECTION
-- Prevents non-admin updates to GST number, PAN number, and financial year
-- ============================================================================

CREATE OR REPLACE FUNCTION fn_prevent_org_sensitive_update()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'UPDATE' AND NOT public.authorize_role('admin') AND (
    OLD.gst_number IS DISTINCT FROM NEW.gst_number
    OR OLD.pan_number IS DISTINCT FROM NEW.pan_number
    OR OLD.financial_year_start IS DISTINCT FROM NEW.financial_year_start
    OR OLD.financial_year_end IS DISTINCT FROM NEW.financial_year_end
  ) THEN
    RAISE EXCEPTION 'Only administrators can modify GST/PAN/financial year settings';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_organizations_before_update_sensitive ON organizations;
CREATE TRIGGER trg_organizations_before_update_sensitive
  BEFORE UPDATE ON organizations FOR EACH ROW
  EXECUTE FUNCTION fn_prevent_org_sensitive_update();
