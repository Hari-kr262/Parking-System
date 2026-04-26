require("dotenv").config();

const connectDB = require("../config/db");
const Booking = require("../models/Booking");
const Location = require("../models/Location");
const Slot = require("../models/Slot");
const User = require("../models/User");
const createBookingId = require("../utils/bookingId");
const { hoursBetween, toDateInput } = require("../utils/time");

const locationSeeds = [
  {
    name: "Metro Mall Parking",
    address: "MG Road, Central Plaza",
    zone: "Mall",
    hourlyRate: 60,
    totalSlots: 28,
    imageUrl:
      "https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=1200&q=80",
    amenities: ["Covered bays", "Security", "EV charging"],
  },
  {
    name: "CityCare Hospital Parking",
    address: "Ring Road, Health District",
    zone: "Hospital",
    hourlyRate: 45,
    totalSlots: 22,
    imageUrl:
      "https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&w=1200&q=80",
    amenities: ["Accessible slots", "24x7 access", "Lift nearby"],
  },
  {
    name: "North Campus Parking",
    address: "College Avenue, Gate 3",
    zone: "College",
    hourlyRate: 25,
    totalSlots: 18,
    imageUrl:
      "https://images.unsplash.com/photo-1573348722427-f1d6819fdf98?auto=format&fit=crop&w=1200&q=80",
    amenities: ["Student pass support", "Bike zone", "CCTV"],
  },
  {
    name: "TechPark Tower Parking",
    address: "Sector 18, Business Hub",
    zone: "Office",
    hourlyRate: 55,
    totalSlots: 24,
    imageUrl:
      "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1200&q=80",
    amenities: ["Basement parking", "Fast exit", "EV charging"],
  },
];

const createSlotsForLocation = async (location) => {
  const slots = Array.from({ length: location.totalSlots }, (_, index) => {
    const displayOrder = index + 1;
    const isEv = displayOrder % 9 === 0;
    const isAccessible = displayOrder % 13 === 0;

    return {
      locationId: location._id,
      slotNumber: `P-${String(displayOrder).padStart(2, "0")}`,
      displayOrder,
      level: displayOrder > 16 ? "P2" : "P1",
      type: isAccessible ? "accessible" : isEv ? "ev" : "standard",
      status: displayOrder % 17 === 0 ? "maintenance" : "available",
    };
  });

  await Slot.insertMany(slots);
  const availableSlots = slots.filter((slot) => slot.status === "available").length;
  await Location.findByIdAndUpdate(location._id, {
    availableSlots,
  });
};

const run = async () => {
  await connectDB();

  await Promise.all([
    Booking.deleteMany({}),
    Slot.deleteMany({}),
    Location.deleteMany({}),
    User.deleteMany({}),
  ]);

  const [admin, user] = await User.create([
    {
      name: "Admin User",
      email: "admin@parking.local",
      password: "admin123",
      role: "admin",
    },
    {
      name: "Rahul Sharma",
      email: "rahul@parking.local",
      password: "user123",
      role: "user",
    },
  ]);

  const locations = await Location.insertMany(
    locationSeeds.map((location) => ({
      ...location,
      availableSlots: location.totalSlots,
    }))
  );

  for (const location of locations) {
    await createSlotsForLocation(location);
  }

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const date = toDateInput(tomorrow);
  const startsAt = new Date(`${date}T17:00:00`);
  const endsAt = new Date(`${date}T19:00:00`);
  const sampleSlot = await Slot.findOne({
    locationId: locations[0]._id,
    status: "available",
  }).sort({ displayOrder: 1 });

  await Booking.create({
    userId: user._id,
    locationId: locations[0]._id,
    slotId: sampleSlot._id,
    bookingId: createBookingId(),
    vehicleNumber: "MH12AB1234",
    vehicleType: "car",
    date,
    startTime: "17:00",
    endTime: "19:00",
    startsAt,
    endsAt,
    totalAmount: Math.ceil(hoursBetween(startsAt, endsAt) * locations[0].hourlyRate),
    status: "booked",
  });

  console.log("Seed complete");
  console.log("Admin: admin@parking.local / admin123");
  console.log("User:  rahul@parking.local / user123");
  process.exit(0);
};

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
