-- Migration: 00002_rls_policies
-- Description: Row Level Security policies for BakeryOS
-- Replaces: Previous partial RLS implementation with comprehensive coverage
-- Idempotent: Uses DROP POLICY IF EXISTS + CREATE OR REPLACE FUNCTION

-- ============================================================================
-- 1. HELPER FUNCTION
-- ============================================================================

-- authorize_role checks if the current authenticated user has at least the
-- specified role in the admin > manager > staff hierarchy.
-- Returns false if the user is unauthenticated or has no profile.
CREATE OR REPLACE FUNCTION public.authorize_role(required_role user_role)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    IF auth.uid() IS NULL THEN
        RETURN false;
    END IF;
    RETURN EXISTS (
        SELECT 1
        FROM public.profiles
        WHERE id = auth.uid()
        AND CASE required_role
            WHEN 'admin'   THEN role = 'admin'
            WHEN 'manager' THEN role IN ('admin', 'manager')
            WHEN 'staff'   THEN role IN ('admin', 'manager', 'staff')
            ELSE false
        END
    );
END;
$$;

-- ============================================================================
-- 2. ENABLE ROW LEVEL SECURITY ON ALL TABLES
-- ============================================================================

ALTER TABLE public.profiles               ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stores                 ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.store_hours            ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories             ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products               ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_variants       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tags                   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_tags           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory              ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_movements    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers              ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customer_addresses     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders                 ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items            ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_payments         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_status_history   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.employees              ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.employee_shifts        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.employee_time_entries  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.suppliers              ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.supplier_orders        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.supplier_order_items   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recipes                ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recipe_ingredients     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_log           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_sessions          ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- 3. PROFILES
-- Users can read/update own profile. Admin/manager can read all.
-- Admin can update any. Users can insert own on signup.
-- ============================================================================

DROP POLICY IF EXISTS profiles_select_own ON public.profiles;
CREATE POLICY profiles_select_own ON public.profiles FOR SELECT
USING (auth.uid() = id);

DROP POLICY IF EXISTS profiles_select_all ON public.profiles;
CREATE POLICY profiles_select_all ON public.profiles FOR SELECT
USING (authorize_role('manager'));

DROP POLICY IF EXISTS profiles_insert_own ON public.profiles;
CREATE POLICY profiles_insert_own ON public.profiles FOR INSERT
WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS profiles_update_own ON public.profiles;
CREATE POLICY profiles_update_own ON public.profiles FOR UPDATE
USING (auth.uid() = id)
WITH CHECK (
    auth.uid() = id
    AND (
        authorize_role('admin')
        OR role = (SELECT p.role FROM public.profiles p WHERE p.id = auth.uid())
    )
);

DROP POLICY IF EXISTS profiles_update_admin ON public.profiles;
CREATE POLICY profiles_update_admin ON public.profiles FOR UPDATE
USING (authorize_role('admin'))
WITH CHECK (authorize_role('admin'));

-- ============================================================================
-- 4. STORES
-- All authenticated can read active (not soft-deleted). Admin can CRUD.
-- ============================================================================

DROP POLICY IF EXISTS stores_select_active ON public.stores;
CREATE POLICY stores_select_active ON public.stores FOR SELECT
USING (auth.uid() IS NOT NULL AND deleted_at IS NULL);

DROP POLICY IF EXISTS stores_select_admin ON public.stores;
CREATE POLICY stores_select_admin ON public.stores FOR SELECT
USING (authorize_role('admin'));

DROP POLICY IF EXISTS stores_insert ON public.stores;
CREATE POLICY stores_insert ON public.stores FOR INSERT
WITH CHECK (authorize_role('admin'));

DROP POLICY IF EXISTS stores_update ON public.stores;
CREATE POLICY stores_update ON public.stores FOR UPDATE
USING (authorize_role('admin'))
WITH CHECK (authorize_role('admin'));

DROP POLICY IF EXISTS stores_delete ON public.stores;
CREATE POLICY stores_delete ON public.stores FOR DELETE
USING (authorize_role('admin'));

-- ============================================================================
-- 5. STORE HOURS
-- All authenticated can read. Admin can CRUD.
-- ============================================================================

DROP POLICY IF EXISTS store_hours_select ON public.store_hours;
CREATE POLICY store_hours_select ON public.store_hours FOR SELECT
USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS store_hours_insert ON public.store_hours;
CREATE POLICY store_hours_insert ON public.store_hours FOR INSERT
WITH CHECK (authorize_role('admin'));

DROP POLICY IF EXISTS store_hours_update ON public.store_hours;
CREATE POLICY store_hours_update ON public.store_hours FOR UPDATE
USING (authorize_role('admin'))
WITH CHECK (authorize_role('admin'));

DROP POLICY IF EXISTS store_hours_delete ON public.store_hours;
CREATE POLICY store_hours_delete ON public.store_hours FOR DELETE
USING (authorize_role('admin'));

-- ============================================================================
-- 6. CATEGORIES
-- All authenticated can read active. Manager+ can CRUD.
-- ============================================================================

DROP POLICY IF EXISTS categories_select_active ON public.categories;
CREATE POLICY categories_select_active ON public.categories FOR SELECT
USING (auth.uid() IS NOT NULL AND deleted_at IS NULL);

DROP POLICY IF EXISTS categories_select_all ON public.categories;
CREATE POLICY categories_select_all ON public.categories FOR SELECT
USING (authorize_role('manager'));

DROP POLICY IF EXISTS categories_insert ON public.categories;
CREATE POLICY categories_insert ON public.categories FOR INSERT
WITH CHECK (authorize_role('manager'));

DROP POLICY IF EXISTS categories_update ON public.categories;
CREATE POLICY categories_update ON public.categories FOR UPDATE
USING (authorize_role('manager'))
WITH CHECK (authorize_role('manager'));

DROP POLICY IF EXISTS categories_delete ON public.categories;
CREATE POLICY categories_delete ON public.categories FOR DELETE
USING (authorize_role('manager'));

-- ============================================================================
-- 7. PRODUCTS
-- All authenticated can read active. Manager+ can CRUD. Staff can read all.
-- ============================================================================

DROP POLICY IF EXISTS products_select_active ON public.products;
CREATE POLICY products_select_active ON public.products FOR SELECT
USING (auth.uid() IS NOT NULL AND deleted_at IS NULL);

DROP POLICY IF EXISTS products_select_staff ON public.products;
CREATE POLICY products_select_staff ON public.products FOR SELECT
USING (authorize_role('staff'));

DROP POLICY IF EXISTS products_insert ON public.products;
CREATE POLICY products_insert ON public.products FOR INSERT
WITH CHECK (authorize_role('manager'));

DROP POLICY IF EXISTS products_update ON public.products;
CREATE POLICY products_update ON public.products FOR UPDATE
USING (authorize_role('manager'))
WITH CHECK (authorize_role('manager'));

DROP POLICY IF EXISTS products_delete ON public.products;
CREATE POLICY products_delete ON public.products FOR DELETE
USING (authorize_role('manager'));

-- ============================================================================
-- 8. PRODUCT VARIANTS
-- Same policies as products.
-- ============================================================================

DROP POLICY IF EXISTS product_variants_select_active ON public.product_variants;
CREATE POLICY product_variants_select_active ON public.product_variants FOR SELECT
USING (auth.uid() IS NOT NULL AND deleted_at IS NULL);

DROP POLICY IF EXISTS product_variants_select_staff ON public.product_variants;
CREATE POLICY product_variants_select_staff ON public.product_variants FOR SELECT
USING (authorize_role('staff'));

DROP POLICY IF EXISTS product_variants_insert ON public.product_variants;
CREATE POLICY product_variants_insert ON public.product_variants FOR INSERT
WITH CHECK (authorize_role('manager'));

DROP POLICY IF EXISTS product_variants_update ON public.product_variants;
CREATE POLICY product_variants_update ON public.product_variants FOR UPDATE
USING (authorize_role('manager'))
WITH CHECK (authorize_role('manager'));

DROP POLICY IF EXISTS product_variants_delete ON public.product_variants;
CREATE POLICY product_variants_delete ON public.product_variants FOR DELETE
USING (authorize_role('manager'));

-- ============================================================================
-- 9. TAGS
-- All authenticated can read. Manager+ can CRUD.
-- ============================================================================

DROP POLICY IF EXISTS tags_select ON public.tags;
CREATE POLICY tags_select ON public.tags FOR SELECT
USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS tags_insert ON public.tags;
CREATE POLICY tags_insert ON public.tags FOR INSERT
WITH CHECK (authorize_role('manager'));

DROP POLICY IF EXISTS tags_update ON public.tags;
CREATE POLICY tags_update ON public.tags FOR UPDATE
USING (authorize_role('manager'))
WITH CHECK (authorize_role('manager'));

DROP POLICY IF EXISTS tags_delete ON public.tags;
CREATE POLICY tags_delete ON public.tags FOR DELETE
USING (authorize_role('manager'));

-- ============================================================================
-- 10. PRODUCT TAGS
-- Same policies as tags.
-- ============================================================================

DROP POLICY IF EXISTS product_tags_select ON public.product_tags;
CREATE POLICY product_tags_select ON public.product_tags FOR SELECT
USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS product_tags_insert ON public.product_tags;
CREATE POLICY product_tags_insert ON public.product_tags FOR INSERT
WITH CHECK (authorize_role('manager'));

DROP POLICY IF EXISTS product_tags_update ON public.product_tags;
CREATE POLICY product_tags_update ON public.product_tags FOR UPDATE
USING (authorize_role('manager'))
WITH CHECK (authorize_role('manager'));

DROP POLICY IF EXISTS product_tags_delete ON public.product_tags;
CREATE POLICY product_tags_delete ON public.product_tags FOR DELETE
USING (authorize_role('manager'));

-- ============================================================================
-- 11. INVENTORY
-- All authenticated can read. Manager+ can CRUD.
-- ============================================================================

DROP POLICY IF EXISTS inventory_select ON public.inventory;
CREATE POLICY inventory_select ON public.inventory FOR SELECT
USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS inventory_insert ON public.inventory;
CREATE POLICY inventory_insert ON public.inventory FOR INSERT
WITH CHECK (authorize_role('manager'));

DROP POLICY IF EXISTS inventory_update ON public.inventory;
CREATE POLICY inventory_update ON public.inventory FOR UPDATE
USING (authorize_role('manager'))
WITH CHECK (authorize_role('manager'));

DROP POLICY IF EXISTS inventory_delete ON public.inventory;
CREATE POLICY inventory_delete ON public.inventory FOR DELETE
USING (authorize_role('manager'));

-- ============================================================================
-- 12. INVENTORY MOVEMENTS
-- All authenticated can read. Manager+ can create (system).
-- Admin can read all (redundant with all-auth but explicit).
-- ============================================================================

DROP POLICY IF EXISTS inventory_movements_select ON public.inventory_movements;
CREATE POLICY inventory_movements_select ON public.inventory_movements FOR SELECT
USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS inventory_movements_select_admin ON public.inventory_movements;
CREATE POLICY inventory_movements_select_admin ON public.inventory_movements FOR SELECT
USING (authorize_role('admin'));

DROP POLICY IF EXISTS inventory_movements_insert ON public.inventory_movements;
CREATE POLICY inventory_movements_insert ON public.inventory_movements FOR INSERT
WITH CHECK (authorize_role('manager'));

-- ============================================================================
-- 13. CUSTOMERS
-- All authenticated can read/create. Manager+ can update. Admin can delete.
-- ============================================================================

DROP POLICY IF EXISTS customers_select ON public.customers;
CREATE POLICY customers_select ON public.customers FOR SELECT
USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS customers_insert ON public.customers;
CREATE POLICY customers_insert ON public.customers FOR INSERT
WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS customers_update ON public.customers;
CREATE POLICY customers_update ON public.customers FOR UPDATE
USING (authorize_role('manager'))
WITH CHECK (authorize_role('manager'));

DROP POLICY IF EXISTS customers_delete ON public.customers;
CREATE POLICY customers_delete ON public.customers FOR DELETE
USING (authorize_role('admin'));

-- ============================================================================
-- 14. CUSTOMER ADDRESSES
-- All authenticated can read/create. Manager+ can update.
-- ============================================================================

DROP POLICY IF EXISTS customer_addresses_select ON public.customer_addresses;
CREATE POLICY customer_addresses_select ON public.customer_addresses FOR SELECT
USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS customer_addresses_insert ON public.customer_addresses;
CREATE POLICY customer_addresses_insert ON public.customer_addresses FOR INSERT
WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS customer_addresses_update ON public.customer_addresses;
CREATE POLICY customer_addresses_update ON public.customer_addresses FOR UPDATE
USING (authorize_role('manager'))
WITH CHECK (authorize_role('manager'));

-- ============================================================================
-- 15. ORDERS
-- All authenticated can read/create. Manager+ can update status.
-- Admin can delete.
-- ============================================================================

DROP POLICY IF EXISTS orders_select ON public.orders;
CREATE POLICY orders_select ON public.orders FOR SELECT
USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS orders_insert ON public.orders;
CREATE POLICY orders_insert ON public.orders FOR INSERT
WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS orders_update ON public.orders;
CREATE POLICY orders_update ON public.orders FOR UPDATE
USING (authorize_role('manager'))
WITH CHECK (authorize_role('manager'));

DROP POLICY IF EXISTS orders_delete ON public.orders;
CREATE POLICY orders_delete ON public.orders FOR DELETE
USING (authorize_role('admin'));

-- ============================================================================
-- 16. ORDER ITEMS
-- Same as orders (read with order, create with order).
-- ============================================================================

DROP POLICY IF EXISTS order_items_select ON public.order_items;
CREATE POLICY order_items_select ON public.order_items FOR SELECT
USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS order_items_insert ON public.order_items;
CREATE POLICY order_items_insert ON public.order_items FOR INSERT
WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS order_items_update ON public.order_items;
CREATE POLICY order_items_update ON public.order_items FOR UPDATE
USING (authorize_role('manager'))
WITH CHECK (authorize_role('manager'));

DROP POLICY IF EXISTS order_items_delete ON public.order_items;
CREATE POLICY order_items_delete ON public.order_items FOR DELETE
USING (authorize_role('admin'));

-- ============================================================================
-- 17. ORDER PAYMENTS
-- Same as orders.
-- ============================================================================

DROP POLICY IF EXISTS order_payments_select ON public.order_payments;
CREATE POLICY order_payments_select ON public.order_payments FOR SELECT
USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS order_payments_insert ON public.order_payments;
CREATE POLICY order_payments_insert ON public.order_payments FOR INSERT
WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS order_payments_update ON public.order_payments;
CREATE POLICY order_payments_update ON public.order_payments FOR UPDATE
USING (authorize_role('manager'))
WITH CHECK (authorize_role('manager'));

DROP POLICY IF EXISTS order_payments_delete ON public.order_payments;
CREATE POLICY order_payments_delete ON public.order_payments FOR DELETE
USING (authorize_role('admin'));

-- ============================================================================
-- 18. ORDER STATUS HISTORY
-- All authenticated can read. System inserts via trigger (no user policy).
-- ============================================================================

DROP POLICY IF EXISTS order_status_history_select ON public.order_status_history;
CREATE POLICY order_status_history_select ON public.order_status_history FOR SELECT
USING (auth.uid() IS NOT NULL);

-- No INSERT/UPDATE/DELETE policies — handled by SECURITY DEFINER triggers

-- ============================================================================
-- 19. EMPLOYEES
-- Users can read own. Manager+ can read all. Admin can CRUD.
-- ============================================================================

DROP POLICY IF EXISTS employees_select_own ON public.employees;
CREATE POLICY employees_select_own ON public.employees FOR SELECT
USING (profile_id = auth.uid());

DROP POLICY IF EXISTS employees_select_all ON public.employees;
CREATE POLICY employees_select_all ON public.employees FOR SELECT
USING (authorize_role('manager'));

DROP POLICY IF EXISTS employees_insert ON public.employees;
CREATE POLICY employees_insert ON public.employees FOR INSERT
WITH CHECK (authorize_role('admin'));

DROP POLICY IF EXISTS employees_update ON public.employees;
CREATE POLICY employees_update ON public.employees FOR UPDATE
USING (authorize_role('admin'))
WITH CHECK (authorize_role('admin'));

DROP POLICY IF EXISTS employees_delete ON public.employees;
CREATE POLICY employees_delete ON public.employees FOR DELETE
USING (authorize_role('admin'));

-- ============================================================================
-- 20. EMPLOYEE SHIFTS
-- Users can read own. Manager+ can CRUD their store employees.
-- ============================================================================

DROP POLICY IF EXISTS employee_shifts_select_own ON public.employee_shifts;
CREATE POLICY employee_shifts_select_own ON public.employee_shifts FOR SELECT
USING (employee_id IN (SELECT id FROM public.employees WHERE profile_id = auth.uid()));

DROP POLICY IF EXISTS employee_shifts_select_manager ON public.employee_shifts;
CREATE POLICY employee_shifts_select_manager ON public.employee_shifts FOR SELECT
USING (
    authorize_role('manager')
    AND employee_id IN (
        SELECT e.id FROM public.employees e
        WHERE e.store_id IN (
            SELECT e2.store_id FROM public.employees e2 WHERE e2.profile_id = auth.uid()
        )
    )
);

DROP POLICY IF EXISTS employee_shifts_insert_manager ON public.employee_shifts;
CREATE POLICY employee_shifts_insert_manager ON public.employee_shifts FOR INSERT
WITH CHECK (
    authorize_role('manager')
    AND employee_id IN (
        SELECT e.id FROM public.employees e
        WHERE e.store_id IN (
            SELECT e2.store_id FROM public.employees e2 WHERE e2.profile_id = auth.uid()
        )
    )
);

DROP POLICY IF EXISTS employee_shifts_update_manager ON public.employee_shifts;
CREATE POLICY employee_shifts_update_manager ON public.employee_shifts FOR UPDATE
USING (
    authorize_role('manager')
    AND employee_id IN (
        SELECT e.id FROM public.employees e
        WHERE e.store_id IN (
            SELECT e2.store_id FROM public.employees e2 WHERE e2.profile_id = auth.uid()
        )
    )
)
WITH CHECK (
    authorize_role('manager')
    AND employee_id IN (
        SELECT e.id FROM public.employees e
        WHERE e.store_id IN (
            SELECT e2.store_id FROM public.employees e2 WHERE e2.profile_id = auth.uid()
        )
    )
);

DROP POLICY IF EXISTS employee_shifts_delete_manager ON public.employee_shifts;
CREATE POLICY employee_shifts_delete_manager ON public.employee_shifts FOR DELETE
USING (
    authorize_role('manager')
    AND employee_id IN (
        SELECT e.id FROM public.employees e
        WHERE e.store_id IN (
            SELECT e2.store_id FROM public.employees e2 WHERE e2.profile_id = auth.uid()
        )
    )
);

-- ============================================================================
-- 21. EMPLOYEE TIME ENTRIES
-- Users can read/insert own. Manager+ can read all in store.
-- ============================================================================

DROP POLICY IF EXISTS employee_time_entries_select_own ON public.employee_time_entries;
CREATE POLICY employee_time_entries_select_own ON public.employee_time_entries FOR SELECT
USING (employee_id IN (SELECT id FROM public.employees WHERE profile_id = auth.uid()));

DROP POLICY IF EXISTS employee_time_entries_insert_own ON public.employee_time_entries;
CREATE POLICY employee_time_entries_insert_own ON public.employee_time_entries FOR INSERT
WITH CHECK (employee_id IN (SELECT id FROM public.employees WHERE profile_id = auth.uid()));

DROP POLICY IF EXISTS employee_time_entries_select_manager ON public.employee_time_entries;
CREATE POLICY employee_time_entries_select_manager ON public.employee_time_entries FOR SELECT
USING (authorize_role('manager'));

-- ============================================================================
-- 22. SUPPLIERS
-- All authenticated can read. Manager+ can CRUD.
-- ============================================================================

DROP POLICY IF EXISTS suppliers_select ON public.suppliers;
CREATE POLICY suppliers_select ON public.suppliers FOR SELECT
USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS suppliers_insert ON public.suppliers;
CREATE POLICY suppliers_insert ON public.suppliers FOR INSERT
WITH CHECK (authorize_role('manager'));

DROP POLICY IF EXISTS suppliers_update ON public.suppliers;
CREATE POLICY suppliers_update ON public.suppliers FOR UPDATE
USING (authorize_role('manager'))
WITH CHECK (authorize_role('manager'));

DROP POLICY IF EXISTS suppliers_delete ON public.suppliers;
CREATE POLICY suppliers_delete ON public.suppliers FOR DELETE
USING (authorize_role('manager'));

-- ============================================================================
-- 23. SUPPLIER ORDERS
-- Same as suppliers.
-- ============================================================================

DROP POLICY IF EXISTS supplier_orders_select ON public.supplier_orders;
CREATE POLICY supplier_orders_select ON public.supplier_orders FOR SELECT
USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS supplier_orders_insert ON public.supplier_orders;
CREATE POLICY supplier_orders_insert ON public.supplier_orders FOR INSERT
WITH CHECK (authorize_role('manager'));

DROP POLICY IF EXISTS supplier_orders_update ON public.supplier_orders;
CREATE POLICY supplier_orders_update ON public.supplier_orders FOR UPDATE
USING (authorize_role('manager'))
WITH CHECK (authorize_role('manager'));

DROP POLICY IF EXISTS supplier_orders_delete ON public.supplier_orders;
CREATE POLICY supplier_orders_delete ON public.supplier_orders FOR DELETE
USING (authorize_role('manager'));

-- ============================================================================
-- 24. SUPPLIER ORDER ITEMS
-- Same as suppliers.
-- ============================================================================

DROP POLICY IF EXISTS supplier_order_items_select ON public.supplier_order_items;
CREATE POLICY supplier_order_items_select ON public.supplier_order_items FOR SELECT
USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS supplier_order_items_insert ON public.supplier_order_items;
CREATE POLICY supplier_order_items_insert ON public.supplier_order_items FOR INSERT
WITH CHECK (authorize_role('manager'));

DROP POLICY IF EXISTS supplier_order_items_update ON public.supplier_order_items;
CREATE POLICY supplier_order_items_update ON public.supplier_order_items FOR UPDATE
USING (authorize_role('manager'))
WITH CHECK (authorize_role('manager'));

DROP POLICY IF EXISTS supplier_order_items_delete ON public.supplier_order_items;
CREATE POLICY supplier_order_items_delete ON public.supplier_order_items FOR DELETE
USING (authorize_role('manager'));

-- ============================================================================
-- 25. RECIPES
-- All authenticated can read. Manager+ can CRUD.
-- ============================================================================

DROP POLICY IF EXISTS recipes_select ON public.recipes;
CREATE POLICY recipes_select ON public.recipes FOR SELECT
USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS recipes_insert ON public.recipes;
CREATE POLICY recipes_insert ON public.recipes FOR INSERT
WITH CHECK (authorize_role('manager'));

DROP POLICY IF EXISTS recipes_update ON public.recipes;
CREATE POLICY recipes_update ON public.recipes FOR UPDATE
USING (authorize_role('manager'))
WITH CHECK (authorize_role('manager'));

DROP POLICY IF EXISTS recipes_delete ON public.recipes;
CREATE POLICY recipes_delete ON public.recipes FOR DELETE
USING (authorize_role('manager'));

-- ============================================================================
-- 26. RECIPE INGREDIENTS
-- Same as recipes.
-- ============================================================================

DROP POLICY IF EXISTS recipe_ingredients_select ON public.recipe_ingredients;
CREATE POLICY recipe_ingredients_select ON public.recipe_ingredients FOR SELECT
USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS recipe_ingredients_insert ON public.recipe_ingredients;
CREATE POLICY recipe_ingredients_insert ON public.recipe_ingredients FOR INSERT
WITH CHECK (authorize_role('manager'));

DROP POLICY IF EXISTS recipe_ingredients_update ON public.recipe_ingredients;
CREATE POLICY recipe_ingredients_update ON public.recipe_ingredients FOR UPDATE
USING (authorize_role('manager'))
WITH CHECK (authorize_role('manager'));

DROP POLICY IF EXISTS recipe_ingredients_delete ON public.recipe_ingredients;
CREATE POLICY recipe_ingredients_delete ON public.recipe_ingredients FOR DELETE
USING (authorize_role('manager'));

-- ============================================================================
-- 27. ACTIVITY LOG
-- Admin can read all. Insert via system trigger only.
-- ============================================================================

DROP POLICY IF EXISTS activity_log_select ON public.activity_log;
CREATE POLICY activity_log_select ON public.activity_log FOR SELECT
USING (authorize_role('admin'));

-- No INSERT/UPDATE/DELETE policies — immutable audit log, system inserts only

-- ============================================================================
-- 28. NOTIFICATIONS
-- Users can read/update (mark read) their own. System can insert.
-- ============================================================================

DROP POLICY IF EXISTS notifications_select_own ON public.notifications;
CREATE POLICY notifications_select_own ON public.notifications FOR SELECT
USING (user_id = auth.uid());

DROP POLICY IF EXISTS notifications_update_own ON public.notifications;
CREATE POLICY notifications_update_own ON public.notifications FOR UPDATE
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS notifications_insert_self ON public.notifications;
CREATE POLICY notifications_insert_self ON public.notifications FOR INSERT
WITH CHECK (user_id = auth.uid());

-- ============================================================================
-- 29. USER SESSIONS
-- Users can read their own. Admin can read all.
-- ============================================================================

DROP POLICY IF EXISTS user_sessions_select_own ON public.user_sessions;
CREATE POLICY user_sessions_select_own ON public.user_sessions FOR SELECT
USING (user_id = auth.uid());

DROP POLICY IF EXISTS user_sessions_select_admin ON public.user_sessions;
CREATE POLICY user_sessions_select_admin ON public.user_sessions FOR SELECT
USING (authorize_role('admin'));
