-- ============================================================================
-- Migration: 00001_initial_schema
-- Description: Complete database schema for BakeryOS
-- Naming Convention: snake_case, plural tables, UUID PKs, audit cols on all
-- ============================================================================

-- ─────────────────────────────────────────────────────────────────────────────
-- 0. EXTENSIONS
-- ─────────────────────────────────────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─────────────────────────────────────────────────────────────────────────────
-- 1. ENUMS
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TYPE user_role AS ENUM ('admin', 'manager', 'staff');
CREATE TYPE order_status AS ENUM ('pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled', 'refunded');
CREATE TYPE payment_method AS ENUM ('cash', 'card', 'mobile_payment', 'online', 'invoice', 'other');
CREATE TYPE payment_status AS ENUM ('pending', 'completed', 'failed', 'refunded', 'partially_refunded');
CREATE TYPE inventory_movement_type AS ENUM ('received', 'sold', 'transferred', 'adjusted', 'damaged', 'returned', 'expired');
CREATE TYPE address_type AS ENUM ('billing', 'shipping', 'both');
CREATE TYPE customer_group AS ENUM ('regular', 'vip', 'wholesale', 'new');
CREATE TYPE supplier_order_status AS ENUM ('draft', 'pending', 'approved', 'shipped', 'received', 'cancelled');
CREATE TYPE payment_terms AS ENUM ('immediate', 'net_15', 'net_30', 'net_60', 'due_on_receipt');
CREATE TYPE ingredient_type AS ENUM ('raw', 'prepared', 'packaged', 'other');
CREATE TYPE notification_type AS ENUM ('order_update', 'low_stock', 'shift_reminder', 'system', 'promotion');
CREATE TYPE activity_action AS ENUM ('created', 'updated', 'deleted', 'restored', 'status_changed', 'logged_in', 'logged_out', 'exported', 'imported');

-- ─────────────────────────────────────────────────────────────────────────────
-- 2. TABLES (with audit columns, soft delete, UUID PKs)
-- ─────────────────────────────────────────────────────────────────────────────

-- 2.1 ── Profiles (extends Supabase auth.users) ──────────────────────────────
CREATE TABLE profiles (
  id            UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name     TEXT,
  avatar_url    TEXT,
  role          user_role NOT NULL DEFAULT 'staff',
  phone         TEXT,
  store_id      UUID,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by    UUID REFERENCES auth.users(id),
  updated_by    UUID REFERENCES auth.users(id),
  deleted_at    TIMESTAMPTZ
);

-- 2.2 ── Stores ──────────────────────────────────────────────────────────────
CREATE TABLE stores (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name          TEXT NOT NULL,
  slug          TEXT NOT NULL,
  address       TEXT,
  phone         TEXT,
  email         TEXT,
  timezone      TEXT NOT NULL DEFAULT 'UTC',
  settings      JSONB NOT NULL DEFAULT '{}',
  is_active     BOOLEAN NOT NULL DEFAULT true,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by    UUID REFERENCES auth.users(id),
  updated_by    UUID REFERENCES auth.users(id),
  deleted_at    TIMESTAMPTZ,

  CONSTRAINT uq_stores_slug UNIQUE (slug)
);

-- 2.3 ── Store Hours ─────────────────────────────────────────────────────────
CREATE TABLE store_hours (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id      UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  day_of_week   SMALLINT NOT NULL,
  open_time     TIME NOT NULL,
  close_time    TIME NOT NULL,
  is_closed     BOOLEAN NOT NULL DEFAULT false,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by    UUID REFERENCES auth.users(id),
  updated_by    UUID REFERENCES auth.users(id),
  deleted_at    TIMESTAMPTZ,

  CONSTRAINT ck_store_hours_day_of_week CHECK (day_of_week BETWEEN 0 AND 6),
  CONSTRAINT ck_store_hours_times CHECK (close_time > open_time),
  CONSTRAINT uq_store_hours_store_day UNIQUE (store_id, day_of_week)
);

-- 2.4 ── Categories (self-referencing hierarchy) ─────────────────────────────
CREATE TABLE categories (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name          TEXT NOT NULL,
  slug          TEXT NOT NULL,
  description   TEXT,
  parent_id     UUID REFERENCES categories(id) ON DELETE SET NULL,
  sort_order    INTEGER NOT NULL DEFAULT 0,
  is_active     BOOLEAN NOT NULL DEFAULT true,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by    UUID REFERENCES auth.users(id),
  updated_by    UUID REFERENCES auth.users(id),
  deleted_at    TIMESTAMPTZ,

  CONSTRAINT uq_categories_slug UNIQUE (slug),
  CONSTRAINT ck_categories_no_self_parent CHECK (id != parent_id)
);

-- 2.5 ── Products ────────────────────────────────────────────────────────────
CREATE TABLE products (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id      UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  category_id   UUID REFERENCES categories(id) ON DELETE SET NULL,
  name          TEXT NOT NULL,
  slug          TEXT NOT NULL,
  description   TEXT,
  price         DECIMAL(10, 2) NOT NULL,
  cost          DECIMAL(10, 2),
  image_url     TEXT,
  is_active     BOOLEAN NOT NULL DEFAULT true,
  is_featured   BOOLEAN NOT NULL DEFAULT false,
  sort_order    INTEGER NOT NULL DEFAULT 0,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by    UUID REFERENCES auth.users(id),
  updated_by    UUID REFERENCES auth.users(id),
  deleted_at    TIMESTAMPTZ,

  CONSTRAINT uq_products_store_slug UNIQUE (store_id, slug),
  CONSTRAINT ck_products_price_positive CHECK (price > 0),
  CONSTRAINT ck_products_cost_positive CHECK (cost IS NULL OR cost >= 0)
);

-- 2.6 ── Product Variants ────────────────────────────────────────────────────
CREATE TABLE product_variants (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id        UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  name              TEXT NOT NULL,
  sku               TEXT,
  price_adjustment  DECIMAL(10, 2) NOT NULL DEFAULT 0,
  cost_adjustment   DECIMAL(10, 2) NOT NULL DEFAULT 0,
  sort_order        INTEGER NOT NULL DEFAULT 0,
  is_active         BOOLEAN NOT NULL DEFAULT true,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by        UUID REFERENCES auth.users(id),
  updated_by        UUID REFERENCES auth.users(id),
  deleted_at        TIMESTAMPTZ,

  CONSTRAINT uq_product_variants_sku UNIQUE (sku),
  CONSTRAINT uq_product_variants_product_name UNIQUE (product_id, name)
);

-- 2.7 ── Tags ────────────────────────────────────────────────────────────────
CREATE TABLE tags (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name          TEXT NOT NULL,
  color         TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by    UUID REFERENCES auth.users(id),
  deleted_at    TIMESTAMPTZ,

  CONSTRAINT uq_tags_name UNIQUE (name)
);

-- 2.8 ── Product Tags (many-to-many) ─────────────────────────────────────────
CREATE TABLE product_tags (
  product_id    UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  tag_id        UUID NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),

  PRIMARY KEY (product_id, tag_id)
);

-- 2.9 ── Inventory ───────────────────────────────────────────────────────────
CREATE TABLE inventory (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id            UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  product_id          UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  variant_id          UUID REFERENCES product_variants(id) ON DELETE CASCADE,
  quantity            DECIMAL(10, 2) NOT NULL DEFAULT 0,
  unit                TEXT NOT NULL DEFAULT 'unit',
  low_stock_threshold DECIMAL(10, 2) NOT NULL DEFAULT 10,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by          UUID REFERENCES auth.users(id),
  updated_by          UUID REFERENCES auth.users(id),
  deleted_at          TIMESTAMPTZ,

  CONSTRAINT ck_inventory_low_stock_threshold CHECK (low_stock_threshold >= 0)
);

-- 2.10 ── Inventory Movements (audit trail) ──────────────────────────────────
CREATE TABLE inventory_movements (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  inventory_id    UUID NOT NULL REFERENCES inventory(id) ON DELETE CASCADE,
  store_id        UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  product_id      UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  variant_id      UUID REFERENCES product_variants(id) ON DELETE SET NULL,
  movement_type   inventory_movement_type NOT NULL,
  quantity        DECIMAL(10, 2) NOT NULL,
  quantity_before DECIMAL(10, 2) NOT NULL,
  quantity_after  DECIMAL(10, 2) NOT NULL,
  reference_type  TEXT,
  reference_id    UUID,
  reason          TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by      UUID REFERENCES auth.users(id),

  CONSTRAINT ck_inventory_movements_quantity CHECK (quantity != 0),
  CONSTRAINT ck_inventory_movements_consistency CHECK (quantity_after = quantity_before + quantity)
);

-- 2.11 ── Customers ──────────────────────────────────────────────────────────
CREATE TABLE customers (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email           TEXT,
  phone           TEXT,
  full_name       TEXT NOT NULL,
  notes           TEXT,
  tax_id          TEXT,
  customer_group  customer_group NOT NULL DEFAULT 'regular',
  total_orders    INTEGER NOT NULL DEFAULT 0,
  total_spent     DECIMAL(10, 2) NOT NULL DEFAULT 0,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by      UUID REFERENCES auth.users(id),
  updated_by      UUID REFERENCES auth.users(id),
  deleted_at      TIMESTAMPTZ,

  CONSTRAINT uq_customers_email UNIQUE (email),
  CONSTRAINT ck_customers_total_spent_non_negative CHECK (total_spent >= 0),
  CONSTRAINT ck_customers_total_orders_non_negative CHECK (total_orders >= 0)
);

-- 2.12 ── Customer Addresses ─────────────────────────────────────────────────
CREATE TABLE customer_addresses (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id   UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  label         TEXT NOT NULL DEFAULT 'Default',
  street        TEXT NOT NULL,
  city          TEXT NOT NULL,
  state         TEXT,
  zip           TEXT,
  country       TEXT NOT NULL DEFAULT 'US',
  address_type  address_type NOT NULL DEFAULT 'both',
  is_default    BOOLEAN NOT NULL DEFAULT false,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by    UUID REFERENCES auth.users(id),
  updated_by    UUID REFERENCES auth.users(id),
  deleted_at    TIMESTAMPTZ
);

-- 2.13 ── Orders ─────────────────────────────────────────────────────────────
CREATE TABLE orders (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id      UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  customer_id   UUID REFERENCES customers(id) ON DELETE SET NULL,
  status        order_status NOT NULL DEFAULT 'pending',
  subtotal      DECIMAL(10, 2) NOT NULL DEFAULT 0,
  tax           DECIMAL(10, 2) NOT NULL DEFAULT 0,
  discount      DECIMAL(10, 2) NOT NULL DEFAULT 0,
  total         DECIMAL(10, 2) NOT NULL DEFAULT 0,
  notes         TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by    UUID REFERENCES auth.users(id),
  updated_by    UUID REFERENCES auth.users(id),
  deleted_at    TIMESTAMPTZ,

  CONSTRAINT ck_orders_subtotal_positive CHECK (subtotal >= 0),
  CONSTRAINT ck_orders_tax_non_negative CHECK (tax >= 0),
  CONSTRAINT ck_orders_discount_non_negative CHECK (discount >= 0),
  CONSTRAINT ck_orders_total_positive CHECK (total >= 0),
  CONSTRAINT ck_orders_total_matches CHECK (total = subtotal + tax - discount)
);

-- 2.14 ── Order Items ────────────────────────────────────────────────────────
CREATE TABLE order_items (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id      UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id    UUID REFERENCES products(id) ON DELETE SET NULL,
  variant_id    UUID REFERENCES product_variants(id) ON DELETE SET NULL,
  product_name  TEXT NOT NULL,
  variant_name  TEXT,
  quantity      INTEGER NOT NULL,
  unit_price    DECIMAL(10, 2) NOT NULL,
  subtotal      DECIMAL(10, 2) NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),

  CONSTRAINT ck_order_items_quantity_positive CHECK (quantity > 0),
  CONSTRAINT ck_order_items_unit_price_positive CHECK (unit_price >= 0),
  CONSTRAINT ck_order_items_subtotal_matches CHECK (subtotal = quantity * unit_price)
);

-- 2.15 ── Order Payments ─────────────────────────────────────────────────────
CREATE TABLE order_payments (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id        UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  payment_method  payment_method NOT NULL,
  payment_status  payment_status NOT NULL DEFAULT 'pending',
  amount          DECIMAL(10, 2) NOT NULL,
  reference_code  TEXT,
  processed_by    UUID REFERENCES auth.users(id),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at      TIMESTAMPTZ,

  CONSTRAINT ck_order_payments_amount_positive CHECK (amount > 0)
);

-- 2.16 ── Order Status History ───────────────────────────────────────────────
CREATE TABLE order_status_history (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id      UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  from_status   order_status,
  to_status     order_status NOT NULL,
  changed_by    UUID REFERENCES auth.users(id),
  reason        TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2.17 ── Employees ──────────────────────────────────────────────────────────
CREATE TABLE employees (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id    UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  store_id      UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  role          user_role NOT NULL DEFAULT 'staff',
  job_title     TEXT,
  hourly_rate   DECIMAL(10, 2),
  salary        DECIMAL(10, 2),
  hire_date     DATE,
  is_active     BOOLEAN NOT NULL DEFAULT true,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by    UUID REFERENCES auth.users(id),
  updated_by    UUID REFERENCES auth.users(id),
  deleted_at    TIMESTAMPTZ,

  CONSTRAINT uq_employees_profile UNIQUE (profile_id),
  CONSTRAINT ck_employees_rate_positive CHECK (hourly_rate IS NULL OR hourly_rate > 0),
  CONSTRAINT ck_employees_salary_positive CHECK (salary IS NULL OR salary > 0)
);

-- 2.18 ── Employee Shifts ────────────────────────────────────────────────────
CREATE TABLE employee_shifts (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id   UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  store_id      UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  day_of_week   SMALLINT NOT NULL,
  start_time    TIME NOT NULL,
  end_time      TIME NOT NULL,
  is_recurring  BOOLEAN NOT NULL DEFAULT true,
  effective_from DATE NOT NULL DEFAULT CURRENT_DATE,
  effective_to   DATE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by    UUID REFERENCES auth.users(id),
  updated_by    UUID REFERENCES auth.users(id),
  deleted_at    TIMESTAMPTZ,

  CONSTRAINT ck_employee_shifts_day_of_week CHECK (day_of_week BETWEEN 0 AND 6),
  CONSTRAINT ck_employee_shifts_times CHECK (end_time > start_time),
  CONSTRAINT ck_employee_shifts_dates CHECK (effective_to IS NULL OR effective_to >= effective_from)
);

-- 2.19 ── Employee Time Entries ──────────────────────────────────────────────
CREATE TABLE employee_time_entries (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id   UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  store_id      UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  clock_in      TIMESTAMPTZ NOT NULL,
  clock_out     TIMESTAMPTZ,
  notes         TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by    UUID REFERENCES auth.users(id),
  updated_by    UUID REFERENCES auth.users(id),

  CONSTRAINT ck_time_entries_clock_out_after_in CHECK (clock_out IS NULL OR clock_out > clock_in)
);

-- 2.20 ── Suppliers ──────────────────────────────────────────────────────────
CREATE TABLE suppliers (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name          TEXT NOT NULL,
  contact_name  TEXT,
  email         TEXT,
  phone         TEXT,
  address       TEXT,
  notes         TEXT,
  payment_terms payment_terms NOT NULL DEFAULT 'net_30',
  is_active     BOOLEAN NOT NULL DEFAULT true,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by    UUID REFERENCES auth.users(id),
  updated_by    UUID REFERENCES auth.users(id),
  deleted_at    TIMESTAMPTZ
);

-- 2.21 ── Supplier Orders ────────────────────────────────────────────────────
CREATE TABLE supplier_orders (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  supplier_id     UUID NOT NULL REFERENCES suppliers(id) ON DELETE CASCADE,
  store_id        UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  status          supplier_order_status NOT NULL DEFAULT 'draft',
  total           DECIMAL(10, 2) NOT NULL DEFAULT 0,
  notes           TEXT,
  ordered_date    DATE NOT NULL DEFAULT CURRENT_DATE,
  expected_date   DATE,
  delivered_date  DATE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by      UUID REFERENCES auth.users(id),
  updated_by      UUID REFERENCES auth.users(id),
  deleted_at      TIMESTAMPTZ,

  CONSTRAINT ck_supplier_orders_total_positive CHECK (total >= 0),
  CONSTRAINT ck_supplier_orders_dates CHECK (delivered_date IS NULL OR delivered_date >= ordered_date)
);

-- 2.22 ── Supplier Order Items ───────────────────────────────────────────────
CREATE TABLE supplier_order_items (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  supplier_order_id   UUID NOT NULL REFERENCES supplier_orders(id) ON DELETE CASCADE,
  product_id          UUID REFERENCES products(id) ON DELETE SET NULL,
  product_name        TEXT NOT NULL,
  quantity            DECIMAL(10, 2) NOT NULL,
  unit                TEXT NOT NULL DEFAULT 'unit',
  unit_price          DECIMAL(10, 2) NOT NULL,
  subtotal            DECIMAL(10, 2) NOT NULL,
  received_quantity   DECIMAL(10, 2) NOT NULL DEFAULT 0,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),

  CONSTRAINT ck_supplier_order_items_quantity_positive CHECK (quantity > 0),
  CONSTRAINT ck_supplier_order_items_unit_price_positive CHECK (unit_price >= 0),
  CONSTRAINT ck_supplier_order_items_subtotal_matches CHECK (subtotal = quantity * unit_price),
  CONSTRAINT ck_supplier_order_items_received CHECK (received_quantity >= 0)
);

-- 2.23 ── Recipes ────────────────────────────────────────────────────────────
CREATE TABLE recipes (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id      UUID UNIQUE NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  name            TEXT NOT NULL,
  instructions    TEXT,
  yield_quantity  INTEGER NOT NULL DEFAULT 1,
  yield_unit      TEXT NOT NULL DEFAULT 'unit',
  cost_per_unit   DECIMAL(10, 2),
  labor_cost      DECIMAL(10, 2) NOT NULL DEFAULT 0,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by      UUID REFERENCES auth.users(id),
  updated_by      UUID REFERENCES auth.users(id),
  deleted_at      TIMESTAMPTZ,

  CONSTRAINT ck_recipes_yield_quantity_positive CHECK (yield_quantity > 0),
  CONSTRAINT ck_recipes_cost_per_unit_positive CHECK (cost_per_unit IS NULL OR cost_per_unit >= 0),
  CONSTRAINT ck_recipes_labor_cost_positive CHECK (labor_cost >= 0)
);

-- 2.24 ── Recipe Ingredients ─────────────────────────────────────────────────
CREATE TABLE recipe_ingredients (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recipe_id       UUID NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
  product_id      UUID REFERENCES products(id) ON DELETE SET NULL,
  name            TEXT NOT NULL,
  quantity        DECIMAL(10, 2) NOT NULL,
  unit            TEXT NOT NULL,
  cost            DECIMAL(10, 2),
  ingredient_type ingredient_type NOT NULL DEFAULT 'raw',
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by      UUID REFERENCES auth.users(id),
  updated_by      UUID REFERENCES auth.users(id),
  deleted_at      TIMESTAMPTZ,

  CONSTRAINT ck_recipe_ingredients_quantity_positive CHECK (quantity > 0),
  CONSTRAINT ck_recipe_ingredients_cost_positive CHECK (cost IS NULL OR cost >= 0)
);

-- 2.25 ── Activity Log (immutable audit trail) ───────────────────────────────
CREATE TABLE activity_log (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id      UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  action        activity_action NOT NULL,
  entity_type   TEXT NOT NULL,
  entity_id     UUID,
  old_values    JSONB,
  new_values    JSONB,
  ip_address    TEXT,
  user_agent    TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2.26 ── Notifications ──────────────────────────────────────────────────────
CREATE TABLE notifications (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type          notification_type NOT NULL DEFAULT 'system',
  title         TEXT NOT NULL,
  body          TEXT,
  link          TEXT,
  is_read       BOOLEAN NOT NULL DEFAULT false,
  read_at       TIMESTAMPTZ,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at    TIMESTAMPTZ
);

-- 2.27 ── User Sessions ──────────────────────────────────────────────────────
CREATE TABLE user_sessions (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  ip_address      TEXT,
  user_agent      TEXT,
  last_active_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at      TIMESTAMPTZ NOT NULL,
  is_revoked      BOOLEAN NOT NULL DEFAULT false,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),

  CONSTRAINT ck_user_sessions_expires_future CHECK (expires_at > created_at)
);

-- ─────────────────────────────────────────────────────────────────────────────
-- 3. INDEXES
-- ─────────────────────────────────────────────────────────────────────────────

-- 3.1 Profiles
CREATE INDEX idx_profiles_store_id ON profiles(store_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_profiles_role ON profiles(role) WHERE deleted_at IS NULL;

-- 3.2 Stores
CREATE INDEX idx_stores_is_active ON stores(is_active) WHERE deleted_at IS NULL;

-- 3.3 Store Hours
CREATE INDEX idx_store_hours_store_id ON store_hours(store_id) WHERE deleted_at IS NULL;

-- 3.4 Categories
CREATE INDEX idx_categories_parent_id ON categories(parent_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_categories_sort_order ON categories(sort_order);

-- 3.5 Products
CREATE INDEX idx_products_store_id ON products(store_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_products_category_id ON products(category_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_products_is_active ON products(is_active) WHERE deleted_at IS NULL;
CREATE INDEX idx_products_is_featured ON products(is_featured) WHERE deleted_at IS NULL;
CREATE INDEX idx_products_name_search ON products USING gin(to_tsvector('english', name));
CREATE INDEX idx_products_store_active ON products(store_id) WHERE is_active = true AND deleted_at IS NULL;

-- 3.6 Product Variants
CREATE INDEX idx_product_variants_product_id ON product_variants(product_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_product_variants_is_active ON product_variants(is_active) WHERE deleted_at IS NULL;

-- 3.7 Product Tags
CREATE INDEX idx_product_tags_tag_id ON product_tags(tag_id);

-- 3.8 Inventory
CREATE INDEX idx_inventory_store_id ON inventory(store_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_inventory_product_id ON inventory(product_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_inventory_variant_id ON inventory(variant_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_inventory_low_stock ON inventory(store_id, product_id) WHERE quantity <= low_stock_threshold AND deleted_at IS NULL;
CREATE UNIQUE INDEX uq_inventory_store_product_variant ON inventory (store_id, product_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid)) WHERE deleted_at IS NULL;

-- 3.9 Inventory Movements
CREATE INDEX idx_inventory_movements_inventory_id ON inventory_movements(inventory_id);
CREATE INDEX idx_inventory_movements_store_id ON inventory_movements(store_id);
CREATE INDEX idx_inventory_movements_product_id ON inventory_movements(product_id);
CREATE INDEX idx_inventory_movements_type ON inventory_movements(movement_type);
CREATE INDEX idx_inventory_movements_created_at ON inventory_movements(created_at DESC);
CREATE INDEX idx_inventory_movements_reference ON inventory_movements(reference_type, reference_id);

-- 3.10 Customers
CREATE INDEX idx_customers_email ON customers(email) WHERE deleted_at IS NULL;
CREATE INDEX idx_customers_phone ON customers(phone) WHERE deleted_at IS NULL;
CREATE INDEX idx_customers_group ON customers(customer_group) WHERE deleted_at IS NULL;
CREATE INDEX idx_customers_name_search ON customers USING gin(to_tsvector('english', full_name));

-- 3.11 Customer Addresses
CREATE INDEX idx_customer_addresses_customer ON customer_addresses(customer_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_customer_addresses_default ON customer_addresses(customer_id, is_default) WHERE is_default = true AND deleted_at IS NULL;

-- 3.12 Orders
CREATE INDEX idx_orders_store_id ON orders(store_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_orders_customer_id ON orders(customer_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_orders_status ON orders(status) WHERE deleted_at IS NULL;
CREATE INDEX idx_orders_created_by ON orders(created_by) WHERE deleted_at IS NULL;
CREATE INDEX idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX idx_orders_store_status ON orders(store_id, status) WHERE deleted_at IS NULL;

-- 3.13 Order Items
CREATE INDEX idx_order_items_order_id ON order_items(order_id);
CREATE INDEX idx_order_items_product_id ON order_items(product_id);

-- 3.14 Order Payments
CREATE INDEX idx_order_payments_order_id ON order_payments(order_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_order_payments_status ON order_payments(payment_status);

-- 3.15 Order Status History
CREATE INDEX idx_order_status_history_order ON order_status_history(order_id);
CREATE INDEX idx_order_status_history_created ON order_status_history(created_at DESC);

-- 3.16 Employees
CREATE INDEX idx_employees_store_id ON employees(store_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_employees_profile_id ON employees(profile_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_employees_role ON employees(role) WHERE deleted_at IS NULL;
CREATE INDEX idx_employees_active ON employees(is_active) WHERE deleted_at IS NULL;

-- 3.17 Employee Shifts
CREATE INDEX idx_employee_shifts_employee ON employee_shifts(employee_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_employee_shifts_store ON employee_shifts(store_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_employee_shifts_day ON employee_shifts(day_of_week);

-- 3.18 Employee Time Entries
CREATE INDEX idx_employee_time_entries_employee ON employee_time_entries(employee_id);
CREATE INDEX idx_employee_time_entries_store ON employee_time_entries(store_id);
CREATE INDEX idx_employee_time_entries_clock_in ON employee_time_entries(clock_in DESC);
CREATE INDEX idx_employee_time_entries_date ON employee_time_entries(((clock_in AT TIME ZONE 'UTC')::date));

-- 3.19 Suppliers
CREATE INDEX idx_suppliers_is_active ON suppliers(is_active) WHERE deleted_at IS NULL;
CREATE INDEX idx_suppliers_name_search ON suppliers USING gin(to_tsvector('english', name));

-- 3.20 Supplier Orders
CREATE INDEX idx_supplier_orders_supplier ON supplier_orders(supplier_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_supplier_orders_store ON supplier_orders(store_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_supplier_orders_status ON supplier_orders(status) WHERE deleted_at IS NULL;
CREATE INDEX idx_supplier_orders_expected ON supplier_orders(expected_date) WHERE status IN ('pending', 'approved') AND deleted_at IS NULL;

-- 3.21 Supplier Order Items
CREATE INDEX idx_supplier_order_items_order ON supplier_order_items(supplier_order_id);
CREATE INDEX idx_supplier_order_items_product ON supplier_order_items(product_id);

-- 3.22 Recipes
CREATE INDEX idx_recipes_product_id ON recipes(product_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_recipes_name_search ON recipes USING gin(to_tsvector('english', name));

-- 3.23 Recipe Ingredients
CREATE INDEX idx_recipe_ingredients_recipe ON recipe_ingredients(recipe_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_recipe_ingredients_product ON recipe_ingredients(product_id);

-- 3.24 Activity Log
CREATE INDEX idx_activity_log_actor ON activity_log(actor_id);
CREATE INDEX idx_activity_log_entity ON activity_log(entity_type, entity_id);
CREATE INDEX idx_activity_log_action ON activity_log(action);
CREATE INDEX idx_activity_log_created ON activity_log(created_at DESC);

-- 3.25 Notifications
CREATE INDEX idx_notifications_user ON notifications(user_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_notifications_unread ON notifications(user_id, is_read) WHERE is_read = false AND deleted_at IS NULL;
CREATE INDEX idx_notifications_type ON notifications(type);

-- 3.26 User Sessions
CREATE INDEX idx_user_sessions_user ON user_sessions(user_id);
CREATE INDEX idx_user_sessions_active ON user_sessions(user_id) WHERE is_revoked = false;

-- ─────────────────────────────────────────────────────────────────────────────
-- 4. TRIGGERS (auto-update updated_at)
-- ─────────────────────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION fn_update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_profiles_before_update
  BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION fn_update_updated_at();
CREATE TRIGGER trg_stores_before_update
  BEFORE UPDATE ON stores FOR EACH ROW EXECUTE FUNCTION fn_update_updated_at();
CREATE TRIGGER trg_store_hours_before_update
  BEFORE UPDATE ON store_hours FOR EACH ROW EXECUTE FUNCTION fn_update_updated_at();
CREATE TRIGGER trg_categories_before_update
  BEFORE UPDATE ON categories FOR EACH ROW EXECUTE FUNCTION fn_update_updated_at();
CREATE TRIGGER trg_products_before_update
  BEFORE UPDATE ON products FOR EACH ROW EXECUTE FUNCTION fn_update_updated_at();
CREATE TRIGGER trg_product_variants_before_update
  BEFORE UPDATE ON product_variants FOR EACH ROW EXECUTE FUNCTION fn_update_updated_at();
CREATE TRIGGER trg_inventory_before_update
  BEFORE UPDATE ON inventory FOR EACH ROW EXECUTE FUNCTION fn_update_updated_at();
CREATE TRIGGER trg_customers_before_update
  BEFORE UPDATE ON customers FOR EACH ROW EXECUTE FUNCTION fn_update_updated_at();
CREATE TRIGGER trg_customer_addresses_before_update
  BEFORE UPDATE ON customer_addresses FOR EACH ROW EXECUTE FUNCTION fn_update_updated_at();
CREATE TRIGGER trg_orders_before_update
  BEFORE UPDATE ON orders FOR EACH ROW EXECUTE FUNCTION fn_update_updated_at();
CREATE TRIGGER trg_order_payments_before_update
  BEFORE UPDATE ON order_payments FOR EACH ROW EXECUTE FUNCTION fn_update_updated_at();
CREATE TRIGGER trg_employees_before_update
  BEFORE UPDATE ON employees FOR EACH ROW EXECUTE FUNCTION fn_update_updated_at();
CREATE TRIGGER trg_employee_shifts_before_update
  BEFORE UPDATE ON employee_shifts FOR EACH ROW EXECUTE FUNCTION fn_update_updated_at();
CREATE TRIGGER trg_employee_time_entries_before_update
  BEFORE UPDATE ON employee_time_entries FOR EACH ROW EXECUTE FUNCTION fn_update_updated_at();
CREATE TRIGGER trg_suppliers_before_update
  BEFORE UPDATE ON suppliers FOR EACH ROW EXECUTE FUNCTION fn_update_updated_at();
CREATE TRIGGER trg_supplier_orders_before_update
  BEFORE UPDATE ON supplier_orders FOR EACH ROW EXECUTE FUNCTION fn_update_updated_at();
CREATE TRIGGER trg_recipes_before_update
  BEFORE UPDATE ON recipes FOR EACH ROW EXECUTE FUNCTION fn_update_updated_at();
CREATE TRIGGER trg_recipe_ingredients_before_update
  BEFORE UPDATE ON recipe_ingredients FOR EACH ROW EXECUTE FUNCTION fn_update_updated_at();

-- ─────────────────────────────────────────────────────────────────────────────
-- 5. AUTO-CREATE PROFILE ON USER SIGNUP
-- ─────────────────────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION fn_handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data ->> 'full_name',
    NEW.raw_user_meta_data ->> 'avatar_url'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER trg_auth_users_after_insert
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION fn_handle_new_user();

-- ─────────────────────────────────────────────────────────────────────────────
-- 6. LOG ACTIVITY FUNCTION
-- ─────────────────────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION fn_log_activity()
RETURNS TRIGGER AS $$
DECLARE
  v_action activity_action;
BEGIN
  IF TG_OP = 'INSERT' THEN
    v_action := 'created';
  ELSIF TG_OP = 'UPDATE' THEN
    IF OLD.deleted_at IS NULL AND NEW.deleted_at IS NOT NULL THEN
      v_action := 'deleted';
    ELSIF OLD.deleted_at IS NOT NULL AND NEW.deleted_at IS NULL THEN
      v_action := 'restored';
    ELSE
      v_action := 'updated';
    END IF;
  ELSIF TG_OP = 'DELETE' THEN
    v_action := 'deleted';
  END IF;

  INSERT INTO activity_log (actor_id, action, entity_type, entity_id, old_values, new_values)
  VALUES (
    auth.uid(),
    v_action,
    TG_TABLE_NAME,
    COALESCE(NEW.id, OLD.id),
    CASE WHEN TG_OP IN ('UPDATE', 'DELETE') THEN to_jsonb(OLD) ELSE NULL END,
    CASE WHEN TG_OP IN ('INSERT', 'UPDATE') THEN to_jsonb(NEW) ELSE NULL END
  );

  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
