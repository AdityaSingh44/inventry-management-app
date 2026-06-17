import Product from "../models/Product.js";
import Supplier from "../models/Supplier.js";
import Order from "../models/Order.js";
import Inventory from "../models/Inventory.js";

import {
  successResponse,
  errorResponse,
} from "../utils/apiResponse.js";

/**
 * Dashboard Summary
 */
export const getDashboardSummary = async (
  req,
  res
) => {
  try {
    const totalProducts =
      await Product.countDocuments({
        isActive: true,
      });

    const totalSuppliers =
      await Supplier.countDocuments({
        isActive: true,
      });

    const totalOrders =
      await Order.countDocuments({
        isActive: true,
      });

    const pendingOrders =
      await Order.countDocuments({
        isActive: true,
        orderStatus: "Pending",
      });

    const inProgressOrders =
      await Order.countDocuments({
        isActive: true,
        orderStatus: "In Progress",
      });

    const completedOrders =
      await Order.countDocuments({
        isActive: true,
        orderStatus: "Completed",
      });

    const cancelledOrders =
      await Order.countDocuments({
        isActive: true,
        orderStatus: "Cancelled",
      });

    const inventories =
      await Inventory.find().populate({
        path: "product",
        match: {
          isActive: true,
        },
        select: "minimumStock",
      });

    const lowStockProducts =
      inventories.filter((item) => {
        if (!item.product) return false;

        return (
          item.availableStock <=
          item.product.minimumStock
        );
      }).length;

    const totalInventoryItems =
      await Inventory.countDocuments();

    return successResponse(
      res,
      "Dashboard summary fetched successfully.",
      {
        totalProducts,
        totalSuppliers,
        totalOrders,
        pendingOrders,
        inProgressOrders,
        completedOrders,
        cancelledOrders,
        lowStockProducts,
        totalInventoryItems,
      }
    );
  } catch (error) {
    return errorResponse(
      res,
      error.message,
      500
    );
  }
};