-- Migration: 00013_settings
-- Description: Settings module — roles, permissions, audit, backup, tax rates
-- Idempotent: Uses IF NOT EXISTS / DROP IF EXISTS / CREATE OR REPLACE throughout

-- ============================================================================
-- 1. ENUMS
-- ============================================================================

DO $$ BEGIN
  CREATE TYPE backup_status AS ENUM ('pending', 'in_progress', 'completed', 'failed');
EXCEPTION WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE backup_type AS ENUM ('full', 'partial', 'config_only');
EXCEPTION WHEN duplicate_object THEN null;
END $$;

-- ============================================================================
-- 2. TABLES
-- ============================================================================

-- 2.1. Permissions catalog
CREATE TABLE IF NOT EXISTS permissions (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code            VARCHAR(100) NOT NULL UNIQUE,
  name            VARCHAR(255) NOT NULL,
  description     TEXT,
  module          VARCHAR(100) NOT NULL,
  is_system       BOOLEAN NOT NULL DEFAULT FALSE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at      TIMESTAMPTZ
);

-- 2.2. Roles
CREATE TABLE IF NOT EXISTS roles (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
  name            VARCHAR(100) NOT NULL,
  slug            VARCHAR(100) NOT NULL,
  description     TEXT,
  is_system       BOOLEAN NOT NULL DEFAULT FALSE,
  priority        INTEGER NOT NULL DEFAULT 0,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by      UUID REFERENCES auth.users(id),
  updated_by      UUID REFERENCES auth.users(id),
  deleted_at      TIMESTAMPTZ,

  CONSTRAINT uq_role_org_slug UNIQUE (organization_id, slug)
);

-- 2.3. Role-Permission junction
CREATE TABLE IF NOT EXISTS role_permissions (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  role_id         UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  permission_id   UUID NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by      UUID REFERENCES auth.users(id),

  CONSTRAINT uq_role_permission UNIQUE (role_id, permission_id)
);

CREATE INDEX IF NOT EXISTS idx_role_permissions_role ON role_permissions(role_id);
CREATE INDEX IF NOT EXISTS idx_role_permissions_perm ON role_permissions(permission_id);

-- 2.4. Audit Logs
CREATE TABLE IF NOT EXISTS audit_logs (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
  store_id        UUID REFERENCES stores(id) ON DELETE SET NULL,
  user_id         UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  action          VARCHAR(100) NOT NULL,
  entity_type     VARCHAR(100) NOT NULL,
  entity_id       UUID,
  description     TEXT,
  metadata        JSONB DEFAULT '{}'::jsonb,
  ip_address      VARCHAR(45),
  user_agent      TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_org ON audit_logs(organization_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_user ON audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON audit_logs(action);
CREATE INDEX IF NOT EXISTS idx_audit_logs_entity ON audit_logs(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON audit_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_store ON audit_logs(store_id);

-- 2.5. Tax Rates
CREATE TABLE IF NOT EXISTS tax_rates (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name            VARCHAR(255) NOT NULL,
  code            VARCHAR(50) NOT NULL,
  rate            DECIMAL(5,2) NOT NULL,
  type            VARCHAR(50) NOT NULL DEFAULT 'gst',
  is_default      BOOLEAN NOT NULL DEFAULT FALSE,
  is_compound     BOOLEAN NOT NULL DEFAULT FALSE,
  applies_to      VARCHAR(50) NOT NULL DEFAULT 'all',
  description     TEXT,
  is_active       BOOLEAN NOT NULL DEFAULT TRUE,
  effective_from  DATE NOT NULL DEFAULT CURRENT_DATE,
  effective_to    DATE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by      UUID REFERENCES auth.users(id),
  updated_by      UUID REFERENCES auth.users(id),
  deleted_at      TIMESTAMPTZ,

  CONSTRAINT uq_tax_org_code UNIQUE (organization_id, code)
);

CREATE INDEX IF NOT EXISTS idx_tax_rates_org ON tax_rates(organization_id);
CREATE INDEX IF NOT EXISTS idx_tax_rates_active ON tax_rates(is_active);

-- 2.6. Backup Configuration
CREATE TABLE IF NOT EXISTS backup_configs (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id   UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  frequency         VARCHAR(20) NOT NULL DEFAULT 'daily',
  retention_days    INTEGER NOT NULL DEFAULT 30,
  backup_type       backup_type NOT NULL DEFAULT 'full',
  include_media     BOOLEAN NOT NULL DEFAULT TRUE,
  time_of_day       TIME NOT NULL DEFAULT '02:00',
  day_of_week       INTEGER DEFAULT 0,
  day_of_month      INTEGER DEFAULT 1,
  last_run_at       TIMESTAMPTZ,
  next_run_at       TIMESTAMPTZ,
  is_active         BOOLEAN NOT NULL DEFAULT TRUE,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at        TIMESTAMPTZ,

  CONSTRAINT uq_backup_config_org UNIQUE (organization_id)
);

-- 2.7. Backup History
CREATE TABLE IF NOT EXISTS backup_history (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id   UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  config_id         UUID REFERENCES backup_configs(id) ON DELETE SET NULL,
  backup_type       backup_type NOT NULL DEFAULT 'full',
  status            backup_status NOT NULL DEFAULT 'pending',
  file_size         BIGINT,
  file_path         TEXT,
  file_url          TEXT,
  error_message     TEXT,
  started_at        TIMESTAMPTZ,
  completed_at      TIMESTAMPTZ,
  created_by        UUID REFERENCES auth.users(id),
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_backup_history_org ON backup_history(organization_id);
CREATE INDEX IF NOT EXISTS idx_backup_history_status ON backup_history(status);
CREATE INDEX IF NOT EXISTS idx_backup_history_created ON backup_history(created_at DESC);

-- ============================================================================
-- 3. AUTO-UPDATE TRIGGERS
-- ============================================================================

DROP TRIGGER IF EXISTS trigger_roles_updated_at ON roles;
CREATE TRIGGER trigger_roles_updated_at
  BEFORE UPDATE ON roles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS trigger_tax_rates_updated_at ON tax_rates;
CREATE TRIGGER trigger_tax_rates_updated_at
  BEFORE UPDATE ON tax_rates
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS trigger_backup_configs_updated_at ON backup_configs;
CREATE TRIGGER trigger_backup_configs_updated_at
  BEFORE UPDATE ON backup_configs
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- 4. ROW LEVEL SECURITY
-- ============================================================================

ALTER TABLE permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE role_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE tax_rates ENABLE ROW LEVEL SECURITY;
ALTER TABLE backup_configs ENABLE ROW LEVEL SECURITY;
ALTER TABLE backup_history ENABLE ROW LEVEL SECURITY;

-- Permissions: everyone can view, only admins manage
DROP POLICY IF EXISTS "View permissions" ON permissions;
CREATE POLICY "View permissions" ON permissions FOR SELECT USING (true);

-- Roles: view own org, manage if admin
DROP POLICY IF EXISTS "View roles" ON roles;
CREATE POLICY "View roles"
  ON roles FOR SELECT
  USING (
    organization_id IN (
      SELECT organization_id FROM users WHERE id = auth.uid()
    )
    AND deleted_at IS NULL
  );

DROP POLICY IF EXISTS "Manage roles" ON roles;
CREATE POLICY "Manage roles"
  ON roles FOR INSERT
  WITH CHECK (
    auth.uid() IN (SELECT id FROM users WHERE role = 'admin')
  );

DROP POLICY IF EXISTS "Update roles" ON roles;
CREATE POLICY "Update roles"
  ON roles FOR UPDATE
  USING (
    auth.uid() IN (SELECT id FROM users WHERE role = 'admin')
  );

-- Role permissions: manage if admin
DROP POLICY IF EXISTS "View role_permissions" ON role_permissions;
CREATE POLICY "View role_permissions" ON role_permissions FOR SELECT USING (true);

DROP POLICY IF EXISTS "Manage role_permissions" ON role_permissions;
CREATE POLICY "Manage role_permissions"
  ON role_permissions FOR INSERT
  WITH CHECK (
    auth.uid() IN (SELECT id FROM users WHERE role = 'admin')
  );

-- Audit logs: view only
DROP POLICY IF EXISTS "View audit logs" ON audit_logs;
CREATE POLICY "View audit logs"
  ON audit_logs FOR SELECT
  USING (
    organization_id IN (
      SELECT organization_id FROM users WHERE id = auth.uid()
    )
  );

-- Tax rates: org-level access
DROP POLICY IF EXISTS "View tax rates" ON tax_rates;
CREATE POLICY "View tax rates"
  ON tax_rates FOR SELECT
  USING (
    organization_id IN (SELECT organization_id FROM users WHERE id = auth.uid())
    AND deleted_at IS NULL
  );

DROP POLICY IF EXISTS "Manage tax rates" ON tax_rates;
CREATE POLICY "Manage tax rates"
  ON tax_rates FOR ALL
  USING (
    organization_id IN (SELECT organization_id FROM users WHERE id = auth.uid())
    AND auth.uid() IN (SELECT id FROM users WHERE role = 'admin')
  );

-- Backups: org-level access
DROP POLICY IF EXISTS "View backups" ON backup_configs;
CREATE POLICY "View backups"
  ON backup_configs FOR SELECT
  USING (
    organization_id IN (SELECT organization_id FROM users WHERE id = auth.uid())
    AND deleted_at IS NULL
  );

DROP POLICY IF EXISTS "View backup history" ON backup_history;
CREATE POLICY "View backup history"
  ON backup_history FOR SELECT
  USING (
    organization_id IN (SELECT organization_id FROM users WHERE id = auth.uid())
  );

-- ============================================================================
-- 5. SEED SYSTEM PERMISSIONS
-- ============================================================================

INSERT INTO permissions (code, name, description, module, is_system) VALUES
  ('products.view',   'View Products',   'View product catalog', 'products', TRUE),
  ('products.create', 'Create Products', 'Add new products', 'products', TRUE),
  ('products.edit',   'Edit Products',   'Modify existing products', 'products', TRUE),
  ('products.delete', 'Delete Products', 'Remove products', 'products', TRUE),
  ('orders.view',     'View Orders',     'View order list', 'orders', TRUE),
  ('orders.create',   'Create Orders',   'Place new orders', 'orders', TRUE),
  ('orders.edit',     'Edit Orders',     'Modify orders', 'orders', TRUE),
  ('orders.cancel',   'Cancel Orders',   'Cancel existing orders', 'orders', TRUE),
  ('inventory.view',  'View Inventory',  'View inventory levels', 'inventory', TRUE),
  ('inventory.edit',  'Edit Inventory',  'Adjust inventory', 'inventory', TRUE),
  ('inventory.transfer', 'Transfer Stock', 'Transfer stock between stores', 'inventory', TRUE),
  ('employees.view',  'View Employees',  'View employee list', 'employees', TRUE),
  ('employees.create','Create Employees','Add new employees', 'employees', TRUE),
  ('employees.edit',  'Edit Employees',  'Modify employee details', 'employees', TRUE),
  ('employees.delete','Delete Employees','Remove employees', 'employees', TRUE),
  ('stores.view',     'View Stores',     'View store list', 'stores', TRUE),
  ('stores.edit',     'Edit Stores',     'Modify store settings', 'stores', TRUE),
  ('suppliers.view',  'View Suppliers',  'View supplier list', 'suppliers', TRUE),
  ('suppliers.create','Create Suppliers','Add new suppliers', 'suppliers', TRUE),
  ('suppliers.edit',  'Edit Suppliers',  'Modify supplier details', 'suppliers', TRUE),
  ('cash.view',       'View Cash',       'View cash register data', 'cash', TRUE),
  ('cash.edit',       'Manage Cash',     'Manage cash sessions and expenses', 'cash', TRUE),
  ('production.view', 'View Production', 'View production batches', 'production', TRUE),
  ('production.edit', 'Manage Production','Manage production batches and recipes', 'production', TRUE),
  ('reports.view',    'View Reports',    'View reports and analytics', 'reports', TRUE),
  ('reports.export',  'Export Reports',  'Export reports as CSV/PDF', 'reports', TRUE),
  ('reconciliation.view', 'View Reconciliation', 'View reconciliation data', 'reconciliation', TRUE),
  ('reconciliation.edit',  'Do Reconciliation', 'Perform daily reconciliation', 'reconciliation', TRUE),
  ('settings.view',   'View Settings',   'View system settings', 'settings', TRUE),
  ('settings.edit',   'Edit Settings',   'Modify system settings', 'settings', TRUE),
  ('roles.manage',    'Manage Roles',    'Create and edit roles', 'settings', TRUE),
  ('permissions.manage', 'Manage Permissions', 'Assign permissions to roles', 'settings', TRUE),
  ('audit.view',      'View Audit Log',  'View audit trail', 'settings', TRUE),
  ('backup.manage',   'Manage Backups',  'Create and restore backups', 'settings', TRUE),
  ('users.manage',    'Manage Users',    'Manage user accounts', 'settings', TRUE)
ON CONFLICT (code) DO NOTHING;

-- ============================================================================
-- 6. SEED SYSTEM ROLES
-- ============================================================================

-- Note: Roles are seeded per-org via application logic.
-- This creates a template role record for reference.
INSERT INTO roles (name, slug, description, is_system, priority) VALUES
  ('Admin',    'admin',    'Full system access with all permissions', TRUE, 100),
  ('Manager',  'manager',  'Operational access to most modules', TRUE, 50),
  ('Staff',    'staff',    'Basic access for daily operations', TRUE, 10)
ON CONFLICT (organization_id, slug) DO NOTHING;
