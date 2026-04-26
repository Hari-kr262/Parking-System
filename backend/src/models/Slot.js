const mongoose = require("mongoose");

const slotSchema = new mongoose.Schema(
  {
    locationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Location",
      required: true,
      index: true,
    },
    slotNumber: {
      type: String,
      required: true,
      trim: true,
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
    level: {
      type: String,
      default: "P1",
      trim: true,
    },
    type: {
      type: String,
      enum: ["standard", "ev", "accessible"],
      default: "standard",
    },
    status: {
      type: String,
      enum: ["available", "maintenance"],
      default: "available",
    },
  },
  { timestamps: true }
);

slotSchema.index({ locationId: 1, slotNumber: 1 }, { unique: true });

module.exports = mongoose.model("Slot", slotSchema);
