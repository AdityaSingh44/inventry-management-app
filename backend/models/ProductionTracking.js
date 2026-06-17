import mongoose from "mongoose";

const productionTrackingSchema = new mongoose.Schema(
  {
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: true,
    },

    cutting: {
      type: Boolean,
      default: false,
    },

    production: {
      type: Boolean,
      default: false,
    },

    finishing: {
      type: Boolean,
      default: false,
    },

    quality: {
      type: Boolean,
      default: false,
    },

    dispatch: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model(
  "ProductionTracking",
  productionTrackingSchema
);