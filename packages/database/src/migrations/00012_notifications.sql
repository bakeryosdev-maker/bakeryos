-- Migration: 00012_notifications
-- Description: Notification system — low stock, cash/stock variance, expiry, production delay alerts
-- Idempotent: Uses IF NOT EXISTS / DROP IF EXISTS / CREATE OR REPLACE throughout

-- ============================================================================
-- 1. ENUMS
-- ============================================================================

DO $$ BEGIN
  CREATE TYPE notification_type AS ENUM (
    'low_stock',
    'cash_difference',
    'stock_difference',
    'expiry',
    'production_delay'
  );
EXCEPTION WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE notification_severity AS ENUM ('info', 'warning', 'critical');
EXCEPTION WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE notification_channel AS ENUM ('dashboard', 'push', 'mobile');
EXCEPTION WHEN duplicate_object THEN null;
END $$;

-- ============================================================================
-- 2. TABLES
-- ============================================================================

-- 2.1. Notifications
CREATE TABLE IF NOT EXISTS notifications (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id        UUID REFERENCES stores(id) ON DELETE CASCADE,
  organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
  type            notification_type NOT NULL,
  severity        notification_severity NOT NULL DEFAULT 'info',
  channel         notification_channel NOT NULL DEFAULT 'dashboard',
  title           VARCHAR(255) NOT NULL,
  message         TEXT,
  link            TEXT,
  metadata        JSONB DEFAULT '{}'::jsonb,
  read            BOOLEAN NOT NULL DEFAULT FALSE,
  read_at         TIMESTAMPTZ,
  dismissed       BOOLEAN NOT NULL DEFAULT FALSE,
  dismissed_at    TIMESTAMPTZ,

  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by      UUID REFERENCES auth.users(id),
  updated_by      UUID REFERENCES auth.users(id),
  deleted_at      TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_notifications_type ON notifications(type);
CREATE INDEX IF NOT EXISTS idx_notifications_severity ON notifications(severity);
CREATE INDEX IF NOT EXISTS idx_notifications_read ON notifications(read);
CREATE INDEX IF NOT EXISTS idx_notifications_store ON notifications(store_id);
CREATE INDEX IF NOT EXISTS idx_notifications_created ON notifications(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notifications_org ON notifications(organization_id);

-- 2.2. Notification Preferences (per user)
CREATE TABLE IF NOT EXISTS notification_preferences (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  store_id        UUID REFERENCES stores(id) ON DELETE CASCADE,
  type            notification_type NOT NULL,
  channel         notification_channel NOT NULL DEFAULT 'dashboard',
  enabled         BOOLEAN NOT NULL DEFAULT TRUE,

  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at      TIMESTAMPTZ,

  CONSTRAINT uq_user_notification_pref UNIQUE (user_id, store_id, type, channel)
);

CREATE INDEX IF NOT EXISTS idx_notification_prefs_user ON notification_preferences(user_id);

-- 2.3. Notification Templates (for generating standardized messages)
CREATE TABLE IF NOT EXISTS notification_templates (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type            notification_type NOT NULL,
  channel         notification_channel NOT NULL DEFAULT 'dashboard',
  title_template  VARCHAR(255) NOT NULL,
  body_template   TEXT NOT NULL,
  severity        notification_severity NOT NULL DEFAULT 'info',
  is_active       BOOLEAN NOT NULL DEFAULT TRUE,

  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by      UUID REFERENCES auth.users(id),
  updated_by      UUID REFERENCES auth.users(id),
  deleted_at      TIMESTAMPTZ,

  CONSTRAINT uq_notification_template UNIQUE (type, channel)
);

-- ============================================================================
-- 3. AUTO-CLEANUP TRIGGER: Archive notifications older than 90 days
-- ============================================================================

CREATE OR REPLACE FUNCTION archive_old_notifications()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  DELETE FROM notifications
  WHERE created_at < NOW() - INTERVAL '90 days'
    AND read = TRUE
    AND dismissed = TRUE;
  RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS trigger_archive_old_notifications ON notifications;
CREATE TRIGGER trigger_archive_old_notifications
  AFTER INSERT ON notifications
  FOR EACH STATEMENT
  EXECUTE FUNCTION archive_old_notifications();

-- ============================================================================
-- 4. AUTO-UPDATE TRIGGER for updated_at
-- ============================================================================

DROP TRIGGER IF EXISTS trigger_notifications_updated_at ON notifications;
CREATE TRIGGER trigger_notifications_updated_at
  BEFORE UPDATE ON notifications
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS trigger_notification_preferences_updated_at ON notification_preferences;
CREATE TRIGGER trigger_notification_preferences_updated_at
  BEFORE UPDATE ON notification_preferences
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS trigger_notification_templates_updated_at ON notification_templates;
CREATE TRIGGER trigger_notification_templates_updated_at
  BEFORE UPDATE ON notification_templates
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- 5. ROW LEVEL SECURITY
-- ============================================================================

ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_templates ENABLE ROW LEVEL SECURITY;

-- Notifications: users see their org's notifications
DROP POLICY IF EXISTS "Users can view their org notifications" ON notifications;
CREATE POLICY "Users can view their org notifications"
  ON notifications FOR SELECT
  USING (
    organization_id IN (
      SELECT organization_id FROM users WHERE id = auth.uid()
    )
    AND deleted_at IS NULL
  );

DROP POLICY IF EXISTS "Users can update notifications" ON notifications;
CREATE POLICY "Users can update notifications"
  ON notifications FOR UPDATE
  USING (
    organization_id IN (
      SELECT organization_id FROM users WHERE id = auth.uid()
    )
  )
  WITH CHECK (
    organization_id IN (
      SELECT organization_id FROM users WHERE id = auth.uid()
    )
  );

-- System can insert notifications (service role)
DROP POLICY IF EXISTS "Service role can insert notifications" ON notifications;
CREATE POLICY "Service role can insert notifications"
  ON notifications FOR INSERT
  WITH CHECK (true);

-- Notification preferences: users manage their own
DROP POLICY IF EXISTS "Users manage own preferences" ON notification_preferences;
CREATE POLICY "Users manage own preferences"
  ON notification_preferences FOR ALL
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Notification templates: read-only for users, admin manages
DROP POLICY IF EXISTS "Users can view templates" ON notification_templates;
CREATE POLICY "Users can view templates"
  ON notification_templates FOR SELECT
  USING (is_active = TRUE AND deleted_at IS NULL);

DROP POLICY IF EXISTS "Admin can manage templates" ON notification_templates;
CREATE POLICY "Admin can manage templates"
  ON notification_templates FOR ALL
  USING (
    auth.uid() IN (
      SELECT id FROM users WHERE role = 'admin'
    )
  )
  WITH CHECK (
    auth.uid() IN (
      SELECT id FROM users WHERE role = 'admin'
    )
  );

-- ============================================================================
-- 6. SEED DEFAULT TEMPLATES
-- ============================================================================

INSERT INTO notification_templates (type, channel, title_template, body_template, severity) VALUES
  ('low_stock', 'dashboard', 'Low Stock Alert: {{product}}', '{{product}} is running low ({{quantity}} {{unit}} remaining). Minimum stock level is {{min_quantity}} {{unit}}.', 'warning'),
  ('low_stock', 'push', 'Low Stock: {{product}}', '{{product}} — only {{quantity}} {{unit}} left. Reorder soon.', 'warning'),
  ('low_stock', 'mobile', 'Low Stock Alert', '{{product}}: {{quantity}} {{unit}} remaining (min: {{min_quantity}}).', 'warning'),
  ('cash_difference', 'dashboard', 'Cash Difference at {{store}}', 'Cash variance of {{amount}} detected at {{store}} during {{session}} session.', 'critical'),
  ('cash_difference', 'push', 'Cash Variance: {{store}}', '₹{{amount}} difference at {{store}}. Verify immediately.', 'critical'),
  ('cash_difference', 'mobile', 'Cash Alert: {{store}}', 'Variance of ₹{{amount}} at {{store}}.', 'critical'),
  ('stock_difference', 'dashboard', 'Stock Variance: {{product}}', 'Expected {{expected}}, found {{actual}} (variance: {{variance}}).', 'warning'),
  ('stock_difference', 'push', 'Stock Variance: {{product}}', '{{variance}} units variance detected for {{product}}.', 'warning'),
  ('stock_difference', 'mobile', 'Stock Variance', '{{product}}: {{variance}} units off.', 'warning'),
  ('expiry', 'dashboard', 'Expiry Alert: {{product}}', '{{product}} (batch {{batch}}) expires on {{date}}. {{quantity}} {{unit}} at risk.', 'warning'),
  ('expiry', 'push', 'Expiring Soon: {{product}}', '{{product}} batch {{batch}} expires {{date}}.', 'warning'),
  ('expiry', 'mobile', 'Expiry Alert', '{{product}} — {{quantity}} {{unit}} expiring {{date}}.', 'warning'),
  ('production_delay', 'dashboard', 'Production Delay: {{batch}}', 'Batch {{batch}} ({{product}}) is {{delay}} minutes behind schedule. Expected completion: {{expected_time}}.', 'critical'),
  ('production_delay', 'push', 'Delay: {{batch}}', '{{product}} batch {{delay}} min late. Due: {{expected_time}}.', 'critical'),
  ('production_delay', 'mobile', 'Production Delay', '{{batch}}: {{product}} delayed by {{delay}} min.', 'critical')
ON CONFLICT (type, channel) DO NOTHING;
