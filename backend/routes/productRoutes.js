import express from "express";

import {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
} from "../controllers/productController.js";

import { protect } from "../middleware/authMiddleware.js";

import { authorizeRoles } from "../middleware/roleMiddleware.js";

const router = express.Router();

router.post(
  "/",
  protect,
  authorizeRoles(
    "super_admin",
    "department_head"
  ),
  createProduct
);

router.get(
  "/",
  protect,
  getProducts
);

router.get(
  "/:id",
  protect,
  getProductById
);

router.put(
  "/:id",
  protect,
  authorizeRoles(
    "super_admin",
    "department_head"
  ),
  updateProduct
);

router.delete(
  "/:id",
  protect,
  authorizeRoles("super_admin"),
  deleteProduct
);

export default router;