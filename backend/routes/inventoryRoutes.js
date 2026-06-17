import express from "express";

import {
  addStock,
  removeStock,
  getInventory,
  getStockMovements,
  getLowStockProducts,
} from "../controllers/inventoryController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";

const router = express.Router();

/**
 * Get Inventory
 */
router.get(
  "/",
  protect,
  getInventory
);


/**
 * Get Stock Movement History
 */
router.get(
  "/movements",
  protect,
  getStockMovements
);

/**
 * Get Low Stock Products
 */
router.get(
  "/low-stock",
  protect,
  getLowStockProducts
);

/**
 * Add Stock
 */
router.post(
  "/add-stock",
  protect,
  authorizeRoles(
    "super_admin",
    "department_head"
  ),
  addStock
);

/**
 * Remove Stock
 */
router.post(
  "/remove-stock",
  protect,
  authorizeRoles(
    "super_admin",
    "department_head",
    "supervisor"
  ),
  removeStock
);

export default router;