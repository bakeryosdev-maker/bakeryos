-- BakeryOS Seed Data
-- Run via: psql -U postgres -d bakeryos -f seed.sql

INSERT INTO stores (id, name, slug, address, phone, email, status) VALUES
  ('s1', 'Downtown Bakery', 'downtown', '42 Main Street, Downtown', '+91-98765-43210', 'downtown@bakeryos.com', 'active'),
  ('s2', 'Mall Kiosk', 'mall', 'Level 2, City Mall, MG Road', '+91-98765-43211', 'mall@bakeryos.com', 'active'),
  ('s3', 'Westside Warehouse', 'warehouse', 'Industrial Area, Phase 2', '+91-98765-43212', 'warehouse@bakeryos.com', 'active');

INSERT INTO employees (id, store_id, name, email, phone, role, salary, status, joined_at)
VALUES
  ('e1', 's1', 'Rajesh Kumar', 'rajesh@bakeryos.com', '+91-98765-43220', 'Manager', 45000, 'active', '2024-01-15'),
  ('e2', 's1', 'Priya Sharma', 'priya@bakeryos.com', '+91-98765-43221', 'Baker', 28000, 'active', '2024-03-01'),
  ('e3', 's2', 'Amit Patel', 'amit@bakeryos.com', '+91-98765-43222', 'Cashier', 22000, 'active', '2024-06-01');

INSERT INTO products (id, name, sku, category, unit, unit_cost, tax_rate, status)
VALUES
  ('p1', 'Sourdough Loaf', 'BRD-001', 'bread', 'loaf', 180, 5, 'active'),
  ('p2', 'Baguette', 'BRD-002', 'bread', 'loaf', 60, 5, 'active'),
  ('p3', 'Butter Croissant', 'PST-001', 'pastry', 'pcs', 45, 5, 'active'),
  ('p4', 'Chocolate Cake', 'CAK-001', 'cake', 'slice', 120, 5, 'active'),
  ('p5', 'Cinnamon Roll', 'PST-002', 'pastry', 'pcs', 55, 5, 'active');

INSERT INTO inventory (id, store_id, product_id, batch_no, quantity, unit, unit_cost, expiry_date)
VALUES
  ('i1', 's1', 'p1', 'B-2026-001', 12, 'loaf', 180, '2026-07-15'),
  ('i2', 's1', 'p2', 'B-2026-002', 8, 'loaf', 60, '2026-07-10'),
  ('i3', 's1', 'p3', 'B-2026-003', 15, 'pcs', 45, '2026-07-05'),
  ('i4', 's1', 'p4', 'B-2026-004', 3, 'slice', 120, '2026-07-20'),
  ('i5', 's2', 'p1', 'B-2026-005', 5, 'loaf', 180, '2026-07-15');

INSERT INTO inventory_movements (id, inventory_id, type, quantity, before_qty, after_qty, reference, reason, created_by)
VALUES
  ('m1', 'i1', 'received', 12, 0, 12, 'PO-2026-001', 'Initial stock', 'e1'),
  ('m2', 'i2', 'received', 8, 0, 8, 'PO-2026-001', 'Initial stock', 'e1'),
  ('m3', 'i1', 'sold', -2, 12, 10, 'INV-2026-101', 'Sold to customer', 'e2');

INSERT INTO cash_sessions (id, store_id, opened_by, closed_by, opened_at, closed_at, opening_balance, expected_closing, actual_closing, status)
VALUES
  ('cs1', 's1', 'e3', 'e3', NOW() - INTERVAL '8 hours', NOW(), 5000, 12450, 12450, 'completed');
