# Database ER Diagram

## Naming Convention

| Element | Convention | Example |
|---------|-----------|---------|
| Tables | `snake_case`, plural | `order_items`, `product_variants` |
| Columns | `snake_case` | `unit_price`, `low_stock_threshold` |
| Primary Key | `id` (UUID v4) | `id UUID PRIMARY KEY DEFAULT gen_random_uuid()` |
| Foreign Key | `{table}_id` | `store_id`, `product_id` |
| Indexes | `idx_{table}_{column}` | `idx_orders_store_id` |
| Unique | `uq_{table}_{columns}` | `uq_products_store_id_slug` |
| Check | `ck_{table}_{column}` | `ck_orders_total_positive` |
| Trigger | `trg_{table}_{event}` | `trg_profiles_before_update` |
| Enum | `snake_case` | `order_status`, `payment_method` |

## Audit Columns (every table)

```
id              UUID PRIMARY KEY DEFAULT gen_random_uuid()
created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
created_by      UUID REFERENCES auth.users(id)      -- who created
updated_by      UUID REFERENCES auth.users(id)      -- who last updated
deleted_at      TIMESTAMPTZ                          -- soft delete (NULL = active)
```

## Entity Relationships

```mermaid
erDiagram
    %% ─── Core ───────────────────────────────────────────
    profiles {
        uuid id PK
        text full_name
        text avatar_url
        user_role role
        text phone
        uuid store_id FK
    }

    %% ─── Stores ─────────────────────────────────────────
    stores {
        uuid id PK
        text name
        text slug UK
        text address
        text phone
        text email
        text timezone
        jsonb settings
        boolean is_active
    }

    store_hours {
        uuid id PK
        uuid store_id FK
        smallint day_of_week
        time open_time
        time close_time
        boolean is_closed
    }

    %% ─── Categories ─────────────────────────────────────
    categories {
        uuid id PK
        text name
        text slug UK
        text description
        uuid parent_id FK
        integer sort_order
        boolean is_active
    }

    %% ─── Products ───────────────────────────────────────
    products {
        uuid id PK
        uuid store_id FK
        text name
        text slug UK
        text description
        uuid category_id FK
        decimal price
        decimal cost
        text image_url
        boolean is_active
        boolean is_featured
    }

    product_variants {
        uuid id PK
        uuid product_id FK
        text name
        text sku UK
        decimal price_adjustment
        decimal cost_adjustment
        integer sort_order
        boolean is_active
    }

    %% ─── Tags ───────────────────────────────────────────
    tags {
        uuid id PK
        text name UK
        text color
    }

    product_tags {
        uuid product_id FK
        uuid tag_id FK
    }

    %% ─── Inventory ──────────────────────────────────────
    inventory {
        uuid id PK
        uuid store_id FK
        uuid product_id FK
        uuid variant_id FK
        decimal quantity
        text unit
        decimal low_stock_threshold
    }

    inventory_movements {
        uuid id PK
        uuid inventory_id FK
        uuid store_id FK
        uuid product_id FK
        uuid variant_id FK
        inventory_movement_type movement_type
        decimal quantity
        decimal quantity_before
        decimal quantity_after
        text reference_type
        uuid reference_id
        text reason
    }

    %% ─── Customers ──────────────────────────────────────
    customers {
        uuid id PK
        text email UK
        text phone
        text full_name
        text notes
        text tax_id
        integer total_orders
        decimal total_spent
        customer_group customer_group
    }

    customer_addresses {
        uuid id PK
        uuid customer_id FK
        text label
        text street
        text city
        text state
        text zip
        text country
        boolean is_default
        address_type address_type
    }

    %% ─── Orders ─────────────────────────────────────────
    orders {
        uuid id PK
        uuid store_id FK
        uuid customer_id FK
        order_status status
        decimal subtotal
        decimal tax
        decimal discount
        decimal total
        text notes
        uuid created_by FK
    }

    order_items {
        uuid id PK
        uuid order_id FK
        uuid product_id FK
        uuid variant_id FK
        text product_name
        text variant_name
        integer quantity
        decimal unit_price
        decimal subtotal
    }

    order_payments {
        uuid id PK
        uuid order_id FK
        payment_method payment_method
        payment_status payment_status
        decimal amount
        text reference_code
        uuid processed_by FK
    }

    order_status_history {
        uuid id PK
        uuid order_id FK
        order_status from_status
        order_status to_status
        text changed_by
        text reason
    }

    %% ─── Employees ──────────────────────────────────────
    employees {
        uuid id PK
        uuid profile_id FK
        uuid store_id FK
        user_role role
        text job_title
        decimal hourly_rate
        decimal salary
        date hire_date
        boolean is_active
    }

    employee_shifts {
        uuid id PK
        uuid employee_id FK
        uuid store_id FK
        text day_of_week
        time start_time
        time end_time
        boolean is_recurring
    }

    employee_time_entries {
        uuid id PK
        uuid employee_id FK
        uuid store_id FK
        timestamptz clock_in
        timestamptz clock_out
        text notes
    }

    %% ─── Suppliers ──────────────────────────────────────
    suppliers {
        uuid id PK
        text name
        text contact_name
        text email
        text phone
        text address
        text notes
        payment_terms payment_terms
        boolean is_active
    }

    supplier_orders {
        uuid id PK
        uuid supplier_id FK
        uuid store_id FK
        uuid created_by FK
        supplier_order_status status
        decimal total
        text notes
        date ordered_date
        date expected_date
        date delivered_date
    }

    supplier_order_items {
        uuid id PK
        uuid supplier_order_id FK
        uuid product_id FK
        text product_name
        decimal quantity
        text unit
        decimal unit_price
        decimal subtotal
        decimal received_quantity
    }

    %% ─── Recipes ────────────────────────────────────────
    recipes {
        uuid id PK
        uuid product_id FK
        text name
        text instructions
        integer yield_quantity
        text yield_unit
        decimal cost_per_unit
        decimal labor_cost
    }

    recipe_ingredients {
        uuid id PK
        uuid recipe_id FK
        uuid product_id FK
        text name
        decimal quantity
        text unit
        decimal cost
        ingredient_type ingredient_type
    }

    %% ─── Activity Log ────────────────────────────────────
    activity_log {
        uuid id PK
        uuid actor_id FK
        text action
        text entity_type
        uuid entity_id
        jsonb old_values
        jsonb new_values
        text ip_address
        text user_agent
    }

    %% ─── Notifications ──────────────────────────────────
    notifications {
        uuid id PK
        uuid user_id FK
        text title
        text body
        text type
        text link
        boolean is_read
        timestamptz read_at
    }

    %% ─── User Sessions ──────────────────────────────────
    user_sessions {
        uuid id PK
        uuid user_id FK
        text ip_address
        text user_agent
        timestamptz last_active_at
        timestamptz expires_at
        boolean is_revoked
    }

    %% ─── Relationships ──────────────────────────────────

    %% Profiles
    profiles ||--o{ stores : "belongs to"

    %% Stores
    stores ||--o{ store_hours : "has"
    stores ||--o{ products : "sells"
    stores ||--o{ inventory : "holds"
    stores ||--o{ orders : "processes"
    stores ||--o{ employees : "employs"

    %% Categories (self-referencing)
    categories ||--o{ categories : "parent"

    %% Products
    categories ||--o{ products : "categorizes"
    products ||--o{ product_variants : "has variants"
    products ||--o{ product_tags : "tagged as"
    tags ||--o{ product_tags : "assigned to"

    %% Inventory
    inventory ||--o{ inventory_movements : "tracks"
    products ||--o{ inventory : "stocked in"

    %% Customers
    customers ||--o{ customer_addresses : "has addresses"
    customers ||--o{ orders : "places"

    %% Orders
    orders ||--o{ order_items : "contains"
    orders ||--o{ order_payments : "has payments"
    orders ||--o{ order_status_history : "status changes"
    products ||--o{ order_items : "referenced in"

    %% Employees
    profiles ||--|| employees : "is"
    employees ||--o{ employee_shifts : "scheduled"
    employees ||--o{ employee_time_entries : "tracks time"

    %% Suppliers
    suppliers ||--o{ supplier_orders : "receives orders from"
    supplier_orders ||--o{ supplier_order_items : "contains items"

    %% Recipes
    products ||--|| recipes : "has recipe"
    recipes ||--o{ recipe_ingredients : "composed of"
    products ||--o{ recipe_ingredients : "used as ingredient"
```

## Table Summary

| # | Table | Domain | Description |
|---|-------|--------|-------------|
| 1 | `profiles` | Core | Extends Supabase `auth.users` with bakery-specific fields |
| 2 | `stores` | Core | Bakery locations/branches |
| 3 | `store_hours` | Stores | Operating hours per day per store |
| 4 | `categories` | Products | Hierarchical product categories |
| 5 | `products` | Products | Bakery products for sale |
| 6 | `product_variants` | Products | Size/option variations (small, large, dozen) |
| 7 | `tags` | Products | Labeling system (vegan, gluten-free) |
| 8 | `product_tags` | Products | Many-to-many product-tag assignment |
| 9 | `inventory` | Inventory | Current stock levels per store/product/variant |
| 10 | `inventory_movements` | Inventory | Audit trail for all stock changes |
| 11 | `customers` | Customers | Customer profiles |
| 12 | `customer_addresses` | Customers | Customer shipping/billing addresses |
| 13 | `orders` | Orders | Sales orders |
| 14 | `order_items` | Orders | Line items on orders |
| 15 | `order_payments` | Orders | Payment transactions per order |
| 16 | `order_status_history` | Orders | Status change audit trail |
| 17 | `employees` | Employees | Employee records linked to profiles |
| 18 | `employee_shifts` | Employees | Recurring shift schedules |
| 19 | `employee_time_entries` | Employees | Clock-in/clock-out records |
| 20 | `suppliers` | Suppliers | Vendor/supplier records |
| 21 | `supplier_orders` | Suppliers | Purchase orders to suppliers |
| 22 | `supplier_order_items` | Suppliers | Line items on purchase orders |
| 23 | `recipes` | Recipes | Product recipe definitions |
| 24 | `recipe_ingredients` | Recipes | Components/ingredients in recipes |
| 25 | `activity_log` | Audit | Immutable audit trail for all operations |
| 26 | `notifications` | System | In-app notification records |
| 27 | `user_sessions` | System | Active user session tracking |

## Key Constraints

| Table | Constraint | Type |
|-------|-----------|------|
| `products` | `store_id + slug` UNIQUE | Business key |
| `product_variants` | `sku` UNIQUE | Stock keeping unit |
| `customers` | `email` UNIQUE | Identity |
| `inventory` | `store_id + product_id + variant_id` UNIQUE | One row per product per store |
| `orders` | `total > 0` CHECK | Monetary integrity |
| `order_items` | `quantity > 0`, `subtotal = quantity * unit_price` CHECK | Data integrity |
| `inventory_movements` | `quantity_after = quantity_before + quantity` | Transactional integrity |
| `employee_time_entries` | `clock_out > clock_in` CHECK | Time integrity |
