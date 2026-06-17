import Supplier from "../models/Supplier.js";
import { validateSupplier } from "../validators/supplierValidator.js";

import {
  successResponse,
  errorResponse,
} from "../utils/apiResponse.js";

/**
 * Create Supplier
 */
export const createSupplier = async (req, res) => {
  try {
    const {
      supplierName,
      contactPerson,
      email,
      phone,
      address,
      gstNumber,
    } = req.body;

    // Validate supplier inputs using helper validator
    const errors = validateSupplier(req.body);

    if (errors.length > 0) {
      return errorResponse(
        res,
        errors.join(" "),
        400
      );
    }

    // Validate required field
    if (!supplierName) {
      return res.status(400).json({
        success: false,
        message: "Supplier name is required.",
      });
    }

    // Check duplicate supplier
    const existingSupplier = await Supplier.findOne({
      supplierName: supplierName.trim(),
      isActive: true,
    });

    if (existingSupplier) {
      return res.status(400).json({
        success: false,
        message: "Supplier already exists.",
      });
    }

    // Create supplier
    const supplier = await Supplier.create({
      supplierName,
      contactPerson,
      email,
      phone,
      address,
      gstNumber,
    });

    return successResponse(
      res,
      "Supplier created successfully.",
      supplier,
      201
    );
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * Get All Suppliers
 * Supports:
 * - Search
 * - Pagination
 */
export const getSuppliers = async (req, res) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const search = req.query.search || "";

    const skip = (page - 1) * limit;

    const query = {
      isActive: true,
      supplierName: {
        $regex: search,
        $options: "i",
      },
    };

    const suppliers = await Supplier.find(query)
      .select("-__v")
      .sort({
        createdAt: -1,
      })
      .skip(skip)
      .limit(limit);

    const total = await Supplier.countDocuments(query);

    return res.json({
      success: true,
      total,
      page,
      limit,
      data: suppliers,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * Get Supplier By ID
 */
export const getSupplierById = async (req, res) => {
  try {
    const supplier = await Supplier.findById(req.params.id).select("-__v");

    if (!supplier) {
      return res.status(404).json({
        success: false,
        message: "Supplier not found.",
      });
    }

    return res.json({
      success: true,
      data: supplier,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * Update Supplier
 */
export const updateSupplier = async (req, res) => {
  try {
    const supplier = await Supplier.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    ).select("-__v");

    if (!supplier) {
      return res.status(404).json({
        success: false,
        message: "Supplier not found.",
      });
    }

    return res.json({
      success: true,
      message: "Supplier updated successfully.",
      data: supplier,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * Soft Delete Supplier
 */
export const deleteSupplier = async (req, res) => {
  try {
    const supplier = await Supplier.findByIdAndUpdate(
      req.params.id,
      {
        isActive: false,
      },
      {
        new: true,
      }
    );

    if (!supplier) {
      return res.status(404).json({
        success: false,
        message: "Supplier not found.",
      });
    }

    return res.json({
      success: true,
      message: "Supplier deleted successfully.",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};