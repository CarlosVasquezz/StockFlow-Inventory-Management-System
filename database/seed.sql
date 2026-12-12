
USE stockflow;

-- Default roles

INSERT INTO roles (name, description)
VALUES
    ('admin', 'Full system access'),
    ('manager', 'Inventory and product management'),
    ('operator', 'Stock movement operations');

-- Default categories

INSERT INTO categories (name, description)
VALUES
    ('Electronics', 'Electronic devices'),
    ('Accessories', 'General accessories'),
    ('Office Supplies', 'Office products'),
    ('Other', 'Uncategorized products');

-- Default warehouse

INSERT INTO warehouses (name, location, description)
VALUES (
    'Main Warehouse',
    'El Salvador',
    'Default inventory warehouse'
);
