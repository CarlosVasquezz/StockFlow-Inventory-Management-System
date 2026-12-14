import express from "express";
import cors from "cors";
import pool from "./config/database.js";
import authRoutes from "./routes/auth.routes.js";
import categoryRoutes from "./routes/category.routes.js";
import productRoutes from "./routes/product.routes.js";
import supplierRoutes from "./routes/supplier.routes.js";
import warehouseRoutes from "./routes/warehouse.routes.js";

import { notFound, errorHandler } from "./middleware/error.middleware.js";

const app = express();

// Global middlewares
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
  }),
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get("/api/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");

    res.status(200).json({
      success: true,
      message: "StockFlow API is running",
      database: "connected",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Health check:", error.message);

    res.status(503).json({
      success: false,
      message: "Database unavailable",
      database: "disconnected",
    });
  }
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/products", productRoutes);

app.use("/api/auth", authRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/products", productRoutes);
app.use("/api/suppliers", supplierRoutes);

app.use("/api/auth", authRoutes);

app.use("/api/categories", categoryRoutes);

app.use("/api/products", productRoutes);

app.use("/api/suppliers", supplierRoutes);

app.use("/api/warehouses", warehouseRoutes);

// Global error handlers

app.use(notFound);

app.use(errorHandler);

// Error middlewares
app.use(notFound);
app.use(errorHandler);

export default app;
