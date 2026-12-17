import express from "express";
import cors from "cors";

import pool from "./config/database.js";

// ======================================================
// ROUTES
// ======================================================

import authRoutes from "./routes/auth.routes.js";

import categoryRoutes from "./routes/category.routes.js";

import productRoutes from "./routes/product.routes.js";

import supplierRoutes from "./routes/supplier.routes.js";

import warehouseRoutes from "./routes/warehouse.routes.js";

import inventoryRoutes from "./routes/inventory.routes.js";

import movementRoutes from "./routes/movement.routes.js";

import userRoutes from "./routes/user.routes.js";

import dashboardRoutes from "./routes/dashboard.routes.js";

// ======================================================
// MIDDLEWARE
// ======================================================

import { notFound, errorHandler } from "./middleware/error.middleware.js";

// ======================================================
// EXPRESS APPLICATION
// ======================================================

const app = express();

// ======================================================
// GLOBAL MIDDLEWARE
// ======================================================

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
  }),
);

app.use(express.json());

app.use(
  express.urlencoded({
    extended: true,
  }),
);

// ======================================================
// HEALTH CHECK
// ======================================================

app.get("/api/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");

    return res.status(200).json({
      success: true,

      message: "StockFlow API is running",

      database: "connected",

      timestamp: new Date().toISOString(),
    });
  } catch {
    return res.status(503).json({
      success: false,

      message: "Database connection unavailable",

      database: "disconnected",

      timestamp: new Date().toISOString(),
    });
  }
});

// ======================================================
// API ROUTES
// ======================================================

app.use("/api/auth", authRoutes);

app.use("/api/categories", categoryRoutes);

app.use("/api/products", productRoutes);

app.use("/api/suppliers", supplierRoutes);

app.use("/api/warehouses", warehouseRoutes);

app.use("/api/inventory", inventoryRoutes);

app.use("/api/movements", movementRoutes);

app.use("/api/users", userRoutes);

app.use("/api/dashboard", dashboardRoutes);

// ======================================================
// ERROR HANDLING
// ======================================================

app.use(notFound);

app.use(errorHandler);

export default app;
