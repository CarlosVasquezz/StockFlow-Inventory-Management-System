
import pool from '../config/database.js'

// ======================================================
// DASHBOARD SUMMARY
// ======================================================

export const getDashboardSummary = async (db = pool) => {
  const [rows] = await db.execute(`
    SELECT
      (
        SELECT COUNT(*)
        FROM products
      ) AS totalProducts,

      (
        SELECT COUNT(*)
        FROM products
        WHERE is_active = 1
      ) AS activeProducts,

      (
        SELECT COUNT(*)
        FROM categories
        WHERE is_active = 1
      ) AS activeCategories,

      (
        SELECT COUNT(*)
        FROM warehouses
        WHERE is_active = 1
      ) AS activeWarehouses,

      (
        SELECT COUNT(*)
        FROM suppliers
        WHERE is_active = 1
      ) AS activeSuppliers,

      (
        SELECT COUNT(*)
        FROM inventory
      ) AS totalInventoryRecords,

      (
        SELECT COALESCE(SUM(quantity), 0)
        FROM inventory
      ) AS totalUnits,

      (
        SELECT CAST(
          COALESCE(SUM(i.quantity * p.cost_price), 0)
          AS DECIMAL(30, 2)
        )
        FROM inventory i
        INNER JOIN products p
          ON p.id = i.product_id
      ) AS inventoryValue,

      (
        SELECT CAST(
          COALESCE(SUM(i.quantity * p.sale_price), 0)
          AS DECIMAL(30, 2)
        )
        FROM inventory i
        INNER JOIN products p
          ON p.id = i.product_id
      ) AS potentialSaleValue,

      (
        SELECT COUNT(*)
        FROM inventory i
        INNER JOIN products p
          ON p.id = i.product_id
        INNER JOIN warehouses w
          ON w.id = i.warehouse_id
        WHERE i.quantity > 0
          AND i.quantity <= i.minimum_stock
          AND p.is_active = 1
          AND w.is_active = 1
      ) AS lowStock,

      (
        SELECT COUNT(*)
        FROM inventory i
        INNER JOIN products p
          ON p.id = i.product_id
        INNER JOIN warehouses w
          ON w.id = i.warehouse_id
        WHERE i.quantity = 0
          AND p.is_active = 1
          AND w.is_active = 1
      ) AS outOfStock
  `)

  return rows[0]
}

// ======================================================
// STOCK MOVEMENT TRENDS
// ======================================================

export const getMovementTrends = async (
  days,
  db = pool
) => {
  const [rows] = await db.execute(`
    WITH RECURSIVE date_range AS (
      SELECT DATE_SUB(
        CURRENT_DATE(),
        INTERVAL ? DAY
      ) AS movement_date

      UNION ALL

      SELECT DATE_ADD(
        movement_date,
        INTERVAL 1 DAY
      )
      FROM date_range
      WHERE movement_date < CURRENT_DATE()
    ),

    daily_movements AS (
      SELECT
        DATE(created_at) AS movement_date,

        SUM(
          CASE
            WHEN movement_type = 'IN'
            THEN quantity
            ELSE 0
          END
        ) AS stockIn,

        SUM(
          CASE
            WHEN movement_type = 'OUT'
            THEN ABS(quantity)
            ELSE 0
          END
        ) AS stockOut,

        SUM(
          CASE
            WHEN movement_type = 'ADJUSTMENT'
              AND quantity > 0
            THEN quantity
            ELSE 0
          END
        ) AS positiveAdjustments,

        SUM(
          CASE
            WHEN movement_type = 'ADJUSTMENT'
              AND quantity < 0
            THEN ABS(quantity)
            ELSE 0
          END
        ) AS negativeAdjustments,

        COUNT(*) AS movementCount

      FROM stock_movements

      WHERE created_at >= DATE_SUB(
        CURRENT_DATE(),
        INTERVAL ? DAY
      )

      AND created_at < DATE_ADD(
        CURRENT_DATE(),
        INTERVAL 1 DAY
      )

      GROUP BY DATE(created_at)
    )

    SELECT
      DATE_FORMAT(
        dr.movement_date,
        '%Y-%m-%d'
      ) AS date,

      COALESCE(dm.stockIn, 0) AS stockIn,

      COALESCE(dm.stockOut, 0) AS stockOut,

      COALESCE(
        dm.positiveAdjustments,
        0
      ) AS positiveAdjustments,

      COALESCE(
        dm.negativeAdjustments,
        0
      ) AS negativeAdjustments,

      COALESCE(
        dm.movementCount,
        0
      ) AS movementCount

    FROM date_range dr

    LEFT JOIN daily_movements dm
      ON dm.movement_date = dr.movement_date

    ORDER BY dr.movement_date ASC
  `, [days - 1, days - 1])

  return rows
}

// ======================================================
// INVENTORY VALUE BY CATEGORY
// ======================================================

export const getCategoryDistribution = async (
  db = pool
) => {
  const [rows] = await db.execute(`
    SELECT
      c.id AS categoryId,

      c.name AS categoryName,

      c.is_active AS isActive,

      COUNT(DISTINCT p.id) AS productCount,

      COALESCE(
        SUM(i.quantity),
        0
      ) AS totalUnits,

      CAST(
        COALESCE(
          SUM(i.quantity * p.cost_price),
          0
        )
        AS DECIMAL(30, 2)
      ) AS inventoryValue

    FROM categories c

    LEFT JOIN products p
      ON p.category_id = c.id

    LEFT JOIN inventory i
      ON i.product_id = p.id

    GROUP BY
      c.id,
      c.name,
      c.is_active

    ORDER BY
      inventoryValue DESC,
      c.name ASC
  `)

  return rows
}

// ======================================================
// INVENTORY DISTRIBUTION BY WAREHOUSE
// ======================================================

export const getWarehouseDistribution = async (
  db = pool
) => {
  const [rows] = await db.execute(`
    SELECT
      w.id AS warehouseId,

      w.name AS warehouseName,

      w.location,

      w.is_active AS isActive,

      COUNT(i.id) AS productCount,

      COALESCE(
        SUM(i.quantity),
        0
      ) AS totalUnits,

      CAST(
        COALESCE(
          SUM(i.quantity * p.cost_price),
          0
        )
        AS DECIMAL(30, 2)
      ) AS inventoryValue,

      COALESCE(
        SUM(
          CASE
            WHEN i.quantity > 0
              AND i.quantity <= i.minimum_stock
              AND p.is_active = 1
              AND w.is_active = 1
            THEN 1
            ELSE 0
          END
        ),
        0
      ) AS lowStock,

      COALESCE(
        SUM(
          CASE
            WHEN i.quantity = 0
              AND p.is_active = 1
              AND w.is_active = 1
            THEN 1
            ELSE 0
          END
        ),
        0
      ) AS outOfStock

    FROM warehouses w

    LEFT JOIN inventory i
      ON i.warehouse_id = w.id

    LEFT JOIN products p
      ON p.id = i.product_id

    GROUP BY
      w.id,
      w.name,
      w.location,
      w.is_active

    ORDER BY
      inventoryValue DESC,
      w.name ASC
  `)

  return rows
}

// ======================================================
// STOCK ALERTS
// ======================================================

export const getStockAlerts = async (
  limit = 10,
  db = pool
) => {
  const [rows] = await db.execute(`
    SELECT
      i.id,

      i.product_id AS productId,

      p.name AS productName,

      p.sku,

      p.image_url AS imageUrl,

      c.name AS categoryName,

      i.warehouse_id AS warehouseId,

      w.name AS warehouseName,

      i.quantity,

      i.minimum_stock AS minimumStock,

      GREATEST(
        i.minimum_stock - i.quantity,
        0
      ) AS shortage,

      CASE
        WHEN i.quantity = 0
          THEN 'out_of_stock'

        ELSE 'low_stock'
      END AS stockStatus,

      i.updated_at AS updatedAt

    FROM inventory i

    INNER JOIN products p
      ON p.id = i.product_id

    INNER JOIN categories c
      ON c.id = p.category_id

    INNER JOIN warehouses w
      ON w.id = i.warehouse_id

    WHERE p.is_active = 1
      AND w.is_active = 1

      AND (
        i.quantity = 0
        OR i.quantity <= i.minimum_stock
      )

    ORDER BY
      CASE
        WHEN i.quantity = 0 THEN 0
        ELSE 1
      END ASC,

      shortage DESC,

      i.quantity ASC,

      i.id ASC

    LIMIT ?
  `, [limit])

  return rows
}

// ======================================================
// RECENT STOCK MOVEMENTS
// ======================================================

export const getRecentMovements = async (
  limit = 10,
  db = pool
) => {
  const [rows] = await db.execute(`
    SELECT
      CAST(sm.id AS CHAR) AS id,

      sm.product_id AS productId,

      p.name AS productName,

      p.sku,

      sm.warehouse_id AS warehouseId,

      w.name AS warehouseName,

      sm.user_id AS userId,

      u.full_name AS userName,

      sm.movement_type AS movementType,

      sm.quantity,

      sm.previous_stock AS previousStock,

      sm.new_stock AS newStock,

      sm.reference,

      sm.created_at AS createdAt

    FROM stock_movements sm

    INNER JOIN products p
      ON p.id = sm.product_id

    INNER JOIN warehouses w
      ON w.id = sm.warehouse_id

    INNER JOIN users u
      ON u.id = sm.user_id

    ORDER BY
      sm.created_at DESC,
      sm.id DESC

    LIMIT ?
  `, [limit])

  return rows
}
