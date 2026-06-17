import express from "express";

import {
  createProduction,
  getProductions,
  getProductionById,
  updateProduction,
} from "../controllers/productionController.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.get(
  "/",
  protect,
  getProductions
);

router.get(
  "/:id",
  protect,
  getProductionById
);

router.put(
  "/:id",
  protect,
  authorizeRoles(
    "super_admin",
    "department_head",
    "supervisor"
  ),
  updateProduction
);

router.post(
  "/",
  protect,
  authorizeRoles(
    "super_admin",
    "department_head",
    "supervisor"
  ),
  createProduction
);

export default router;