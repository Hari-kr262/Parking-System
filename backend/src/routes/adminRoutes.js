const express = require("express");
const Booking = require("../models/Booking");
const Location = require("../models/Location");
const Slot = require("../models/Slot");
const User = require("../models/User");
const { protect, adminOnly } = require("../middleware/authMiddleware");
const asyncHandler = require("../utils/asyncHandler");
const httpError = require("../utils/httpError");
const { overlapFilter, refreshLocationCounts } = require("../services/availabilityService");

const router = express.Router();

router.use(protect, adminOnly);

const emitAvailabilityChange = (req, payload = {}) => {
  const io = req.app.get("io");
  if (io) {
    io.emit("availability:changed", payload);
  }
};

const createSlots = async (locationId, count, startAt = 1, type = "standard") => {
  const slots = Array.from({ length: count }, (_, index) => {
    const displayOrder = startAt + index;
    return {
      locationId,
      slotNumber: `P-${String(displayOrder).padStart(2, "0")}`,
      displayOrder,
      level: "P1",
      type,
    };
  });

  if (slots.length === 0) {
    return [];
  }

  return Slot.insertMany(slots);
};

router.get(
  "/metrics",
  asyncHandler(async (req, res) => {
    const [locations, totalSlots, activeBookings, totalBookings, users] = await Promise.all([
      Location.countDocuments(),
      Slot.countDocuments(),
      Booking.countDocuments({ status: "booked" }),
      Booking.countDocuments(),
      User.countDocuments({ role: "user" }),
    ]);

    res.json({
      metrics: {
        locations,
        totalSlots,
        activeBookings,
        totalBookings,
        users,
      },
    });
  })
);

router.get(
  "/locations",
  asyncHandler(async (req, res) => {
    const locations = await Location.find().sort({ name: 1 });
    res.json({ locations });
  })
);

router.post(
  "/locations",
  asyncHandler(async (req, res) => {
    const {
      name,
      address,
      zone,
      imageUrl,
      hourlyRate,
      totalSlots = 10,
      amenities = [],
    } = req.body;

    if (!name || !address) {
      throw httpError(400, "Location name and address are required");
    }

    const location = await Location.create({
      name,
      address,
      zone,
      imageUrl,
      hourlyRate,
      totalSlots: 0,
      availableSlots: 0,
      amenities,
    });

    await createSlots(location._id, Number(totalSlots) || 0);
    await refreshLocationCounts(location._id);
    const freshLocation = await Location.findById(location._id);

    emitAvailabilityChange(req, { locationId: location._id });
    res.status(201).json({ location: freshLocation });
  })
);

router.put(
  "/locations/:id",
  asyncHandler(async (req, res) => {
    const allowedFields = ["name", "address", "zone", "imageUrl", "hourlyRate", "amenities"];
    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const location = await Location.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!location) {
      throw httpError(404, "Parking location not found");
    }

    emitAvailabilityChange(req, { locationId: location._id });
    res.json({ location });
  })
);

router.delete(
  "/locations/:id",
  asyncHandler(async (req, res) => {
    const location = await Location.findById(req.params.id);

    if (!location) {
      throw httpError(404, "Parking location not found");
    }

    await Promise.all([
      Booking.deleteMany({ locationId: location._id }),
      Slot.deleteMany({ locationId: location._id }),
      location.deleteOne(),
    ]);

    emitAvailabilityChange(req, { locationId: location._id });
    res.json({ message: "Location deleted" });
  })
);

router.post(
  "/locations/:locationId/slots",
  asyncHandler(async (req, res) => {
    const { locationId } = req.params;
    const { count = 1, type = "standard" } = req.body;
    const location = await Location.findById(locationId);

    if (!location) {
      throw httpError(404, "Parking location not found");
    }

    const lastSlot = await Slot.findOne({ locationId }).sort({ displayOrder: -1 });
    const startAt = (lastSlot?.displayOrder || 0) + 1;
    const slots = await createSlots(locationId, Number(count) || 1, startAt, type);
    await refreshLocationCounts(locationId);

    emitAvailabilityChange(req, { locationId });
    res.status(201).json({ slots });
  })
);

router.patch(
  "/slots/:id",
  asyncHandler(async (req, res) => {
    const { status, type } = req.body;
    const updates = {};

    if (status) updates.status = status;
    if (type) updates.type = type;

    const slot = await Slot.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!slot) {
      throw httpError(404, "Slot not found");
    }

    await refreshLocationCounts(slot.locationId);
    emitAvailabilityChange(req, { locationId: slot.locationId });
    res.json({ slot });
  })
);

router.delete(
  "/slots/:id",
  asyncHandler(async (req, res) => {
    const slot = await Slot.findById(req.params.id);

    if (!slot) {
      throw httpError(404, "Slot not found");
    }

    const activeBooking = await Booking.findOne({
      slotId: slot._id,
      ...overlapFilter(new Date(), new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)),
    });

    if (activeBooking) {
      throw httpError(409, "Slot has active or upcoming bookings");
    }

    const locationId = slot.locationId;
    await slot.deleteOne();
    await refreshLocationCounts(locationId);

    emitAvailabilityChange(req, { locationId });
    res.json({ message: "Slot deleted" });
  })
);

router.get(
  "/bookings",
  asyncHandler(async (req, res) => {
    const bookings = await Booking.find()
      .populate("userId", "name email")
      .populate("locationId", "name address")
      .populate("slotId", "slotNumber level type")
      .sort({ startsAt: -1 });

    res.json({ bookings });
  })
);

router.patch(
  "/bookings/:id/status",
  asyncHandler(async (req, res) => {
    const { status } = req.body;

    if (!["booked", "cancelled", "completed"].includes(status)) {
      throw httpError(400, "Invalid booking status");
    }

    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    )
      .populate("userId", "name email")
      .populate("locationId", "name address")
      .populate("slotId", "slotNumber level type");

    if (!booking) {
      throw httpError(404, "Booking not found");
    }

    emitAvailabilityChange(req, {
      locationId: booking.locationId,
      date: booking.date,
      startTime: booking.startTime,
      endTime: booking.endTime,
    });

    res.json({ booking });
  })
);

module.exports = router;
