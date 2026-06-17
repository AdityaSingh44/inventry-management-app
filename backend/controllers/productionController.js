import Production from "../models/Production.js";
import Order from "../models/Order.js";

import {
  successResponse,
  errorResponse,
} from "../utils/apiResponse.js";

/**
 * Create Production Tracking
 */
export const createProduction = async (
  req,
  res
) => {
  try {
    const {
      order,
      remarks,
    } = req.body;

    if (!order) {
      return errorResponse(
        res,
        "Order is required.",
        400
      );
    }

    const orderExists =
      await Order.findOne({
        _id: order,
        isActive: true,
      });

    if (!orderExists) {
      return errorResponse(
        res,
        "Order not found.",
        404
      );
    }

    const alreadyExists =
      await Production.findOne({
        order,
        isActive: true,
      });

    if (alreadyExists) {
      return errorResponse(
        res,
        "Production already exists for this order.",
        400
      );
    }

    const production =
      await Production.create({
        order,
        remarks,
        createdBy: req.user._id,
        updatedBy: req.user._id,
      });

    return successResponse(
      res,
      "Production created successfully.",
      production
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
 * Get All Production Records
 */
export const getProductions = async (
  req,
  res
) => {
  try {
    const productions =
      await Production.find({
        isActive: true,
      })
        .populate(
          "order",
          "buyerName styleNumber productType quantity orderStatus"
        )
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
        });

    return successResponse(
      res,
      "Production records fetched successfully.",
      productions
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
 * Get Production By ID
 */
export const getProductionById = async (
  req,
  res
) => {
  try {
    const { id } = req.params;

    const production =
      await Production.findOne({
        _id: id,
        isActive: true,
      })
        .populate(
          "order",
          "buyerName styleNumber productType quantity orderStatus"
        )
        .populate(
          "createdBy",
          "fullName email role"
        )
        .populate(
          "updatedBy",
          "fullName email role"
        );

    if (!production) {
      return errorResponse(
        res,
        "Production record not found.",
        404
      );
    }

    return successResponse(
      res,
      "Production record fetched successfully.",
      production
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
 * Update Production Progress
 */
export const updateProduction = async (
  req,
  res
) => {
  try {
    const { id } = req.params;

    const {
      cutting,
      stitching,
      finishing,
      qualityCheck,
      packed,
      dispatched,
      remarks,
    } = req.body;

    const production =
      await Production.findOne({
        _id: id,
        isActive: true,
      }).populate("order");

    if (!production) {
      return errorResponse(
        res,
        "Production record not found.",
        404
      );
    }

    if (cutting !== undefined)
      production.cutting = Number(cutting);

    if (stitching !== undefined)
      production.stitching = Number(stitching);

    if (finishing !== undefined)
      production.finishing = Number(finishing);

    if (qualityCheck !== undefined)
      production.qualityCheck =
        Number(qualityCheck);

    if (packed !== undefined)
      production.packed = Number(packed);

    if (dispatched !== undefined)
      production.dispatched =
        Number(dispatched);

    if (remarks !== undefined)
      production.remarks = remarks;

    production.updatedBy = req.user._id;

    const orderQty =
      production.order.quantity;


/*
----------------------------------------
Validate Production Quantities
----------------------------------------
*/

const fields = [
  {
    key: "cutting",
    value: production.cutting,
  },
  {
    key: "stitching",
    value: production.stitching,
  },
  {
    key: "finishing",
    value: production.finishing,
  },
  {
    key: "qualityCheck",
    value: production.qualityCheck,
  },
  {
    key: "packed",
    value: production.packed,
  },
  {
    key: "dispatched",
    value: production.dispatched,
  },
];

for (const field of fields) {
  if (field.value < 0) {
    return errorResponse(
      res,
      `${field.key} cannot be negative.`,
      400
    );
  }

  if (field.value > orderQty) {
    return errorResponse(
      res,
      `${field.key} cannot exceed order quantity (${orderQty}).`,
      400
    );
  }
}


    if (
      production.dispatched >= orderQty
    ) {
      production.status =
        "Completed";
    } else if (
      production.cutting > 0 ||
      production.stitching > 0 ||
      production.finishing > 0 ||
      production.qualityCheck > 0 ||
      production.packed > 0
    ) {
      production.status =
        "In Progress";
    } else {
      production.status =
        "Pending";
    }

    await production.save();

    return successResponse(
      res,
      "Production updated successfully.",
      production
    );
  } catch (error) {
    return errorResponse(
      res,
      error.message,
      500
    );
  }
};