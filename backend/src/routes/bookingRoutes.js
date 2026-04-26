const express = require("express");
const Booking = require("../models/Booking");
const Location = require("../models/Location");
const Slot = require("../models/Slot");
const { protect } = require("../middleware/authMiddleware");
const asyncHandler = require("../utils/asyncHandler");
const createBookingId = require("../utils/bookingId");
const httpError = require("../utils/httpError");
const { hoursBetween, parseBookingWindow } = require("../utils/time");
const { firstAvailableSlot, overlapFilter } = require("../services/availabilityService");

const router = express.Router();

const populateBooking = (query) =>
  query
    .populate("locationId", "name address imageUrl hourlyRate")
    .populate("slotId", "slotNumber level type");

const emitAvailabilityChange = (req, payload) => {
  const io = req.app.get("io");
  if (io) {
    io.emit("availability:changed", payload);
  }
};

router.get(
  "/my",
  protect,
  asyncHandler(async (req, res) => {
    const bookings = await populateBooking(
      Booking.find({ userId: req.user._id }).sort({ startsAt: -1 })
    );

    res.json({ bookings });
  })
);

router.post(
  "/",
  protect,
  asyncHandler(async (req, res) => {
    const { locationId, slotId, date, startTime, endTime, vehicleNumber, vehicleType } = req.body;

    if (!locationId || !vehicleNumber) {
      throw httpError(400, "Location and vehicle number are required");
    }

    const location = await Location.findById(locationId);
    if (!location) {
      throw httpError(404, "Parking location not found");
    }

    let window;
    try {
      window = parseBookingWindow(date, startTime, endTime);
    } catch (error) {
      throw httpError(400, error.message);
    }

    const chosenSlot = await firstAvailableSlot(
      locationId,
      window.startsAt,
      window.endsAt,
      slotId
    );

    if (!chosenSlot) {
      throw httpError(409, "No parking slot is available for this time");
    }

    const conflict = await Booking.findOne({
      slotId: chosenSlot._id,
      ...overlapFilter(window.startsAt, window.endsAt),
    });

    if (conflict) {
      throw httpError(409, "This slot was just booked. Please choose another slot.");
    }

    const hours = hoursBetween(window.startsAt, window.endsAt);
    const booking = await Booking.create({
      userId: req.user._id,
      locationId,
      slotId: chosenSlot._id,
      bookingId: createBookingId(),
      vehicleNumber,
      vehicleType: vehicleType || "car",
      date: window.date,
      startTime: window.startTime,
      endTime: window.endTime,
      startsAt: window.startsAt,
      endsAt: window.endsAt,
      totalAmount: Math.ceil(hours * location.hourlyRate),
    });

    emitAvailabilityChange(req, {
      locationId,
      date: window.date,
      startTime: window.startTime,
      endTime: window.endTime,
    });

    const populatedBooking = await populateBooking(Booking.findById(booking._id));
    res.status(201).json({ booking: populatedBooking });
  })
);

router.patch(
  "/:id/cancel",
  protect,
  asyncHandler(async (req, res) => {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      throw httpError(404, "Booking not found");
    }

    const ownsBooking = booking.userId.toString() === req.user._id.toString();
    if (!ownsBooking && req.user.role !== "admin") {
      throw httpError(403, "You can only cancel your own bookings");
    }

    if (booking.status !== "booked") {
      throw httpError(400, "Only active bookings can be cancelled");
    }

    booking.status = "cancelled";
    await booking.save();

    emitAvailabilityChange(req, {
      locationId: booking.locationId,
      date: booking.date,
      startTime: booking.startTime,
      endTime: booking.endTime,
    });

    const populatedBooking = await populateBooking(Booking.findById(booking._id));
    res.json({ booking: populatedBooking });
  })
);

module.exports = router;
