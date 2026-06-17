import Inventory from "../models/Inventory.js";
import Product from "../models/Product.js";
import StockMovement from "../models/StockMovement.js";

import {
  successResponse,
  errorResponse,
} from "../utils/apiResponse.js";

/**
 * Add Stock
 */
export const addStock = async (req, res) => {
  try {
    const { productId, quantity, remarks } = req.body;

    if (!productId || quantity === undefined) {
      return errorResponse(
        res,
        "Product and Quantity are required.",
        400
      );
    }

    if (Number(quantity) <= 0) {
      return errorResponse(
        res,
        "Quantity must be greater than zero.",
        400
      );
    }

    const product = await Product.findOne({
      _id: productId,
      isActive: true,
    });

    if (!product) {
      return errorResponse(
        res,
        "Product not found.",
        404
      );
    }

    let inventory = await Inventory.findOne({
      product: productId,
    });

    if (!inventory) {
      inventory = await Inventory.create({
        product: productId,
        availableStock: 0,
      });
    }

    const previousStock = inventory.availableStock;

    inventory.availableStock += Number(quantity);

    await inventory.save();

    await StockMovement.create({
      product: productId,
      movementType: "IN",
      quantity: Number(quantity),
      previousStock,
      currentStock: inventory.availableStock,
      remarks: remarks || "",
      createdBy: req.user._id,
    });

    return successResponse(
      res,
      "Stock added successfully.",
      inventory
    );
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

/**
 * Remove Stock
 */
export const removeStock = async (req, res) => {
  try {
    const { productId, quantity, remarks } = req.body;

    if (!productId || quantity === undefined) {
      return errorResponse(
        res,
        "Product and Quantity are required.",
        400
      );
    }

    if (Number(quantity) <= 0) {
      return errorResponse(
        res,
        "Quantity must be greater than zero.",
        400
      );
    }

    const product = await Product.findOne({
      _id: productId,
      isActive: true,
    });

    if (!product) {
      return errorResponse(
        res,
        "Product not found.",
        404
      );
    }

    const inventory = await Inventory.findOne({
      product: productId,
    });

    if (!inventory) {
      return errorResponse(
        res,
        "Inventory record not found.",
        404
      );
    }

    if (inventory.availableStock < Number(quantity)) {
      return errorResponse(
        res,
        "Insufficient stock available.",
        400
      );
    }

    const previousStock = inventory.availableStock;

    inventory.availableStock -= Number(quantity);

    await inventory.save();

    await StockMovement.create({
      product: productId,
      movementType: "OUT",
      quantity: Number(quantity),
      previousStock,
      currentStock: inventory.availableStock,
      remarks: remarks || "",
      createdBy: req.user._id,
    });

    return successResponse(
      res,
      "Stock removed successfully.",
      inventory
    );
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

/**
 * Get All Inventory
 */
export const getInventory = async (req, res) => {
  try {
    const inventory = await Inventory.find()
      .populate({
        path: "product",
        match: { isActive: true },
        select:
          "productName sku category brand minimumStock unit",
      })
      .sort({ updatedAt: -1 });

    const filteredInventory = inventory.filter(
      (item) => item.product !== null
    );

    return successResponse(
      res,
      "Inventory fetched successfully.",
      filteredInventory
    );
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

/**
 * Get Stock Movement History
 */
export const getStockMovements = async (req, res) => {
  try {
    const stockMovements = await StockMovement.find()
      .populate({
        path: "product",
        match: { isActive: true },
        select: "productName sku category",
      })
      .populate({
        path: "createdBy",
        select: "fullName email role",
      })
      .sort({ createdAt: -1 });

    const filteredMovements = stockMovements.filter(
      (item) => item.product !== null
    );

    return successResponse(
      res,
      "Stock movement history fetched successfully.",
      filteredMovements
    );
  } catch (error) {
    return errorResponse(
      res,
      error.message,
      500
    );
  }
};


/**
 * Get Low Stock Products
 */
export const getLowStockProducts = async (req, res) => {
  try {
    const inventory = await Inventory.find()
      .populate({
        path: "product",
        match: { isActive: true },
        select:
          "productName sku category brand minimumStock unit",
      });

    const lowStockProducts = inventory.filter((item) => {
      if (!item.product) return false;

      return (
        item.availableStock <= item.product.minimumStock
      );
    });

    return successResponse(
      res,
      "Low stock products fetched successfully.",
      lowStockProducts
    );
  } catch (error) {
    return errorResponse(
      res,
      error.message,
      500
    );
  }
};