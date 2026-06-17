import Order from "../models/Order.js";

import {
  successResponse,
  errorResponse,
} from "../utils/apiResponse.js";

/**
 * Create Order
 */
export const createOrder = async (req, res) => {
  try {
    const {
      buyerName,
      styleNumber,
      productType,
      quantity,
      deliveryDate,
      remarks,
    } = req.body;

    if (
      !buyerName ||
      !styleNumber ||
      !productType ||
      !quantity ||
      !deliveryDate
    ) {
      return errorResponse(
        res,
        "All required fields must be provided.",
        400
      );
    }

    const existingOrder =
      await Order.findOne({
        styleNumber,
        isActive: true,
      });

    if (existingOrder) {
      return errorResponse(
        res,
        "Style Number already exists.",
        400
      );
    }

    const order = await Order.create({
      buyerName,
      styleNumber,
      productType,
      quantity,
      deliveryDate,
      remarks: remarks || "",
      createdBy: req.user._id,
      updatedBy: req.user._id,
    });

    return successResponse(
      res,
      "Order created successfully.",
      order,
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
 * Get All Orders
 */
export const getOrders = async (req, res) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;

    const skip = (page - 1) * limit;

    const search = req.query.search || "";

    const query = {
      isActive: true,
      $or: [
        {
          buyerName: {
            $regex: search,
            $options: "i",
          },
        },
        {
          styleNumber: {
            $regex: search,
            $options: "i",
          },
        },
        {
          productType: {
            $regex: search,
            $options: "i",
          },
        },
      ],
    };

    const total = await Order.countDocuments(query);

    const orders = await Order.find(query)
      .populate(
        "createdBy",
        "fullName email role"
      )
      .populate(
        "updatedBy",
        "fullName email role"
      )
      .sort({
        createdAt: -1,
      })
      .skip(skip)
      .limit(limit);

    return successResponse(
      res,
      "Orders fetched successfully.",
      {
        total,
        page,
        limit,
        orders,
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
 * Get Single Order
 */
export const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;

    const order = await Order.findOne({
      _id: id,
      isActive: true,
    })
      .populate(
        "createdBy",
        "fullName email role"
      )
      .populate(
        "updatedBy",
        "fullName email role"
      );

    if (!order) {
      return errorResponse(
        res,
        "Order not found.",
        404
      );
    }

    return successResponse(
      res,
      "Order fetched successfully.",
      order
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
 * Update Order
 */
export const updateOrder = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      buyerName,
      styleNumber,
      productType,
      quantity,
      deliveryDate,
      orderStatus,
      remarks,
    } = req.body;

    const order = await Order.findOne({
      _id: id,
      isActive: true,
    });

    if (!order) {
      return errorResponse(
        res,
        "Order not found.",
        404
      );
    }

    // Prevent duplicate style numbers
    if (
      styleNumber &&
      styleNumber !== order.styleNumber
    ) {
      const existingOrder =
        await Order.findOne({
          styleNumber,
          isActive: true,
          _id: { $ne: id },
        });

      if (existingOrder) {
        return errorResponse(
          res,
          "Style Number already exists.",
          400
        );
      }
    }

    order.buyerName =
      buyerName ?? order.buyerName;

    order.styleNumber =
      styleNumber ?? order.styleNumber;

    order.productType =
      productType ?? order.productType;

    order.quantity =
      quantity ?? order.quantity;

    order.deliveryDate =
      deliveryDate ?? order.deliveryDate;

    order.orderStatus =
      orderStatus ?? order.orderStatus;

    order.remarks =
      remarks ?? order.remarks;

    order.updatedBy = req.user._id;

    await order.save();

    return successResponse(
      res,
      "Order updated successfully.",
      order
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
 * Soft Delete Order
 */
export const deleteOrder = async (req, res) => {
  try {
    const { id } = req.params;

    const order = await Order.findOne({
      _id: id,
      isActive: true,
    });

    if (!order) {
      return errorResponse(
        res,
        "Order not found.",
        404
      );
    }

    order.isActive = false;
    order.updatedBy = req.user._id;

    await order.save();

    return successResponse(
      res,
      "Order deleted successfully.",
      null
    );
  } catch (error) {
    return errorResponse(
      res,
      error.message,
      500
    );
  }
};