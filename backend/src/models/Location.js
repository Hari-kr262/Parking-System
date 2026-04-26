const mongoose = require("mongoose");

const locationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Location name is required"],
      trim: true,
    },
    address: {
      type: String,
      required: [true, "Address is required"],
      trim: true,
    },
    zone: {
      type: String,
      default: "Central",
      trim: true,
    },
    imageUrl: {
      type: String,
      default: "",
    },
    hourlyRate: {
      type: Number,
      default: 40,
      min: 0,
    },
    totalSlots: {
      type: Number,
      default: 0,
      min: 0,
    },
    availableSlots: {
      type: Number,
      default: 0,
      min: 0,
    },
    amenities: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Location", locationSchema);
