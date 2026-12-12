
CREATE DATABASE IF NOT EXISTS stockflow
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_0900_ai_ci;

USE stockflow;

-- =========================================
-- ROLES
-- =========================================

CREATE TABLE roles (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    description VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- =========================================
-- USERS
-- =========================================

CREATE TABLE users (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    role_id INT UNSIGNED NOT NULL,
    full_name VARCHAR(150) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (role_id) REFERENCES roles(id)
        ON DELETE RESTRICT
) ENGINE=InnoDB;

-- =========================================
-- CATEGORIES
-- =========================================

CREATE TABLE categories (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- =========================================
-- SUPPLIERS
-- =========================================

CREATE TABLE suppliers (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    contact_name VARCHAR(150),
    email VARCHAR(150),
    phone VARCHAR(30),
    address VARCHAR(255),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- =========================================
-- PRODUCTS
-- =========================================

CREATE TABLE products (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    category_id INT UNSIGNED NOT NULL,
    sku VARCHAR(50) NOT NULL UNIQUE,
    barcode VARCHAR(100) UNIQUE,
    name VARCHAR(150) NOT NULL,
    description TEXT,
    cost_price DECIMAL(12,2) NOT NULL DEFAULT 0,
    sale_price DECIMAL(12,2) NOT NULL DEFAULT 0,
    image_url VARCHAR(500),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    CHECK (cost_price >= 0),
    CHECK (sale_price >= 0),

    FOREIGN KEY (category_id) REFERENCES categories(id)
        ON DELETE RESTRICT
) ENGINE=InnoDB;

-- =========================================
-- PRODUCT SUPPLIERS
-- =========================================

CREATE TABLE product_suppliers (
    product_id INT UNSIGNED NOT NULL,
    supplier_id INT UNSIGNED NOT NULL,
    supplier_price DECIMAL(12,2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (product_id, supplier_id),

    CHECK (supplier_price >= 0),

    FOREIGN KEY (product_id) REFERENCES products(id)
        ON DELETE RESTRICT,

    FOREIGN KEY (supplier_id) REFERENCES suppliers(id)
        ON DELETE RESTRICT
) ENGINE=InnoDB;

-- =========================================
-- WAREHOUSES
-- =========================================

CREATE TABLE warehouses (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    location VARCHAR(255),
    description TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- =========================================
-- INVENTORY
-- =========================================

CREATE TABLE inventory (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    product_id INT UNSIGNED NOT NULL,
    warehouse_id INT UNSIGNED NOT NULL,
    quantity INT NOT NULL DEFAULT 0,
    minimum_stock INT NOT NULL DEFAULT 5,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    UNIQUE KEY unique_product_warehouse (
        product_id, warehouse_id
    ),

    CHECK (quantity >= 0),
    CHECK (minimum_stock >= 0),

    FOREIGN KEY (product_id) REFERENCES products(id)
        ON DELETE RESTRICT,

    FOREIGN KEY (warehouse_id) REFERENCES warehouses(id)
        ON DELETE RESTRICT
) ENGINE=InnoDB;

-- =========================================
-- STOCK MOVEMENTS
-- =========================================

CREATE TABLE stock_movements (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    product_id INT UNSIGNED NOT NULL,
    warehouse_id INT UNSIGNED NOT NULL,
    user_id INT UNSIGNED NOT NULL,

    movement_type ENUM(
        'IN',
        'OUT',
        'ADJUSTMENT'
    ) NOT NULL,

    quantity INT NOT NULL,
    previous_stock INT NOT NULL,
    new_stock INT NOT NULL,

    reference VARCHAR(100),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CHECK (quantity <> 0),
    CHECK (previous_stock >= 0),
    CHECK (new_stock >= 0),
    CHECK (new_stock = previous_stock + quantity),

    CHECK (
        (movement_type = 'IN' AND quantity > 0)
        OR
        (movement_type = 'OUT' AND quantity < 0)
        OR
        (movement_type = 'ADJUSTMENT')
    ),

    FOREIGN KEY (product_id, warehouse_id)
        REFERENCES inventory(product_id, warehouse_id)
        ON DELETE RESTRICT,

    FOREIGN KEY (user_id) REFERENCES users(id)
        ON DELETE RESTRICT,

    INDEX idx_movement_date (created_at),
    INDEX idx_product_date (product_id, created_at),
    INDEX idx_warehouse_date (warehouse_id, created_at)
) ENGINE=InnoDB;
