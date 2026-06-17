import express from "express";

import {
  createOrder,
  getOrders,
  getOrderById,
  updateOrder,
  deleteOrder,
} from "../controllers/orderController.js";

import {
  protect,
} from "../middleware/authMiddleware.js";

import {
  authorizeRoles,
} from "../middleware/roleMiddleware.js";

const router = express.Router();


router.get(
  "/",
  protect,
  getOrders
);

router.get(
  "/:id",
  protect,
  getOrderById
);

router.put(
  "/:id",
  protect,
  authorizeRoles(
    "super_admin",
    "department_head"
  ),
  updateOrder
);

router.delete(
  "/:id",
  protect,
  authorizeRoles(
    "super_admin"
  ),
  deleteOrder
);

router.post(
  "/",
  protect,
  authorizeRoles(
    "super_admin",
    "department_head"
  ),
  createOrder
);

export default router;