import express from "express";

import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";

const router = express.Router();

router.get(
  "/profile",
  protect,
  (req, res) => {
    res.json({
      success: true,
      user: req.user,
    });
  }
);

router.get(
  "/admin",
  protect,
  authorizeRoles("super_admin"),
  (req, res) => {
    res.json({
      success: true,
      message: "Welcome Super Admin",
    });
  }
);

export default router;