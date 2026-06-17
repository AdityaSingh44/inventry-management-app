import express from "express";

import {
  createSupplier,
  getSuppliers,
  getSupplierById,
  updateSupplier,
  deleteSupplier,
} from "../controllers/supplierController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";

const router = express.Router();

router.post(
  "/",
  protect,
  authorizeRoles("super_admin", "department_head"),
  createSupplier
);

router.get("/", protect, getSuppliers);

router.get("/:id", protect, getSupplierById);

router.put(
  "/:id",
  protect,
  authorizeRoles("super_admin", "department_head"),
  updateSupplier
);

router.delete(
  "/:id",
  protect,
  authorizeRoles("super_admin"),
  deleteSupplier
);

export default router;