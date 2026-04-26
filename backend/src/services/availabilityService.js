const Booking = require("../models/Booking");
const Location = require("../models/Location");
const Slot = require("../models/Slot");

const overlapFilter = (startsAt, endsAt) => ({
  status: "booked",
  startsAt: { $lt: endsAt },
  endsAt: { $gt: startsAt },
});

const bookedSlotIdsForWindow = async (locationId, startsAt, endsAt) => {
  const bookings = await Booking.find({
    locationId,
    ...overlapFilter(startsAt, endsAt),
  }).select("slotId");

  return new Set(bookings.map((booking) => booking.slotId.toString()));
};

const availabilityForLocation = async (location, startsAt, endsAt) => {
  const locationId = location._id;
  const activeSlots = await Slot.find({
    locationId,
    status: "available",
  }).select("_id");
  const bookedSlotIds = await bookedSlotIdsForWindow(locationId, startsAt, endsAt);
  const availableSlots = activeSlots.filter(
    (slot) => !bookedSlotIds.has(slot._id.toString())
  ).length;

  return {
    ...location.toObject(),
    totalSlots: activeSlots.length,
    availableSlots,
    bookedSlots: activeSlots.length - availableSlots,
  };
};

const attachAvailability = async (locations, startsAt, endsAt) =>
  Promise.all(
    locations.map((location) => availabilityForLocation(location, startsAt, endsAt))
  );

const slotsWithAvailability = async (locationId, startsAt, endsAt) => {
  const slots = await Slot.find({ locationId }).sort({ displayOrder: 1, slotNumber: 1 });
  const bookedSlotIds = await bookedSlotIdsForWindow(locationId, startsAt, endsAt);

  return slots.map((slot) => {
    const object = slot.toObject();
    const isBooked = bookedSlotIds.has(slot._id.toString());

    return {
      ...object,
      availabilityStatus:
        slot.status === "maintenance" ? "maintenance" : isBooked ? "booked" : "available",
    };
  });
};

const firstAvailableSlot = async (locationId, startsAt, endsAt, preferredSlotId) => {
  const slots = await slotsWithAvailability(locationId, startsAt, endsAt);

  if (preferredSlotId) {
    return slots.find(
      (slot) => slot._id.toString() === preferredSlotId && slot.availabilityStatus === "available"
    );
  }

  return slots.find((slot) => slot.availabilityStatus === "available");
};

const refreshLocationCounts = async (locationId) => {
  const [totalSlots, availableSlots] = await Promise.all([
    Slot.countDocuments({ locationId }),
    Slot.countDocuments({ locationId, status: "available" }),
  ]);

  await Location.findByIdAndUpdate(locationId, { totalSlots, availableSlots });
};

module.exports = {
  attachAvailability,
  bookedSlotIdsForWindow,
  firstAvailableSlot,
  overlapFilter,
  refreshLocationCounts,
  slotsWithAvailability,
};
