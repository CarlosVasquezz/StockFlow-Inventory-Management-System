USE stockflow;

-- Safe to rerun: demo rows use stable names, SKUs and movement references.
-- Create at least one active user before running this script if you want
-- demo movement history to be populated.

START TRANSACTION;

-- Default roles

INSERT INTO roles (name, description)
VALUES
    ('admin', 'Full system access'),
    ('manager', 'Inventory and product management'),
    ('operator', 'Stock movement operations')
ON DUPLICATE KEY UPDATE
    id = id;

-- Default categories

INSERT INTO categories (name, description)
VALUES
    ('Electronics', 'Electronic devices'),
    ('Accessories', 'General accessories'),
    ('Office Supplies', 'Office products'),
    ('Other', 'Uncategorized products')
ON DUPLICATE KEY UPDATE
    id = id;

-- Default and demo warehouses

INSERT INTO warehouses (name, location, description)
VALUES
    (
        'Main Warehouse',
        'El Salvador',
        'Default inventory warehouse'
    ),
    (
        'Demo East Warehouse',
        'San Miguel, El Salvador',
        'Sample warehouse for the StockFlow demo'
    ),
    (
        'Demo West Warehouse',
        'Santa Ana, El Salvador',
        'Sample warehouse for the StockFlow demo'
    )
ON DUPLICATE KEY UPDATE
    id = id;

-- Demo suppliers. The example domains and phone numbers are placeholders.

INSERT INTO suppliers (
    name,
    contact_name,
    email,
    phone,
    address
)
SELECT
    'Demo Tech Supply',
    'Alex Demo',
    'sales@demo-tech.example',
    '+503 0000-0001',
    'Demo District, San Salvador'
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1
    FROM suppliers
    WHERE name = 'Demo Tech Supply'
);

INSERT INTO suppliers (
    name,
    contact_name,
    email,
    phone,
    address
)
SELECT
    'Sample Office Goods',
    'Jordan Sample',
    'orders@sample-office.example',
    '+503 0000-0002',
    'Demo District, Santa Tecla'
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1
    FROM suppliers
    WHERE name = 'Sample Office Goods'
);

INSERT INTO suppliers (
    name,
    contact_name,
    email,
    phone,
    address
)
SELECT
    'Example Accessories Co',
    'Taylor Example',
    'hello@example-accessories.example',
    '+503 0000-0003',
    'Demo District, San Salvador'
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1
    FROM suppliers
    WHERE name = 'Example Accessories Co'
);

-- Demo products

INSERT INTO products (
    category_id,
    sku,
    barcode,
    name,
    description,
    cost_price,
    sale_price
)
VALUES
    (
        (SELECT id FROM categories WHERE name = 'Electronics' LIMIT 1),
        'DEMO-LAP-001',
        'DEMO-BAR-LAP-001',
        'Demo Pro Laptop',
        'Sample 14-inch laptop for demonstration',
        550.00,
        699.99
    ),
    (
        (SELECT id FROM categories WHERE name = 'Electronics' LIMIT 1),
        'DEMO-PHN-001',
        'DEMO-BAR-PHN-001',
        'Sample Smart Phone',
        'Sample smartphone for demonstration',
        320.00,
        429.99
    ),
    (
        (SELECT id FROM categories WHERE name = 'Accessories' LIMIT 1),
        'DEMO-KEY-001',
        'DEMO-BAR-KEY-001',
        'Example Wireless Keyboard',
        'Wireless keyboard for demonstration',
        22.00,
        39.99
    ),
    (
        (SELECT id FROM categories WHERE name = 'Electronics' LIMIT 1),
        'DEMO-MON-001',
        'DEMO-BAR-MON-001',
        'Demo HD Monitor',
        '24-inch monitor for demonstration',
        120.00,
        179.99
    ),
    (
        (SELECT id FROM categories WHERE name = 'Office Supplies' LIMIT 1),
        'DEMO-PRN-001',
        'DEMO-BAR-PRN-001',
        'Sample Office Printer',
        'Color printer for demonstration',
        85.00,
        129.99
    ),
    (
        (SELECT id FROM categories WHERE name = 'Office Supplies' LIMIT 1),
        'DEMO-CHR-001',
        'DEMO-BAR-CHR-001',
        'Example Office Chair',
        'Ergonomic chair for demonstration',
        65.00,
        99.99
    ),
    (
        (SELECT id FROM categories WHERE name = 'Accessories' LIMIT 1),
        'DEMO-USB-001',
        'DEMO-BAR-USB-001',
        'Demo USB-C Cable',
        'One-meter USB-C cable for demonstration',
        7.50,
        14.99
    ),
    (
        (SELECT id FROM categories WHERE name = 'Office Supplies' LIMIT 1),
        'DEMO-DSK-001',
        'DEMO-BAR-DSK-001',
        'Sample Standing Desk',
        'Adjustable desk for demonstration',
        140.00,
        219.99
    )
ON DUPLICATE KEY UPDATE
    id = id;

-- Demo supplier-product relationships

INSERT INTO product_suppliers (
    product_id,
    supplier_id,
    supplier_price
)
SELECT
    p.id,
    s.id,
    demo.supplier_price
FROM (
    SELECT
        'DEMO-LAP-001' AS sku,
        'Demo Tech Supply' AS supplier_name,
        535.00 AS supplier_price
    UNION ALL SELECT 'DEMO-PHN-001', 'Demo Tech Supply', 305.00
    UNION ALL SELECT 'DEMO-MON-001', 'Demo Tech Supply', 112.00
    UNION ALL SELECT 'DEMO-KEY-001', 'Example Accessories Co', 19.50
    UNION ALL SELECT 'DEMO-USB-001', 'Example Accessories Co', 6.25
    UNION ALL SELECT 'DEMO-PRN-001', 'Sample Office Goods', 79.00
    UNION ALL SELECT 'DEMO-CHR-001', 'Sample Office Goods', 58.00
    UNION ALL SELECT 'DEMO-DSK-001', 'Sample Office Goods', 132.00
) AS demo
INNER JOIN products p
    ON p.sku = demo.sku
INNER JOIN suppliers s
    ON s.name = demo.supplier_name
ON DUPLICATE KEY UPDATE
    product_id = VALUES(product_id);

-- Register demo products in warehouses with zero initial stock.

INSERT INTO inventory (
    product_id,
    warehouse_id,
    quantity,
    minimum_stock
)
SELECT
    p.id,
    w.id,
    0,
    demo.minimum_stock
FROM (
    SELECT
        'DEMO-LAP-001' AS sku,
        'Main Warehouse' AS warehouse_name,
        10 AS minimum_stock
    UNION ALL SELECT 'DEMO-PHN-001', 'Main Warehouse', 10
    UNION ALL SELECT 'DEMO-KEY-001', 'Main Warehouse', 10
    UNION ALL SELECT 'DEMO-MON-001', 'Main Warehouse', 5
    UNION ALL SELECT 'DEMO-PRN-001', 'Main Warehouse', 8
    UNION ALL SELECT 'DEMO-CHR-001', 'Main Warehouse', 5
    UNION ALL SELECT 'DEMO-USB-001', 'Main Warehouse', 10
    UNION ALL SELECT 'DEMO-DSK-001', 'Main Warehouse', 5
    UNION ALL SELECT 'DEMO-LAP-001', 'Demo East Warehouse', 5
    UNION ALL SELECT 'DEMO-KEY-001', 'Demo East Warehouse', 5
    UNION ALL SELECT 'DEMO-PHN-001', 'Demo West Warehouse', 5
) AS demo
INNER JOIN products p
    ON p.sku = demo.sku
INNER JOIN warehouses w
    ON w.name = demo.warehouse_name
ON DUPLICATE KEY UPDATE
    product_id = VALUES(product_id);

-- Seed an auditable movement history using an existing active user.
-- If no active user exists, these SELECT-based inserts add no movement rows.

INSERT INTO stock_movements (
    product_id,
    warehouse_id,
    user_id,
    movement_type,
    quantity,
    previous_stock,
    new_stock,
    reference,
    notes,
    created_at
)
SELECT
    p.id,
    w.id,
    seed_user.id,
    demo.movement_type,
    demo.quantity,
    demo.previous_stock,
    demo.new_stock,
    demo.reference,
    demo.notes,
    DATE_SUB(CURRENT_TIMESTAMP, INTERVAL demo.days_ago DAY)
FROM (
    SELECT
        'DEMO-LAP-001' AS sku,
        'Main Warehouse' AS warehouse_name,
        'IN' AS movement_type,
        40 AS quantity,
        0 AS previous_stock,
        40 AS new_stock,
        'DEMO-SEED-LAP-MAIN-IN' AS reference,
        'Opening demo stock' AS notes,
        20 AS days_ago
    UNION ALL SELECT 'DEMO-LAP-001', 'Main Warehouse', 'OUT', -5, 40, 35,
        'DEMO-SEED-LAP-MAIN-OUT', 'Sample customer order', 12
    UNION ALL SELECT 'DEMO-LAP-001', 'Main Warehouse', 'ADJUSTMENT', 2, 35, 37,
        'DEMO-SEED-LAP-MAIN-ADJ', 'Demo stock count correction', 2
    UNION ALL SELECT 'DEMO-PHN-001', 'Main Warehouse', 'IN', 30, 0, 30,
        'DEMO-SEED-PHN-MAIN-IN', 'Opening demo stock', 18
    UNION ALL SELECT 'DEMO-PHN-001', 'Main Warehouse', 'OUT', -9, 30, 21,
        'DEMO-SEED-PHN-MAIN-OUT', 'Sample customer order', 5
    UNION ALL SELECT 'DEMO-KEY-001', 'Main Warehouse', 'IN', 12, 0, 12,
        'DEMO-SEED-KEY-MAIN-IN', 'Opening demo stock', 16
    UNION ALL SELECT 'DEMO-KEY-001', 'Main Warehouse', 'OUT', -4, 12, 8,
        'DEMO-SEED-KEY-MAIN-OUT', 'Sample customer order', 3
    UNION ALL SELECT 'DEMO-MON-001', 'Main Warehouse', 'IN', 10, 0, 10,
        'DEMO-SEED-MON-MAIN-IN', 'Opening demo stock', 14
    UNION ALL SELECT 'DEMO-MON-001', 'Main Warehouse', 'OUT', -10, 10, 0,
        'DEMO-SEED-MON-MAIN-OUT', 'Sample customer orders', 1
    UNION ALL SELECT 'DEMO-PRN-001', 'Main Warehouse', 'IN', 18, 0, 18,
        'DEMO-SEED-PRN-MAIN-IN', 'Opening demo stock', 11
    UNION ALL SELECT 'DEMO-PRN-001', 'Main Warehouse', 'OUT', -3, 18, 15,
        'DEMO-SEED-PRN-MAIN-OUT', 'Sample customer order', 4
    UNION ALL SELECT 'DEMO-CHR-001', 'Main Warehouse', 'IN', 8, 0, 8,
        'DEMO-SEED-CHR-MAIN-IN', 'Opening demo stock', 10
    UNION ALL SELECT 'DEMO-CHR-001', 'Main Warehouse', 'OUT', -3, 8, 5,
        'DEMO-SEED-CHR-MAIN-OUT', 'Sample customer order', 2
    UNION ALL SELECT 'DEMO-USB-001', 'Main Warehouse', 'IN', 20, 0, 20,
        'DEMO-SEED-USB-MAIN-IN', 'Opening demo stock', 9
    UNION ALL SELECT 'DEMO-USB-001', 'Main Warehouse', 'OUT', -16, 20, 4,
        'DEMO-SEED-USB-MAIN-OUT', 'Sample customer orders', 1
    UNION ALL SELECT 'DEMO-DSK-001', 'Main Warehouse', 'IN', 15, 0, 15,
        'DEMO-SEED-DSK-MAIN-IN', 'Opening demo stock', 8
    UNION ALL SELECT 'DEMO-DSK-001', 'Main Warehouse', 'OUT', -4, 15, 11,
        'DEMO-SEED-DSK-MAIN-OUT', 'Sample customer order', 2
    UNION ALL SELECT 'DEMO-LAP-001', 'Demo East Warehouse', 'IN', 12, 0, 12,
        'DEMO-SEED-LAP-EAST-IN', 'Opening demo stock', 7
    UNION ALL SELECT 'DEMO-LAP-001', 'Demo East Warehouse', 'OUT', -2, 12, 10,
        'DEMO-SEED-LAP-EAST-OUT', 'Sample warehouse transfer', 1
    UNION ALL SELECT 'DEMO-KEY-001', 'Demo East Warehouse', 'IN', 8, 0, 8,
        'DEMO-SEED-KEY-EAST-IN', 'Opening demo stock', 6
    UNION ALL SELECT 'DEMO-KEY-001', 'Demo East Warehouse', 'OUT', -1, 8, 7,
        'DEMO-SEED-KEY-EAST-OUT', 'Sample customer order', 1
    UNION ALL SELECT 'DEMO-PHN-001', 'Demo West Warehouse', 'IN', 16, 0, 16,
        'DEMO-SEED-PHN-WEST-IN', 'Opening demo stock', 5
    UNION ALL SELECT 'DEMO-PHN-001', 'Demo West Warehouse', 'OUT', -4, 16, 12,
        'DEMO-SEED-PHN-WEST-OUT', 'Sample customer order', 1
) AS demo
INNER JOIN products p
    ON p.sku = demo.sku
INNER JOIN warehouses w
    ON w.name = demo.warehouse_name
INNER JOIN (
    SELECT id
    FROM users
    WHERE is_active = TRUE
    ORDER BY id
    LIMIT 1
) AS seed_user
    ON TRUE
WHERE NOT EXISTS (
    SELECT 1
    FROM stock_movements existing
    WHERE existing.reference = demo.reference
);

-- Keep demo inventory quantities consistent with the movement ledger.

UPDATE inventory i
INNER JOIN products p
    ON p.id = i.product_id
SET i.quantity = COALESCE(
    (
        SELECT SUM(sm.quantity)
        FROM stock_movements sm
        WHERE sm.product_id = i.product_id
          AND sm.warehouse_id = i.warehouse_id
    ),
    0
)
WHERE p.sku LIKE 'DEMO-%';

COMMIT;

-- Quick verification

SELECT
    (SELECT COUNT(*) FROM products WHERE sku LIKE 'DEMO-%') AS demoProducts,
    (SELECT COUNT(*) FROM suppliers
        WHERE name IN ('Demo Tech Supply', 'Sample Office Goods', 'Example Accessories Co')) AS demoSuppliers,
    (SELECT COUNT(*) FROM inventory i
        INNER JOIN products p ON p.id = i.product_id
        WHERE p.sku LIKE 'DEMO-%') AS demoInventoryRecords,
    (SELECT COUNT(*) FROM stock_movements WHERE reference LIKE 'DEMO-SEED-%') AS demoMovements;
