// Auto-generated from SQL migrations
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
  Profiles: {
    Row: {
    id: string | null;
    full_name: string;
    avatar_url: string;
    role: Database['public']['Enums']['user_role'];
    phone: string;
    store_id: string | null;
    updated_at: string | null;
    updated_by: string | null;
    deleted_at: string | null;
    };
    Insert: {
    id?: string | null;
    full_name: string;
    avatar_url: string;
    role: Database['public']['Enums']['user_role'];
    phone: string;
    store_id: string;
    updated_at: string;
    updated_by: string;
    deleted_at: string;
    };
    Update: {
    id?: string | null;
    full_name?: string | null;
    avatar_url?: string | null;
    role?: Database['public']['Enums']['user_role'] | null;
    phone?: string | null;
    store_id?: string | null;
    updated_at?: string | null;
    updated_by?: string | null;
    deleted_at?: string | null;
    };
  };
  Stores: {
    Row: {
    id: string | null;
    name: string;
    slug: string;
    address: string;
    phone: string;
    email: string;
    timezone: string;
    settings: Json;
    is_active: boolean;
    updated_at: string | null;
    updated_by: string | null;
    deleted_at: string | null;
    };
    Insert: {
    id?: string | null;
    name: string;
    slug: string;
    address: string;
    phone: string;
    email: string;
    timezone: string;
    settings: Json;
    is_active: boolean;
    updated_at: string;
    updated_by: string;
    deleted_at: string;
    };
    Update: {
    id?: string | null;
    name?: string | null;
    slug?: string | null;
    address?: string | null;
    phone?: string | null;
    email?: string | null;
    timezone?: string | null;
    settings?: Json | null;
    is_active?: boolean | null;
    updated_at?: string | null;
    updated_by?: string | null;
    deleted_at?: string | null;
    };
  };
  StoreHours: {
    Row: {
    id: string | null;
    store_id: string | null;
    day_of_week: number;
    open_time: string;
    close_time: string;
    is_closed: boolean;
    updated_at: string | null;
    updated_by: string | null;
    deleted_at: string | null;
    };
    Insert: {
    id?: string | null;
    store_id: string;
    day_of_week: number;
    open_time: string;
    close_time: string;
    is_closed: boolean;
    updated_at: string;
    updated_by: string;
    deleted_at: string;
    };
    Update: {
    id?: string | null;
    store_id?: string | null;
    day_of_week?: number | null;
    open_time?: string | null;
    close_time?: string | null;
    is_closed?: boolean | null;
    updated_at?: string | null;
    updated_by?: string | null;
    deleted_at?: string | null;
    };
  };
  Categories: {
    Row: {
    id: string | null;
    name: string;
    slug: string;
    description: string;
    parent_id: string | null;
    sort_order: number;
    is_active: boolean;
    updated_at: string | null;
    updated_by: string | null;
    deleted_at: string | null;
    };
    Insert: {
    id?: string | null;
    name: string;
    slug: string;
    description: string;
    parent_id: string;
    sort_order: number;
    is_active: boolean;
    updated_at: string;
    updated_by: string;
    deleted_at: string;
    };
    Update: {
    id?: string | null;
    name?: string | null;
    slug?: string | null;
    description?: string | null;
    parent_id?: string | null;
    sort_order?: number | null;
    is_active?: boolean | null;
    updated_at?: string | null;
    updated_by?: string | null;
    deleted_at?: string | null;
    };
  };
  Products: {
    Row: {
    id: string | null;
    store_id: string | null;
    category_id: string | null;
    name: string;
    slug: string;
    description: string;
    price: unknown;
    cost: unknown;
    image_url: string;
    is_active: boolean;
    is_featured: boolean;
    sort_order: number;
    updated_at: string | null;
    updated_by: string | null;
    deleted_at: string | null;
    };
    Insert: {
    id?: string | null;
    store_id: string;
    category_id: string;
    name: string;
    slug: string;
    description: string;
    price: unknown;
    cost: unknown;
    image_url: string;
    is_active: boolean;
    is_featured: boolean;
    sort_order: number;
    updated_at: string;
    updated_by: string;
    deleted_at: string;
    };
    Update: {
    id?: string | null;
    store_id?: string | null;
    category_id?: string | null;
    name?: string | null;
    slug?: string | null;
    description?: string | null;
    price?: unknown | null;
    cost?: unknown | null;
    image_url?: string | null;
    is_active?: boolean | null;
    is_featured?: boolean | null;
    sort_order?: number | null;
    updated_at?: string | null;
    updated_by?: string | null;
    deleted_at?: string | null;
    };
  };
  ProductVariants: {
    Row: {
    id: string | null;
    product_id: string | null;
    name: string;
    sku: string;
    price_adjustment: unknown;
    cost_adjustment: unknown;
    sort_order: number;
    is_active: boolean;
    updated_at: string | null;
    updated_by: string | null;
    deleted_at: string | null;
    };
    Insert: {
    id?: string | null;
    product_id: string;
    name: string;
    sku: string;
    price_adjustment: unknown;
    cost_adjustment: unknown;
    sort_order: number;
    is_active: boolean;
    updated_at: string;
    updated_by: string;
    deleted_at: string;
    };
    Update: {
    id?: string | null;
    product_id?: string | null;
    name?: string | null;
    sku?: string | null;
    price_adjustment?: unknown | null;
    cost_adjustment?: unknown | null;
    sort_order?: number | null;
    is_active?: boolean | null;
    updated_at?: string | null;
    updated_by?: string | null;
    deleted_at?: string | null;
    };
  };
  Tags: {
    Row: {
    id: string | null;
    name: string;
    color: string;
    deleted_at: string | null;
    };
    Insert: {
    id?: string | null;
    name: string;
    color: string;
    deleted_at: string;
    };
    Update: {
    id?: string | null;
    name?: string | null;
    color?: string | null;
    deleted_at?: string | null;
    };
  };
  ProductTags: {
    Row: {
    product_id: string | null;
    tag_id: string | null;
    };
    Insert: {
    product_id: string;
    tag_id: string;
    };
    Update: {
    product_id?: string | null;
    tag_id?: string | null;
    };
  };
  Inventory: {
    Row: {
    id: string | null;
    store_id: string | null;
    product_id: string | null;
    variant_id: string | null;
    quantity: unknown;
    unit: string;
    low_stock_threshold: unknown;
    updated_at: string | null;
    updated_by: string | null;
    deleted_at: string | null;
    };
    Insert: {
    id?: string | null;
    store_id: string;
    product_id: string;
    variant_id: string;
    quantity: unknown;
    unit: string;
    low_stock_threshold: unknown;
    updated_at: string;
    updated_by: string;
    deleted_at: string;
    };
    Update: {
    id?: string | null;
    store_id?: string | null;
    product_id?: string | null;
    variant_id?: string | null;
    quantity?: unknown | null;
    unit?: string | null;
    low_stock_threshold?: unknown | null;
    updated_at?: string | null;
    updated_by?: string | null;
    deleted_at?: string | null;
    };
  };
  InventoryMovements: {
    Row: {
    id: string | null;
    inventory_id: string | null;
    store_id: string | null;
    product_id: string | null;
    variant_id: string | null;
    movement_type: Database['public']['Enums']['inventory_movement_type'];
    quantity: unknown;
    quantity_before: unknown;
    quantity_after: unknown;
    reference_type: string;
    reference_id: string | null;
    reason: string;
    };
    Insert: {
    id?: string | null;
    inventory_id: string;
    store_id: string;
    product_id: string;
    variant_id: string;
    movement_type: Database['public']['Enums']['inventory_movement_type'];
    quantity: unknown;
    quantity_before: unknown;
    quantity_after: unknown;
    reference_type: string;
    reference_id: string;
    reason: string;
    };
    Update: {
    id?: string | null;
    inventory_id?: string | null;
    store_id?: string | null;
    product_id?: string | null;
    variant_id?: string | null;
    movement_type?: Database['public']['Enums']['inventory_movement_type'] | null;
    quantity?: unknown | null;
    quantity_before?: unknown | null;
    quantity_after?: unknown | null;
    reference_type?: string | null;
    reference_id?: string | null;
    reason?: string | null;
    };
  };
  Customers: {
    Row: {
    id: string | null;
    email: string;
    phone: string;
    full_name: string;
    notes: string;
    tax_id: string | null;
    customer_group: Database['public']['Enums']['customer_group'];
    total_orders: number;
    total_spent: unknown;
    updated_at: string | null;
    updated_by: string | null;
    deleted_at: string | null;
    };
    Insert: {
    id?: string | null;
    email: string;
    phone: string;
    full_name: string;
    notes: string;
    tax_id: string;
    customer_group: Database['public']['Enums']['customer_group'];
    total_orders: number;
    total_spent: unknown;
    updated_at: string;
    updated_by: string;
    deleted_at: string;
    };
    Update: {
    id?: string | null;
    email?: string | null;
    phone?: string | null;
    full_name?: string | null;
    notes?: string | null;
    tax_id?: string | null;
    customer_group?: Database['public']['Enums']['customer_group'] | null;
    total_orders?: number | null;
    total_spent?: unknown | null;
    updated_at?: string | null;
    updated_by?: string | null;
    deleted_at?: string | null;
    };
  };
  CustomerAddresses: {
    Row: {
    id: string | null;
    customer_id: string | null;
    label: string;
    street: string;
    city: string;
    state: string;
    zip: string;
    country: string;
    address_type: Database['public']['Enums']['address_type'];
    is_default: boolean;
    updated_at: string | null;
    updated_by: string | null;
    deleted_at: string | null;
    };
    Insert: {
    id?: string | null;
    customer_id: string;
    label: string;
    street: string;
    city: string;
    state: string;
    zip: string;
    country: string;
    address_type: Database['public']['Enums']['address_type'];
    is_default: boolean;
    updated_at: string;
    updated_by: string;
    deleted_at: string;
    };
    Update: {
    id?: string | null;
    customer_id?: string | null;
    label?: string | null;
    street?: string | null;
    city?: string | null;
    state?: string | null;
    zip?: string | null;
    country?: string | null;
    address_type?: Database['public']['Enums']['address_type'] | null;
    is_default?: boolean | null;
    updated_at?: string | null;
    updated_by?: string | null;
    deleted_at?: string | null;
    };
  };
  Orders: {
    Row: {
    id: string | null;
    store_id: string | null;
    customer_id: string | null;
    status: Database['public']['Enums']['order_status'];
    subtotal: unknown;
    tax: unknown;
    discount: unknown;
    total: unknown;
    notes: string;
    updated_at: string | null;
    updated_by: string | null;
    deleted_at: string | null;
    };
    Insert: {
    id?: string | null;
    store_id: string;
    customer_id: string;
    status: Database['public']['Enums']['order_status'];
    subtotal: unknown;
    tax: unknown;
    discount: unknown;
    total: unknown;
    notes: string;
    updated_at: string;
    updated_by: string;
    deleted_at: string;
    };
    Update: {
    id?: string | null;
    store_id?: string | null;
    customer_id?: string | null;
    status?: Database['public']['Enums']['order_status'] | null;
    subtotal?: unknown | null;
    tax?: unknown | null;
    discount?: unknown | null;
    total?: unknown | null;
    notes?: string | null;
    updated_at?: string | null;
    updated_by?: string | null;
    deleted_at?: string | null;
    };
  };
  OrderItems: {
    Row: {
    id: string | null;
    order_id: string | null;
    product_id: string | null;
    variant_id: string | null;
    product_name: string;
    variant_name: string;
    quantity: number;
    unit_price: unknown;
    subtotal: unknown;
    };
    Insert: {
    id?: string | null;
    order_id: string;
    product_id: string;
    variant_id: string;
    product_name: string;
    variant_name: string;
    quantity: number;
    unit_price: unknown;
    subtotal: unknown;
    };
    Update: {
    id?: string | null;
    order_id?: string | null;
    product_id?: string | null;
    variant_id?: string | null;
    product_name?: string | null;
    variant_name?: string | null;
    quantity?: number | null;
    unit_price?: unknown | null;
    subtotal?: unknown | null;
    };
  };
  OrderPayments: {
    Row: {
    id: string | null;
    order_id: string | null;
    payment_method: Database['public']['Enums']['payment_method'];
    payment_status: Database['public']['Enums']['payment_status'];
    amount: unknown;
    reference_code: string;
    processed_by: string | null;
    updated_at: string | null;
    deleted_at: string | null;
    };
    Insert: {
    id?: string | null;
    order_id: string;
    payment_method: Database['public']['Enums']['payment_method'];
    payment_status: Database['public']['Enums']['payment_status'];
    amount: unknown;
    reference_code: string;
    processed_by: string;
    updated_at: string;
    deleted_at: string;
    };
    Update: {
    id?: string | null;
    order_id?: string | null;
    payment_method?: Database['public']['Enums']['payment_method'] | null;
    payment_status?: Database['public']['Enums']['payment_status'] | null;
    amount?: unknown | null;
    reference_code?: string | null;
    processed_by?: string | null;
    updated_at?: string | null;
    deleted_at?: string | null;
    };
  };
  OrderStatusHistory: {
    Row: {
    id: string | null;
    order_id: string | null;
    from_status: Database['public']['Enums']['order_status'];
    to_status: Database['public']['Enums']['order_status'];
    changed_by: string | null;
    reason: string;
    };
    Insert: {
    id?: string | null;
    order_id: string;
    from_status: Database['public']['Enums']['order_status'];
    to_status: Database['public']['Enums']['order_status'];
    changed_by: string;
    reason: string;
    };
    Update: {
    id?: string | null;
    order_id?: string | null;
    from_status?: Database['public']['Enums']['order_status'] | null;
    to_status?: Database['public']['Enums']['order_status'] | null;
    changed_by?: string | null;
    reason?: string | null;
    };
  };
  Employees: {
    Row: {
    id: string | null;
    profile_id: string | null;
    store_id: string | null;
    role: Database['public']['Enums']['user_role'];
    job_title: string;
    hourly_rate: unknown;
    salary: unknown;
    hire_date: string;
    is_active: boolean;
    updated_at: string | null;
    updated_by: string | null;
    deleted_at: string | null;
    };
    Insert: {
    id?: string | null;
    profile_id: string;
    store_id: string;
    role: Database['public']['Enums']['user_role'];
    job_title: string;
    hourly_rate: unknown;
    salary: unknown;
    hire_date: string;
    is_active: boolean;
    updated_at: string;
    updated_by: string;
    deleted_at: string;
    };
    Update: {
    id?: string | null;
    profile_id?: string | null;
    store_id?: string | null;
    role?: Database['public']['Enums']['user_role'] | null;
    job_title?: string | null;
    hourly_rate?: unknown | null;
    salary?: unknown | null;
    hire_date?: string | null;
    is_active?: boolean | null;
    updated_at?: string | null;
    updated_by?: string | null;
    deleted_at?: string | null;
    };
  };
  EmployeeShifts: {
    Row: {
    id: string | null;
    employee_id: string | null;
    store_id: string | null;
    day_of_week: number;
    start_time: string;
    end_time: string;
    is_recurring: boolean;
    effective_from: string;
    effective_to: string;
    updated_at: string | null;
    updated_by: string | null;
    deleted_at: string | null;
    };
    Insert: {
    id?: string | null;
    employee_id: string;
    store_id: string;
    day_of_week: number;
    start_time: string;
    end_time: string;
    is_recurring: boolean;
    effective_from: string;
    effective_to: string;
    updated_at: string;
    updated_by: string;
    deleted_at: string;
    };
    Update: {
    id?: string | null;
    employee_id?: string | null;
    store_id?: string | null;
    day_of_week?: number | null;
    start_time?: string | null;
    end_time?: string | null;
    is_recurring?: boolean | null;
    effective_from?: string | null;
    effective_to?: string | null;
    updated_at?: string | null;
    updated_by?: string | null;
    deleted_at?: string | null;
    };
  };
  EmployeeTimeEntries: {
    Row: {
    id: string | null;
    employee_id: string | null;
    store_id: string | null;
    clock_in: string;
    clock_out: string;
    notes: string;
    updated_at: string | null;
    updated_by: string | null;
    };
    Insert: {
    id?: string | null;
    employee_id: string;
    store_id: string;
    clock_in: string;
    clock_out: string;
    notes: string;
    updated_at: string;
    updated_by: string;
    };
    Update: {
    id?: string | null;
    employee_id?: string | null;
    store_id?: string | null;
    clock_in?: string | null;
    clock_out?: string | null;
    notes?: string | null;
    updated_at?: string | null;
    updated_by?: string | null;
    };
  };
  Suppliers: {
    Row: {
    id: string | null;
    name: string;
    contact_name: string;
    email: string;
    phone: string;
    address: string;
    notes: string;
    payment_terms: Database['public']['Enums']['payment_terms'];
    is_active: boolean;
    updated_at: string | null;
    updated_by: string | null;
    deleted_at: string | null;
    };
    Insert: {
    id?: string | null;
    name: string;
    contact_name: string;
    email: string;
    phone: string;
    address: string;
    notes: string;
    payment_terms: Database['public']['Enums']['payment_terms'];
    is_active: boolean;
    updated_at: string;
    updated_by: string;
    deleted_at: string;
    };
    Update: {
    id?: string | null;
    name?: string | null;
    contact_name?: string | null;
    email?: string | null;
    phone?: string | null;
    address?: string | null;
    notes?: string | null;
    payment_terms?: Database['public']['Enums']['payment_terms'] | null;
    is_active?: boolean | null;
    updated_at?: string | null;
    updated_by?: string | null;
    deleted_at?: string | null;
    };
  };
  SupplierOrders: {
    Row: {
    id: string | null;
    supplier_id: string | null;
    store_id: string | null;
    status: Database['public']['Enums']['supplier_order_status'];
    total: unknown;
    notes: string;
    ordered_date: string;
    expected_date: string;
    delivered_date: string;
    updated_at: string | null;
    updated_by: string | null;
    deleted_at: string | null;
    };
    Insert: {
    id?: string | null;
    supplier_id: string;
    store_id: string;
    status: Database['public']['Enums']['supplier_order_status'];
    total: unknown;
    notes: string;
    ordered_date: string;
    expected_date: string;
    delivered_date: string;
    updated_at: string;
    updated_by: string;
    deleted_at: string;
    };
    Update: {
    id?: string | null;
    supplier_id?: string | null;
    store_id?: string | null;
    status?: Database['public']['Enums']['supplier_order_status'] | null;
    total?: unknown | null;
    notes?: string | null;
    ordered_date?: string | null;
    expected_date?: string | null;
    delivered_date?: string | null;
    updated_at?: string | null;
    updated_by?: string | null;
    deleted_at?: string | null;
    };
  };
  SupplierOrderItems: {
    Row: {
    id: string | null;
    supplier_order_id: string | null;
    product_id: string | null;
    product_name: string;
    quantity: unknown;
    unit: string;
    unit_price: unknown;
    subtotal: unknown;
    received_quantity: unknown;
    };
    Insert: {
    id?: string | null;
    supplier_order_id: string;
    product_id: string;
    product_name: string;
    quantity: unknown;
    unit: string;
    unit_price: unknown;
    subtotal: unknown;
    received_quantity: unknown;
    };
    Update: {
    id?: string | null;
    supplier_order_id?: string | null;
    product_id?: string | null;
    product_name?: string | null;
    quantity?: unknown | null;
    unit?: string | null;
    unit_price?: unknown | null;
    subtotal?: unknown | null;
    received_quantity?: unknown | null;
    };
  };
  Recipes: {
    Row: {
    id: string | null;
    organization_id: string | null;
    name: string;
    recipe_code: string;
    product_id: string | null;
    description: string;
    yield_quantity: unknown;
    yield_unit: string;
    instructions: string;
    prep_time: unknown;
    cook_time: unknown;
    is_active: boolean;
    updated_at: string | null;
    updated_by: string | null;
    deleted_at: string | null;
    };
    Insert: {
    id?: string | null;
    organization_id: string;
    name: string;
    recipe_code: string;
    product_id: string;
    description: string;
    yield_quantity: unknown;
    yield_unit: string;
    instructions: string;
    prep_time: unknown;
    cook_time: unknown;
    is_active: boolean;
    updated_at: string;
    updated_by: string;
    deleted_at: string;
    };
    Update: {
    id?: string | null;
    organization_id?: string | null;
    name?: string | null;
    recipe_code?: string | null;
    product_id?: string | null;
    description?: string | null;
    yield_quantity?: unknown | null;
    yield_unit?: string | null;
    instructions?: string | null;
    prep_time?: unknown | null;
    cook_time?: unknown | null;
    is_active?: boolean | null;
    updated_at?: string | null;
    updated_by?: string | null;
    deleted_at?: string | null;
    };
  };
  RecipeIngredients: {
    Row: {
    id: string | null;
    recipe_id: string | null;
    ingredient_id: string | null;
    quantity: unknown;
    unit: string;
    wastage_percentage: unknown;
    sort_order: unknown;
    };
    Insert: {
    id?: string | null;
    recipe_id: string;
    ingredient_id: string;
    quantity: unknown;
    unit: string;
    wastage_percentage: unknown;
    sort_order: unknown;
    };
    Update: {
    id?: string | null;
    recipe_id?: string | null;
    ingredient_id?: string | null;
    quantity?: unknown | null;
    unit?: string | null;
    wastage_percentage?: unknown | null;
    sort_order?: unknown | null;
    };
  };
  ActivityLog: {
    Row: {
    id: string | null;
    actor_id: string | null;
    action: Database['public']['Enums']['activity_action'];
    entity_type: string;
    entity_id: string | null;
    old_values: Json;
    new_values: Json;
    ip_address: string;
    user_agent: string;
    };
    Insert: {
    id?: string | null;
    actor_id: string;
    action: Database['public']['Enums']['activity_action'];
    entity_type: string;
    entity_id: string;
    old_values: Json;
    new_values: Json;
    ip_address: string;
    user_agent: string;
    };
    Update: {
    id?: string | null;
    actor_id?: string | null;
    action?: Database['public']['Enums']['activity_action'] | null;
    entity_type?: string | null;
    entity_id?: string | null;
    old_values?: Json | null;
    new_values?: Json | null;
    ip_address?: string | null;
    user_agent?: string | null;
    };
  };
  Notifications: {
    Row: {
    id: string | null;
    store_id: string | null;
    organization_id: string | null;
    type: Database['public']['Enums']['notification_type'];
    severity: Database['public']['Enums']['notification_severity'];
    channel: Database['public']['Enums']['notification_channel'];
    title: unknown;
    message: string;
    link: string;
    metadata: Json;
    read: boolean;
    read_at: string | null;
    dismissed: boolean;
    dismissed_at: string | null;
    updated_at: string | null;
    updated_by: string | null;
    deleted_at: string | null;
    };
    Insert: {
    id?: string | null;
    store_id: string;
    organization_id: string;
    type: Database['public']['Enums']['notification_type'];
    severity: Database['public']['Enums']['notification_severity'];
    channel: Database['public']['Enums']['notification_channel'];
    title: unknown;
    message: string;
    link: string;
    metadata: Json;
    read: boolean;
    read_at: string;
    dismissed: boolean;
    dismissed_at: string;
    updated_at: string;
    updated_by: string;
    deleted_at: string;
    };
    Update: {
    id?: string | null;
    store_id?: string | null;
    organization_id?: string | null;
    type?: Database['public']['Enums']['notification_type'] | null;
    severity?: Database['public']['Enums']['notification_severity'] | null;
    channel?: Database['public']['Enums']['notification_channel'] | null;
    title?: unknown | null;
    message?: string | null;
    link?: string | null;
    metadata?: Json | null;
    read?: boolean | null;
    read_at?: string | null;
    dismissed?: boolean | null;
    dismissed_at?: string | null;
    updated_at?: string | null;
    updated_by?: string | null;
    deleted_at?: string | null;
    };
  };
  UserSessions: {
    Row: {
    id: string | null;
    user_id: string | null;
    ip_address: string;
    user_agent: string;
    last_active_at: string | null;
    expires_at: string | null;
    is_revoked: boolean;
    };
    Insert: {
    id?: string | null;
    user_id: string;
    ip_address: string;
    user_agent: string;
    last_active_at: string;
    expires_at: string;
    is_revoked: boolean;
    };
    Update: {
    id?: string | null;
    user_id?: string | null;
    ip_address?: string | null;
    user_agent?: string | null;
    last_active_at?: string | null;
    expires_at?: string | null;
    is_revoked?: boolean | null;
    };
  };
  Organizations: {
    Row: {
    id: string | null;
    name: string;
    slug: string;
    business_name: string;
    gst_number: string;
    pan_number: string;
    financial_year_start: number;
    financial_year_end: number;
    timezone: string;
    currency: string;
    date_format: string;
    time_format: string;
    address: string;
    phone: string;
    email: string;
    website: string;
    logo_url: string;
    default_tax_rate: unknown;
    default_discount: unknown;
    settings: Json;
    is_active: boolean;
    updated_at: string | null;
    updated_by: string | null;
    deleted_at: string | null;
    };
    Insert: {
    id?: string | null;
    name: string;
    slug: string;
    business_name: string;
    gst_number: string;
    pan_number: string;
    financial_year_start: number;
    financial_year_end: number;
    timezone: string;
    currency: string;
    date_format: string;
    time_format: string;
    address: string;
    phone: string;
    email: string;
    website: string;
    logo_url: string;
    default_tax_rate: unknown;
    default_discount: unknown;
    settings: Json;
    is_active: boolean;
    updated_at: string;
    updated_by: string;
    deleted_at: string;
    };
    Update: {
    id?: string | null;
    name?: string | null;
    slug?: string | null;
    business_name?: string | null;
    gst_number?: string | null;
    pan_number?: string | null;
    financial_year_start?: number | null;
    financial_year_end?: number | null;
    timezone?: string | null;
    currency?: string | null;
    date_format?: string | null;
    time_format?: string | null;
    address?: string | null;
    phone?: string | null;
    email?: string | null;
    website?: string | null;
    logo_url?: string | null;
    default_tax_rate?: unknown | null;
    default_discount?: unknown | null;
    settings?: Json | null;
    is_active?: boolean | null;
    updated_at?: string | null;
    updated_by?: string | null;
    deleted_at?: string | null;
    };
  };
  EmployeeStores: {
    Row: {
    employee_id: string | null;
    store_id: string | null;
    is_primary: boolean;
    };
    Insert: {
    employee_id: string;
    store_id: string;
    is_primary: boolean;
    };
    Update: {
    employee_id?: string | null;
    store_id?: string | null;
    is_primary?: boolean | null;
    };
  };
  ProductImages: {
    Row: {
    id: string | null;
    product_id: string | null;
    url: string;
    alt: string;
    sort_order: number;
    is_primary: boolean;
    };
    Insert: {
    id?: string | null;
    product_id: string;
    url: string;
    alt: string;
    sort_order: number;
    is_primary: boolean;
    };
    Update: {
    id?: string | null;
    product_id?: string | null;
    url?: string | null;
    alt?: string | null;
    sort_order?: number | null;
    is_primary?: boolean | null;
    };
  };
  ProductNutrition: {
    Row: {
    id: string | null;
    product_id: string | null;
    serving_size: string;
    serving_size_unit: string;
    calories: unknown;
    protein_g: unknown;
    carbs_g: unknown;
    fat_g: unknown;
    fiber_g: unknown;
    sugar_g: unknown;
    sodium_mg: unknown;
    cholesterol_mg: unknown;
    updated_at: string | null;
    };
    Insert: {
    id?: string | null;
    product_id: string;
    serving_size: string;
    serving_size_unit: string;
    calories: unknown;
    protein_g: unknown;
    carbs_g: unknown;
    fat_g: unknown;
    fiber_g: unknown;
    sugar_g: unknown;
    sodium_mg: unknown;
    cholesterol_mg: unknown;
    updated_at: string;
    };
    Update: {
    id?: string | null;
    product_id?: string | null;
    serving_size?: string | null;
    serving_size_unit?: string | null;
    calories?: unknown | null;
    protein_g?: unknown | null;
    carbs_g?: unknown | null;
    fat_g?: unknown | null;
    fiber_g?: unknown | null;
    sugar_g?: unknown | null;
    sodium_mg?: unknown | null;
    cholesterol_mg?: unknown | null;
    updated_at?: string | null;
    };
  };
  SupplierContacts: {
    Row: {
    id: string | null;
    supplier_id: string | null;
    full_name: string;
    designation: string;
    email: string;
    phone: string;
    is_primary: boolean;
    notes: string;
    updated_at: string | null;
    };
    Insert: {
    id?: string | null;
    supplier_id: string;
    full_name: string;
    designation: string;
    email: string;
    phone: string;
    is_primary: boolean;
    notes: string;
    updated_at: string;
    };
    Update: {
    id?: string | null;
    supplier_id?: string | null;
    full_name?: string | null;
    designation?: string | null;
    email?: string | null;
    phone?: string | null;
    is_primary?: boolean | null;
    notes?: string | null;
    updated_at?: string | null;
    };
  };
  SupplierRatingHistory: {
    Row: {
    id: string | null;
    supplier_id: string | null;
    rating: unknown;
    comment: string;
    rated_by: string | null;
    };
    Insert: {
    id?: string | null;
    supplier_id: string;
    rating: unknown;
    comment: string;
    rated_by: string;
    };
    Update: {
    id?: string | null;
    supplier_id?: string | null;
    rating?: unknown | null;
    comment?: string | null;
    rated_by?: string | null;
    };
  };
  InventoryBatches: {
    Row: {
    id: string | null;
    inventory_id: string | null;
    store_id: string | null;
    product_id: string | null;
    batch_number: string;
    quantity: unknown;
    unit: string;
    unit_cost: unknown;
    total_cost: unknown;
    manufactured_date: string;
    expiry_date: string;
    received_date: string;
    supplier_id: string | null;
    supplier_order_id: string | null;
    notes: string;
    updated_at: string | null;
    deleted_at: string | null;
    };
    Insert: {
    id?: string | null;
    inventory_id: string;
    store_id: string;
    product_id: string;
    batch_number: string;
    quantity: unknown;
    unit: string;
    unit_cost: unknown;
    total_cost: unknown;
    manufactured_date: string;
    expiry_date: string;
    received_date: string;
    supplier_id: string;
    supplier_order_id: string;
    notes: string;
    updated_at: string;
    deleted_at: string;
    };
    Update: {
    id?: string | null;
    inventory_id?: string | null;
    store_id?: string | null;
    product_id?: string | null;
    batch_number?: string | null;
    quantity?: unknown | null;
    unit?: string | null;
    unit_cost?: unknown | null;
    total_cost?: unknown | null;
    manufactured_date?: string | null;
    expiry_date?: string | null;
    received_date?: string | null;
    supplier_id?: string | null;
    supplier_order_id?: string | null;
    notes?: string | null;
    updated_at?: string | null;
    deleted_at?: string | null;
    };
  };
  InventoryTransfers: {
    Row: {
    id: string | null;
    transfer_number: string;
    from_store_id: string | null;
    to_store_id: string | null;
    status: Database['public']['Enums']['transfer_status'];
    total_items: number;
    total_quantity: unknown;
    notes: string;
    requested_by: string | null;
    approved_by: string | null;
    approved_at: string | null;
    completed_at: string | null;
    updated_at: string | null;
    deleted_at: string | null;
    };
    Insert: {
    id?: string | null;
    transfer_number: string;
    from_store_id: string;
    to_store_id: string;
    status: Database['public']['Enums']['transfer_status'];
    total_items: number;
    total_quantity: unknown;
    notes: string;
    requested_by: string;
    approved_by: string;
    approved_at: string;
    completed_at: string;
    updated_at: string;
    deleted_at: string;
    };
    Update: {
    id?: string | null;
    transfer_number?: string | null;
    from_store_id?: string | null;
    to_store_id?: string | null;
    status?: Database['public']['Enums']['transfer_status'] | null;
    total_items?: number | null;
    total_quantity?: unknown | null;
    notes?: string | null;
    requested_by?: string | null;
    approved_by?: string | null;
    approved_at?: string | null;
    completed_at?: string | null;
    updated_at?: string | null;
    deleted_at?: string | null;
    };
  };
  InventoryTransferItems: {
    Row: {
    id: string | null;
    transfer_id: string | null;
    inventory_id: string | null;
    product_id: string | null;
    variant_id: string | null;
    batch_number: string;
    quantity: unknown;
    unit: string;
    unit_cost: unknown;
    };
    Insert: {
    id?: string | null;
    transfer_id: string;
    inventory_id: string;
    product_id: string;
    variant_id: string;
    batch_number: string;
    quantity: unknown;
    unit: string;
    unit_cost: unknown;
    };
    Update: {
    id?: string | null;
    transfer_id?: string | null;
    inventory_id?: string | null;
    product_id?: string | null;
    variant_id?: string | null;
    batch_number?: string | null;
    quantity?: unknown | null;
    unit?: string | null;
    unit_cost?: unknown | null;
    };
  };
  InventoryCounts: {
    Row: {
    id: string | null;
    store_id: string | null;
    count_date: string;
    status: string;
    notes: string;
    counted_by: string | null;
    verified_by: string | null;
    verified_at: string | null;
    updated_at: string | null;
    };
    Insert: {
    id?: string | null;
    store_id: string;
    count_date: string;
    status: string;
    notes: string;
    counted_by: string;
    verified_by: string;
    verified_at: string;
    updated_at: string;
    };
    Update: {
    id?: string | null;
    store_id?: string | null;
    count_date?: string | null;
    status?: string | null;
    notes?: string | null;
    counted_by?: string | null;
    verified_by?: string | null;
    verified_at?: string | null;
    updated_at?: string | null;
    };
  };
  InventoryCountItems: {
    Row: {
    id: string | null;
    count_id: string | null;
    inventory_id: string | null;
    product_id: string | null;
    variant_id: string | null;
    expected_quantity: unknown;
    counted_quantity: unknown;
    variance: unknown;
    notes: string;
    };
    Insert: {
    id?: string | null;
    count_id: string;
    inventory_id: string;
    product_id: string;
    variant_id: string;
    expected_quantity: unknown;
    counted_quantity: unknown;
    variance: unknown;
    notes: string;
    };
    Update: {
    id?: string | null;
    count_id?: string | null;
    inventory_id?: string | null;
    product_id?: string | null;
    variant_id?: string | null;
    expected_quantity?: unknown | null;
    counted_quantity?: unknown | null;
    variance?: unknown | null;
    notes?: string | null;
    };
  };
  InventoryClosingStock: {
    Row: {
    id: string | null;
    store_id: string | null;
    product_id: string | null;
    variant_id: string | null;
    snapshot_date: string;
    opening_quantity: unknown;
    quantity_received: unknown;
    quantity_sold: unknown;
    quantity_transferred_in: unknown;
    quantity_transferred_out: unknown;
    quantity_adjusted: unknown;
    quantity_wasted: unknown;
    closing_quantity: unknown;
    unit_cost: unknown;
    total_value: unknown;
    };
    Insert: {
    id?: string | null;
    store_id: string;
    product_id: string;
    variant_id: string;
    snapshot_date: string;
    opening_quantity: unknown;
    quantity_received: unknown;
    quantity_sold: unknown;
    quantity_transferred_in: unknown;
    quantity_transferred_out: unknown;
    quantity_adjusted: unknown;
    quantity_wasted: unknown;
    closing_quantity: unknown;
    unit_cost: unknown;
    total_value: unknown;
    };
    Update: {
    id?: string | null;
    store_id?: string | null;
    product_id?: string | null;
    variant_id?: string | null;
    snapshot_date?: string | null;
    opening_quantity?: unknown | null;
    quantity_received?: unknown | null;
    quantity_sold?: unknown | null;
    quantity_transferred_in?: unknown | null;
    quantity_transferred_out?: unknown | null;
    quantity_adjusted?: unknown | null;
    quantity_wasted?: unknown | null;
    closing_quantity?: unknown | null;
    unit_cost?: unknown | null;
    total_value?: unknown | null;
    };
  };
  Ingredients: {
    Row: {
    id: string | null;
    organization_id: string | null;
    name: string;
    sku: string;
    category: string;
    unit: string;
    cost_per_unit: unknown;
    stock_quantity: unknown;
    minimum_stock: unknown;
    description: string;
    is_active: boolean;
    updated_at: string | null;
    updated_by: string | null;
    deleted_at: string | null;
    };
    Insert: {
    id?: string | null;
    organization_id: string;
    name: string;
    sku: string;
    category: string;
    unit: string;
    cost_per_unit: unknown;
    stock_quantity: unknown;
    minimum_stock: unknown;
    description: string;
    is_active: boolean;
    updated_at: string;
    updated_by: string;
    deleted_at: string;
    };
    Update: {
    id?: string | null;
    organization_id?: string | null;
    name?: string | null;
    sku?: string | null;
    category?: string | null;
    unit?: string | null;
    cost_per_unit?: unknown | null;
    stock_quantity?: unknown | null;
    minimum_stock?: unknown | null;
    description?: string | null;
    is_active?: boolean | null;
    updated_at?: string | null;
    updated_by?: string | null;
    deleted_at?: string | null;
    };
  };
  ProductionBatches: {
    Row: {
    id: string | null;
    store_id: string | null;
    recipe_id: string | null;
    batch_number: string;
    production_date: string;
    quantity: unknown;
    yield_quantity: unknown;
    yield_unit: string;
    status: Database['public']['Enums']['production_status'];
    started_at: string | null;
    completed_at: string | null;
    notes: string;
    updated_at: string | null;
    updated_by: string | null;
    deleted_at: string | null;
    };
    Insert: {
    id?: string | null;
    store_id: string;
    recipe_id: string;
    batch_number: string;
    production_date: string;
    quantity: unknown;
    yield_quantity: unknown;
    yield_unit: string;
    status: Database['public']['Enums']['production_status'];
    started_at: string;
    completed_at: string;
    notes: string;
    updated_at: string;
    updated_by: string;
    deleted_at: string;
    };
    Update: {
    id?: string | null;
    store_id?: string | null;
    recipe_id?: string | null;
    batch_number?: string | null;
    production_date?: string | null;
    quantity?: unknown | null;
    yield_quantity?: unknown | null;
    yield_unit?: string | null;
    status?: Database['public']['Enums']['production_status'] | null;
    started_at?: string | null;
    completed_at?: string | null;
    notes?: string | null;
    updated_at?: string | null;
    updated_by?: string | null;
    deleted_at?: string | null;
    };
  };
  BatchIngredients: {
    Row: {
    id: string | null;
    batch_id: string | null;
    ingredient_id: string | null;
    planned_quantity: unknown;
    actual_quantity: unknown;
    unit: string;
    cost_per_unit: unknown;
    };
    Insert: {
    id?: string | null;
    batch_id: string;
    ingredient_id: string;
    planned_quantity: unknown;
    actual_quantity: unknown;
    unit: string;
    cost_per_unit: unknown;
    };
    Update: {
    id?: string | null;
    batch_id?: string | null;
    ingredient_id?: string | null;
    planned_quantity?: unknown | null;
    actual_quantity?: unknown | null;
    unit?: string | null;
    cost_per_unit?: unknown | null;
    };
  };
  ProductionCosts: {
    Row: {
    id: string | null;
    batch_id: string | null;
    ingredient_cost: unknown;
    labor_cost: unknown;
    overhead_cost: unknown;
    total_cost: unknown;
    cost_per_unit: unknown;
    notes: string;
    updated_at: string | null;
    updated_by: string | null;
    };
    Insert: {
    id?: string | null;
    batch_id: string;
    ingredient_cost: unknown;
    labor_cost: unknown;
    overhead_cost: unknown;
    total_cost: unknown;
    cost_per_unit: unknown;
    notes: string;
    updated_at: string;
    updated_by: string;
    };
    Update: {
    id?: string | null;
    batch_id?: string | null;
    ingredient_cost?: unknown | null;
    labor_cost?: unknown | null;
    overhead_cost?: unknown | null;
    total_cost?: unknown | null;
    cost_per_unit?: unknown | null;
    notes?: string | null;
    updated_at?: string | null;
    updated_by?: string | null;
    };
  };
  ProductionVariances: {
    Row: {
    id: string | null;
    batch_id: string | null;
    variance_type: string;
    expected_value: unknown;
    actual_value: unknown;
    variance_amount: unknown;
    variance_percentage: unknown;
    reason: string;
    };
    Insert: {
    id?: string | null;
    batch_id: string;
    variance_type: string;
    expected_value: unknown;
    actual_value: unknown;
    variance_amount: unknown;
    variance_percentage: unknown;
    reason: string;
    };
    Update: {
    id?: string | null;
    batch_id?: string | null;
    variance_type?: string | null;
    expected_value?: unknown | null;
    actual_value?: unknown | null;
    variance_amount?: unknown | null;
    variance_percentage?: unknown | null;
    reason?: string | null;
    };
  };
  Dispatches: {
    Row: {
    id: string | null;
    store_id: string | null;
    destination_store_id: string | null;
    dispatch_number: string;
    status: Database['public']['Enums']['dispatch_status'];
    dispatched_at: string | null;
    notes: string;
    updated_at: string | null;
    updated_by: string | null;
    deleted_at: string | null;
    };
    Insert: {
    id?: string | null;
    store_id: string;
    destination_store_id: string;
    dispatch_number: string;
    status: Database['public']['Enums']['dispatch_status'];
    dispatched_at: string;
    notes: string;
    updated_at: string;
    updated_by: string;
    deleted_at: string;
    };
    Update: {
    id?: string | null;
    store_id?: string | null;
    destination_store_id?: string | null;
    dispatch_number?: string | null;
    status?: Database['public']['Enums']['dispatch_status'] | null;
    dispatched_at?: string | null;
    notes?: string | null;
    updated_at?: string | null;
    updated_by?: string | null;
    deleted_at?: string | null;
    };
  };
  DispatchItems: {
    Row: {
    id: string | null;
    dispatch_id: string | null;
    product_id: string | null;
    batch_id: string | null;
    quantity: unknown;
    };
    Insert: {
    id?: string | null;
    dispatch_id: string;
    product_id: string;
    batch_id: string;
    quantity: unknown;
    };
    Update: {
    id?: string | null;
    dispatch_id?: string | null;
    product_id?: string | null;
    batch_id?: string | null;
    quantity?: unknown | null;
    };
  };
  DispatchReceipts: {
    Row: {
    id: string | null;
    dispatch_id: string | null;
    received_by: string | null;
    received_at: string | null;
    status: Database['public']['Enums']['receipt_status'];
    notes: string;
    };
    Insert: {
    id?: string | null;
    dispatch_id: string;
    received_by: string;
    received_at: string;
    status: Database['public']['Enums']['receipt_status'];
    notes: string;
    };
    Update: {
    id?: string | null;
    dispatch_id?: string | null;
    received_by?: string | null;
    received_at?: string | null;
    status?: Database['public']['Enums']['receipt_status'] | null;
    notes?: string | null;
    };
  };
  CashRegisters: {
    Row: {
    id: string | null;
    store_id: string | null;
    name: string;
    register_number: string;
    is_active: boolean;
    updated_at: string | null;
    updated_by: string | null;
    deleted_at: string | null;
    };
    Insert: {
    id?: string | null;
    store_id: string;
    name: string;
    register_number: string;
    is_active: boolean;
    updated_at: string;
    updated_by: string;
    deleted_at: string;
    };
    Update: {
    id?: string | null;
    store_id?: string | null;
    name?: string | null;
    register_number?: string | null;
    is_active?: boolean | null;
    updated_at?: string | null;
    updated_by?: string | null;
    deleted_at?: string | null;
    };
  };
  CashSessions: {
    Row: {
    id: string | null;
    register_id: string | null;
    store_id: string | null;
    session_number: string;
    opened_at: string | null;
    closed_at: string | null;
    opening_balance: unknown;
    closing_balance: unknown;
    expected_balance: unknown;
    status: Database['public']['Enums']['session_status'];
    notes: string;
    updated_at: string | null;
    updated_by: string | null;
    deleted_at: string | null;
    };
    Insert: {
    id?: string | null;
    register_id: string;
    store_id: string;
    session_number: string;
    opened_at: string;
    closed_at: string;
    opening_balance: unknown;
    closing_balance: unknown;
    expected_balance: unknown;
    status: Database['public']['Enums']['session_status'];
    notes: string;
    updated_at: string;
    updated_by: string;
    deleted_at: string;
    };
    Update: {
    id?: string | null;
    register_id?: string | null;
    store_id?: string | null;
    session_number?: string | null;
    opened_at?: string | null;
    closed_at?: string | null;
    opening_balance?: unknown | null;
    closing_balance?: unknown | null;
    expected_balance?: unknown | null;
    status?: Database['public']['Enums']['session_status'] | null;
    notes?: string | null;
    updated_at?: string | null;
    updated_by?: string | null;
    deleted_at?: string | null;
    };
  };
  CashTransactions: {
    Row: {
    id: string | null;
    session_id: string | null;
    transaction_type: Database['public']['Enums']['cash_transaction_type'];
    amount: unknown;
    direction: string;
    balance_before: unknown;
    balance_after: unknown;
    description: string;
    reference_id: string | null;
    reference_type: string;
    };
    Insert: {
    id?: string | null;
    session_id: string;
    transaction_type: Database['public']['Enums']['cash_transaction_type'];
    amount: unknown;
    direction: string;
    balance_before: unknown;
    balance_after: unknown;
    description: string;
    reference_id: string;
    reference_type: string;
    };
    Update: {
    id?: string | null;
    session_id?: string | null;
    transaction_type?: Database['public']['Enums']['cash_transaction_type'] | null;
    amount?: unknown | null;
    direction?: string | null;
    balance_before?: unknown | null;
    balance_after?: unknown | null;
    description?: string | null;
    reference_id?: string | null;
    reference_type?: string | null;
    };
  };
  CashExpenses: {
    Row: {
    id: string | null;
    transaction_id: string | null;
    expense_category: string;
    vendor_name: string;
    receipt_number: string;
    notes: string;
    };
    Insert: {
    id?: string | null;
    transaction_id: string;
    expense_category: string;
    vendor_name: string;
    receipt_number: string;
    notes: string;
    };
    Update: {
    id?: string | null;
    transaction_id?: string | null;
    expense_category?: string | null;
    vendor_name?: string | null;
    receipt_number?: string | null;
    notes?: string | null;
    };
  };
  BankDeposits: {
    Row: {
    id: string | null;
    transaction_id: string | null;
    bank_name: string;
    account_number: string;
    deposit_slip_number: string;
    deposited_by: string | null;
    notes: string;
    };
    Insert: {
    id?: string | null;
    transaction_id: string;
    bank_name: string;
    account_number: string;
    deposit_slip_number: string;
    deposited_by: string;
    notes: string;
    };
    Update: {
    id?: string | null;
    transaction_id?: string | null;
    bank_name?: string | null;
    account_number?: string | null;
    deposit_slip_number?: string | null;
    deposited_by?: string | null;
    notes?: string | null;
    };
  };
  CashDifferences: {
    Row: {
    id: string | null;
    session_id: string | null;
    expected_amount: unknown;
    actual_amount: unknown;
    difference: unknown;
    reason: string;
    };
    Insert: {
    id?: string | null;
    session_id: string;
    expected_amount: unknown;
    actual_amount: unknown;
    difference: unknown;
    reason: string;
    };
    Update: {
    id?: string | null;
    session_id?: string | null;
    expected_amount?: unknown | null;
    actual_amount?: unknown | null;
    difference?: unknown | null;
    reason?: string | null;
    };
  };
  DailyReconciliation: {
    Row: {
    id: string | null;
    store_id: string | null;
    reconciliation_date: string;
    status: Database['public']['Enums']['reconciliation_status'];
    opening_stock_value: unknown;
    received_value: unknown;
    sales_value: unknown;
    transfer_out_value: unknown;
    transfer_in_value: unknown;
    waste_value: unknown;
    staff_consumption_value: unknown;
    free_items_value: unknown;
    expected_closing_value: unknown;
    actual_closing_value: unknown;
    stock_variance: unknown;
    cash_expected: unknown;
    cash_actual: unknown;
    cash_variance: unknown;
    health_score: unknown;
    notes: string;
    reconciled_at: string | null;
    verified_at: string | null;
    verified_by: string | null;
    updated_at: string | null;
    updated_by: string | null;
    deleted_at: string | null;
    };
    Insert: {
    id?: string | null;
    store_id: string;
    reconciliation_date: string;
    status: Database['public']['Enums']['reconciliation_status'];
    opening_stock_value: unknown;
    received_value: unknown;
    sales_value: unknown;
    transfer_out_value: unknown;
    transfer_in_value: unknown;
    waste_value: unknown;
    staff_consumption_value: unknown;
    free_items_value: unknown;
    expected_closing_value: unknown;
    actual_closing_value: unknown;
    stock_variance: unknown;
    cash_expected: unknown;
    cash_actual: unknown;
    cash_variance: unknown;
    health_score: unknown;
    notes: string;
    reconciled_at: string;
    verified_at: string;
    verified_by: string;
    updated_at: string;
    updated_by: string;
    deleted_at: string;
    };
    Update: {
    id?: string | null;
    store_id?: string | null;
    reconciliation_date?: string | null;
    status?: Database['public']['Enums']['reconciliation_status'] | null;
    opening_stock_value?: unknown | null;
    received_value?: unknown | null;
    sales_value?: unknown | null;
    transfer_out_value?: unknown | null;
    transfer_in_value?: unknown | null;
    waste_value?: unknown | null;
    staff_consumption_value?: unknown | null;
    free_items_value?: unknown | null;
    expected_closing_value?: unknown | null;
    actual_closing_value?: unknown | null;
    stock_variance?: unknown | null;
    cash_expected?: unknown | null;
    cash_actual?: unknown | null;
    cash_variance?: unknown | null;
    health_score?: unknown | null;
    notes?: string | null;
    reconciled_at?: string | null;
    verified_at?: string | null;
    verified_by?: string | null;
    updated_at?: string | null;
    updated_by?: string | null;
    deleted_at?: string | null;
    };
  };
  ReconciliationStockItems: {
    Row: {
    id: string | null;
    reconciliation_id: string | null;
    product_id: string | null;
    product_name: string;
    sku: string;
    unit: string;
    opening_stock: unknown;
    received: unknown;
    sold: unknown;
    transferred: unknown;
    wasted: unknown;
    staff_consumed: unknown;
    free_items: unknown;
    expected_closing: unknown;
    actual_closing: unknown;
    variance: unknown;
    unit_cost: unknown;
    notes: string;
    };
    Insert: {
    id?: string | null;
    reconciliation_id: string;
    product_id: string;
    product_name: string;
    sku: string;
    unit: string;
    opening_stock: unknown;
    received: unknown;
    sold: unknown;
    transferred: unknown;
    wasted: unknown;
    staff_consumed: unknown;
    free_items: unknown;
    expected_closing: unknown;
    actual_closing: unknown;
    variance: unknown;
    unit_cost: unknown;
    notes: string;
    };
    Update: {
    id?: string | null;
    reconciliation_id?: string | null;
    product_id?: string | null;
    product_name?: string | null;
    sku?: string | null;
    unit?: string | null;
    opening_stock?: unknown | null;
    received?: unknown | null;
    sold?: unknown | null;
    transferred?: unknown | null;
    wasted?: unknown | null;
    staff_consumed?: unknown | null;
    free_items?: unknown | null;
    expected_closing?: unknown | null;
    actual_closing?: unknown | null;
    variance?: unknown | null;
    unit_cost?: unknown | null;
    notes?: string | null;
    };
  };
  ReconciliationWaste: {
    Row: {
    id: string | null;
    reconciliation_id: string | null;
    product_id: string | null;
    quantity: unknown;
    unit: string;
    reason: string;
    notes: string;
    };
    Insert: {
    id?: string | null;
    reconciliation_id: string;
    product_id: string;
    quantity: unknown;
    unit: string;
    reason: string;
    notes: string;
    };
    Update: {
    id?: string | null;
    reconciliation_id?: string | null;
    product_id?: string | null;
    quantity?: unknown | null;
    unit?: string | null;
    reason?: string | null;
    notes?: string | null;
    };
  };
  ReconciliationConsumption: {
    Row: {
    id: string | null;
    reconciliation_id: string | null;
    product_id: string | null;
    quantity: unknown;
    unit: string;
    consumed_by: string | null;
    notes: string;
    };
    Insert: {
    id?: string | null;
    reconciliation_id: string;
    product_id: string;
    quantity: unknown;
    unit: string;
    consumed_by: string;
    notes: string;
    };
    Update: {
    id?: string | null;
    reconciliation_id?: string | null;
    product_id?: string | null;
    quantity?: unknown | null;
    unit?: string | null;
    consumed_by?: string | null;
    notes?: string | null;
    };
  };
  ReconciliationFreebies: {
    Row: {
    id: string | null;
    reconciliation_id: string | null;
    product_id: string | null;
    quantity: unknown;
    unit: string;
    reason: string;
    notes: string;
    };
    Insert: {
    id?: string | null;
    reconciliation_id: string;
    product_id: string;
    quantity: unknown;
    unit: string;
    reason: string;
    notes: string;
    };
    Update: {
    id?: string | null;
    reconciliation_id?: string | null;
    product_id?: string | null;
    quantity?: unknown | null;
    unit?: string | null;
    reason?: string | null;
    notes?: string | null;
    };
  };
  ReconciliationCash: {
    Row: {
    id: string | null;
    reconciliation_id: string | null;
    denominations: Json;
    cash_total: unknown;
    card_total: unknown;
    upi_total: unknown;
    total_collections: unknown;
    notes: string;
    };
    Insert: {
    id?: string | null;
    reconciliation_id: string;
    denominations: Json;
    cash_total: unknown;
    card_total: unknown;
    upi_total: unknown;
    total_collections: unknown;
    notes: string;
    };
    Update: {
    id?: string | null;
    reconciliation_id?: string | null;
    denominations?: Json | null;
    cash_total?: unknown | null;
    card_total?: unknown | null;
    upi_total?: unknown | null;
    total_collections?: unknown | null;
    notes?: string | null;
    };
  };
  RootCauseAnalyses: {
    Row: {
    id: string | null;
    reconciliation_id: string | null;
    category: string;
    issue_description: string;
    root_cause: string;
    impact_amount: unknown;
    action_taken: string;
    action_owner: string;
    status: Database['public']['Enums']['analysis_status'];
    resolution_date: string;
    updated_at: string | null;
    updated_by: string | null;
    };
    Insert: {
    id?: string | null;
    reconciliation_id: string;
    category: string;
    issue_description: string;
    root_cause: string;
    impact_amount: unknown;
    action_taken: string;
    action_owner: string;
    status: Database['public']['Enums']['analysis_status'];
    resolution_date: string;
    updated_at: string;
    updated_by: string;
    };
    Update: {
    id?: string | null;
    reconciliation_id?: string | null;
    category?: string | null;
    issue_description?: string | null;
    root_cause?: string | null;
    impact_amount?: unknown | null;
    action_taken?: string | null;
    action_owner?: string | null;
    status?: Database['public']['Enums']['analysis_status'] | null;
    resolution_date?: string | null;
    updated_at?: string | null;
    updated_by?: string | null;
    };
  };
  HealthScoreLog: {
    Row: {
    id: string | null;
    store_id: string | null;
    reconciliation_id: string | null;
    reconciliation_date: string;
    health_score: unknown;
    stock_variance_pct: unknown;
    cash_variance_pct: unknown;
    waste_pct: unknown;
    };
    Insert: {
    id?: string | null;
    store_id: string;
    reconciliation_id: string;
    reconciliation_date: string;
    health_score: unknown;
    stock_variance_pct: unknown;
    cash_variance_pct: unknown;
    waste_pct: unknown;
    };
    Update: {
    id?: string | null;
    store_id?: string | null;
    reconciliation_id?: string | null;
    reconciliation_date?: string | null;
    health_score?: unknown | null;
    stock_variance_pct?: unknown | null;
    cash_variance_pct?: unknown | null;
    waste_pct?: unknown | null;
    };
  };
  NotificationPreferences: {
    Row: {
    id: string | null;
    user_id: string | null;
    store_id: string | null;
    type: Database['public']['Enums']['notification_type'];
    channel: Database['public']['Enums']['notification_channel'];
    enabled: boolean;
    updated_at: string | null;
    deleted_at: string | null;
    };
    Insert: {
    id?: string | null;
    user_id: string;
    store_id: string;
    type: Database['public']['Enums']['notification_type'];
    channel: Database['public']['Enums']['notification_channel'];
    enabled: boolean;
    updated_at: string;
    deleted_at: string;
    };
    Update: {
    id?: string | null;
    user_id?: string | null;
    store_id?: string | null;
    type?: Database['public']['Enums']['notification_type'] | null;
    channel?: Database['public']['Enums']['notification_channel'] | null;
    enabled?: boolean | null;
    updated_at?: string | null;
    deleted_at?: string | null;
    };
  };
  NotificationTemplates: {
    Row: {
    id: string | null;
    type: Database['public']['Enums']['notification_type'];
    channel: Database['public']['Enums']['notification_channel'];
    title_template: unknown;
    body_template: string;
    severity: Database['public']['Enums']['notification_severity'];
    is_active: boolean;
    updated_at: string | null;
    updated_by: string | null;
    deleted_at: string | null;
    };
    Insert: {
    id?: string | null;
    type: Database['public']['Enums']['notification_type'];
    channel: Database['public']['Enums']['notification_channel'];
    title_template: unknown;
    body_template: string;
    severity: Database['public']['Enums']['notification_severity'];
    is_active: boolean;
    updated_at: string;
    updated_by: string;
    deleted_at: string;
    };
    Update: {
    id?: string | null;
    type?: Database['public']['Enums']['notification_type'] | null;
    channel?: Database['public']['Enums']['notification_channel'] | null;
    title_template?: unknown | null;
    body_template?: string | null;
    severity?: Database['public']['Enums']['notification_severity'] | null;
    is_active?: boolean | null;
    updated_at?: string | null;
    updated_by?: string | null;
    deleted_at?: string | null;
    };
  };
  Permissions: {
    Row: {
    id: string | null;
    code: unknown;
    name: unknown;
    description: string;
    module: unknown;
    is_system: boolean;
    deleted_at: string | null;
    };
    Insert: {
    id?: string | null;
    code: unknown;
    name: unknown;
    description: string;
    module: unknown;
    is_system: boolean;
    deleted_at: string;
    };
    Update: {
    id?: string | null;
    code?: unknown | null;
    name?: unknown | null;
    description?: string | null;
    module?: unknown | null;
    is_system?: boolean | null;
    deleted_at?: string | null;
    };
  };
  Roles: {
    Row: {
    id: string | null;
    organization_id: string | null;
    name: unknown;
    slug: unknown;
    description: string;
    is_system: boolean;
    priority: number;
    updated_at: string | null;
    updated_by: string | null;
    deleted_at: string | null;
    };
    Insert: {
    id?: string | null;
    organization_id: string;
    name: unknown;
    slug: unknown;
    description: string;
    is_system: boolean;
    priority: number;
    updated_at: string;
    updated_by: string;
    deleted_at: string;
    };
    Update: {
    id?: string | null;
    organization_id?: string | null;
    name?: unknown | null;
    slug?: unknown | null;
    description?: string | null;
    is_system?: boolean | null;
    priority?: number | null;
    updated_at?: string | null;
    updated_by?: string | null;
    deleted_at?: string | null;
    };
  };
  RolePermissions: {
    Row: {
    id: string | null;
    role_id: string | null;
    permission_id: string | null;
    };
    Insert: {
    id?: string | null;
    role_id: string;
    permission_id: string;
    };
    Update: {
    id?: string | null;
    role_id?: string | null;
    permission_id?: string | null;
    };
  };
  AuditLogs: {
    Row: {
    id: string | null;
    organization_id: string | null;
    store_id: string | null;
    user_id: string | null;
    action: unknown;
    entity_type: unknown;
    entity_id: string | null;
    description: string;
    metadata: Json;
    ip_address: unknown;
    user_agent: string;
    };
    Insert: {
    id?: string | null;
    organization_id: string;
    store_id: string;
    user_id: string;
    action: unknown;
    entity_type: unknown;
    entity_id: string;
    description: string;
    metadata: Json;
    ip_address: unknown;
    user_agent: string;
    };
    Update: {
    id?: string | null;
    organization_id?: string | null;
    store_id?: string | null;
    user_id?: string | null;
    action?: unknown | null;
    entity_type?: unknown | null;
    entity_id?: string | null;
    description?: string | null;
    metadata?: Json | null;
    ip_address?: unknown | null;
    user_agent?: string | null;
    };
  };
  TaxRates: {
    Row: {
    id: string | null;
    organization_id: string | null;
    name: unknown;
    code: unknown;
    rate: unknown;
    type: unknown;
    is_default: boolean;
    is_compound: boolean;
    applies_to: unknown;
    description: string;
    is_active: boolean;
    effective_from: string;
    effective_to: string;
    updated_at: string | null;
    updated_by: string | null;
    deleted_at: string | null;
    };
    Insert: {
    id?: string | null;
    organization_id: string;
    name: unknown;
    code: unknown;
    rate: unknown;
    type: unknown;
    is_default: boolean;
    is_compound: boolean;
    applies_to: unknown;
    description: string;
    is_active: boolean;
    effective_from: string;
    effective_to: string;
    updated_at: string;
    updated_by: string;
    deleted_at: string;
    };
    Update: {
    id?: string | null;
    organization_id?: string | null;
    name?: unknown | null;
    code?: unknown | null;
    rate?: unknown | null;
    type?: unknown | null;
    is_default?: boolean | null;
    is_compound?: boolean | null;
    applies_to?: unknown | null;
    description?: string | null;
    is_active?: boolean | null;
    effective_from?: string | null;
    effective_to?: string | null;
    updated_at?: string | null;
    updated_by?: string | null;
    deleted_at?: string | null;
    };
  };
  BackupConfigs: {
    Row: {
    id: string | null;
    organization_id: string | null;
    frequency: unknown;
    retention_days: number;
    backup_type: Database['public']['Enums']['backup_type'];
    include_media: boolean;
    time_of_day: string;
    day_of_week: number;
    day_of_month: number;
    last_run_at: string | null;
    next_run_at: string | null;
    is_active: boolean;
    updated_at: string | null;
    deleted_at: string | null;
    };
    Insert: {
    id?: string | null;
    organization_id: string;
    frequency: unknown;
    retention_days: number;
    backup_type: Database['public']['Enums']['backup_type'];
    include_media: boolean;
    time_of_day: string;
    day_of_week: number;
    day_of_month: number;
    last_run_at: string;
    next_run_at: string;
    is_active: boolean;
    updated_at: string;
    deleted_at: string;
    };
    Update: {
    id?: string | null;
    organization_id?: string | null;
    frequency?: unknown | null;
    retention_days?: number | null;
    backup_type?: Database['public']['Enums']['backup_type'] | null;
    include_media?: boolean | null;
    time_of_day?: string | null;
    day_of_week?: number | null;
    day_of_month?: number | null;
    last_run_at?: string | null;
    next_run_at?: string | null;
    is_active?: boolean | null;
    updated_at?: string | null;
    deleted_at?: string | null;
    };
  };
  BackupHistory: {
    Row: {
    id: string | null;
    organization_id: string | null;
    config_id: string | null;
    backup_type: Database['public']['Enums']['backup_type'];
    status: Database['public']['Enums']['backup_status'];
    file_size: number;
    file_path: string;
    file_url: string;
    error_message: string;
    started_at: string | null;
    completed_at: string | null;
    };
    Insert: {
    id?: string | null;
    organization_id: string;
    config_id: string;
    backup_type: Database['public']['Enums']['backup_type'];
    status: Database['public']['Enums']['backup_status'];
    file_size: number;
    file_path: string;
    file_url: string;
    error_message: string;
    started_at: string;
    completed_at: string;
    };
    Update: {
    id?: string | null;
    organization_id?: string | null;
    config_id?: string | null;
    backup_type?: Database['public']['Enums']['backup_type'] | null;
    status?: Database['public']['Enums']['backup_status'] | null;
    file_size?: number | null;
    file_path?: string | null;
    file_url?: string | null;
    error_message?: string | null;
    started_at?: string | null;
    completed_at?: string | null;
    };
  };
    };
    Views: {};
    Functions: {};
    Enums: {
      user_role: 'admin' | 'manager' | 'staff';
      order_status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'completed' | 'cancelled' | 'refunded';
      payment_method: 'cash' | 'card' | 'mobile_payment' | 'online' | 'invoice' | 'other';
      payment_status: 'pending' | 'completed' | 'failed' | 'refunded' | 'partially_refunded';
      inventory_movement_type: 'received' | 'sold' | 'transferred' | 'adjusted' | 'damaged' | 'returned' | 'expired';
      address_type: 'billing' | 'shipping' | 'both';
      customer_group: 'regular' | 'vip' | 'wholesale' | 'new';
      supplier_order_status: 'draft' | 'pending' | 'approved' | 'shipped' | 'received' | 'cancelled';
      payment_terms: 'immediate' | 'net_15' | 'net_30' | 'net_60' | 'due_on_receipt';
      ingredient_type: 'raw' | 'prepared' | 'packaged' | 'other';
      notification_type: 'low_stock' | 'cash_difference' | 'stock_difference' | 'expiry' | 'production_delay';
      activity_action: 'created' | 'updated' | 'deleted' | 'restored' | 'status_changed' | 'logged_in' | 'logged_out' | 'exported' | 'imported';
      store_type: 'retail' | 'warehouse' | 'kiosk' | 'food_truck' | 'popup';
      transfer_status: 'draft' | 'pending' | 'approved' | 'in_transit' | 'completed' | 'cancelled';
      production_status: 'planned' | 'in_progress' | 'completed' | 'cancelled';
      dispatch_status: 'pending' | 'dispatched' | 'in_transit' | 'delivered' | 'cancelled';
      receipt_status: 'received' | 'partially_received' | 'damaged';
      cash_transaction_type: 'opening' | 'expense' | 'withdrawal' | 'bank_deposit' | 'closing' | 'adjustment';
      session_status: 'open' | 'closed';
      reconciliation_status: 'draft' | 'completed' | 'verified';
      analysis_status: 'open' | 'resolved';
      notification_severity: 'info' | 'warning' | 'critical';
      notification_channel: 'dashboard' | 'push' | 'mobile';
      backup_status: 'pending' | 'in_progress' | 'completed' | 'failed';
      backup_type: 'full' | 'partial' | 'config_only';
    };
    CompositeTypes: {};
  };
};
