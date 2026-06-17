import Product from "../models/Product.js";

import { validateProduct } from "../validators/productValidator.js";

import {
  successResponse,
  errorResponse,
} from "../utils/apiResponse.js";

/**
 * Create Product
 */
export const createProduct = async (req, res) => {
  try {
    const errors = validateProduct(req.body);

    if (errors.length > 0) {
      return errorResponse(
        res,
        errors.join(" "),
        400
      );
    }

    const existingProduct = await Product.findOne({
      sku: req.body.sku,
      isActive: true,
    });

    if (existingProduct) {
      return errorResponse(
        res,
        "SKU already exists.",
        400
      );
    }

    const product = await Product.create({
      ...req.body,
      createdBy: req.user._id,
    });

    return successResponse(
      res,
      "Product created successfully.",
      product,
      201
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
 * Get All Products
 */
export const getProducts = async (req, res) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;

    const search = req.query.search || "";

    const skip = (page - 1) * limit;

    const query = {
      isActive: true,
      productName: {
        $regex: search,
        $options: "i",
      },
    };

    const products = await Product.find(query)
      .populate(
        "supplier",
        "supplierName email phone"
      )
      .select("-__v")
      .sort({
        createdAt: -1,
      })
      .skip(skip)
      .limit(limit);

    const total = await Product.countDocuments(query);

    return successResponse(
      res,
      "Products fetched successfully.",
      {
        total,
        page,
        limit,
        products,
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

/**
 * Get Product By ID
 */
export const getProductById = async (
  req,
  res
) => {
  try {
    const product = await Product.findById(
      req.params.id
    )
      .populate(
        "supplier",
        "supplierName email phone"
      )
      .select("-__v");

    if (!product) {
      return errorResponse(
        res,
        "Product not found.",
        404
      );
    }

    return successResponse(
      res,
      "Product fetched successfully.",
      product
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
 * Update Product
 */
export const updateProduct = async (
  req,
  res
) => {
  try {
    req.body.updatedBy = req.user._id;

    const product =
      await Product.findByIdAndUpdate(
        req.params.id,
        req.body,
        {
          new: true,
          runValidators: true,
        }
      ).populate(
        "supplier",
        "supplierName email phone"
      );

    if (!product) {
      return errorResponse(
        res,
        "Product not found.",
        404
      );
    }

    return successResponse(
      res,
      "Product updated successfully.",
      product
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
 * Soft Delete Product
 */
export const deleteProduct = async (
  req,
  res
) => {
  try {
    const product =
      await Product.findByIdAndUpdate(
        req.params.id,
        {
          isActive: false,
        },
        {
          new: true,
        }
      );

    if (!product) {
      return errorResponse(
        res,
        "Product not found.",
        404
      );
    }

    return successResponse(
      res,
      "Product deleted successfully."
    );
  } catch (error) {
    return errorResponse(
      res,
      error.message,
      500
    );
  }
};