import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import connectDB from "./config/mongodb.js";

import authRoutes from "./routes/authRoutes.js";
import testRoutes from "./routes/testRoutes.js";
import supplierRoutes from "./routes/supplierRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import inventoryRoutes from "./routes/inventoryRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import productionRoutes from "./routes/productionRoutes.js";
import helmet from "helmet";
import compression from "compression";

import {
  notFound,
  errorHandler,
} from "./middleware/errorMiddleware.js";

dotenv.config();

const app = express();

/**
 * Connect Database
 */
connectDB();

/**
 * Middlewares
 */
app.use(helmet());

app.use(compression());

app.use(cors());

app.use(express.json());

/**
 * API Routes
 */
app.use("/api/auth", authRoutes);

app.use("/api/test", testRoutes);

app.use("/api/suppliers", supplierRoutes);

app.use("/api/products", productRoutes);

app.use("/api/inventory", inventoryRoutes);

app.use("/api/orders", orderRoutes);

app.use("/api/dashboard", dashboardRoutes);

app.use("/api/production", productionRoutes);

/**
 * Root Route
 */
app.get("/", (req, res) => {
  res.json({
    success: true,
    message:
      "Inventory Management Backend Running Successfully 🚀",
  });
});

/**
 * 404 Handler
 */
app.use(notFound);

/**
 * Global Error Handler
 */
app.use(errorHandler);

const PORT =
  process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(
    `✅ Server running on port ${PORT}`
  );
});