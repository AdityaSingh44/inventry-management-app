import mongoose from "mongoose";

const productionSchema = new mongoose.Schema(
  {
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: true,
    },

    cutting: {
      type: Number,
      default: 0,
    },

    stitching: {
      type: Number,
      default: 0,
    },

    finishing: {
      type: Number,
      default: 0,
    },

    qualityCheck: {
      type: Number,
      default: 0,
    },

    packed: {
      type: Number,
      default: 0,
    },

    dispatched: {
      type: Number,
      default: 0,
    },

    status: {
      type: String,
      enum: [
        "Pending",
        "In Progress",
        "Completed",
      ],
      default: "Pending",
    },

    remarks: {
      type: String,
      default: "",
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model(
  "Production",
  productionSchema
);