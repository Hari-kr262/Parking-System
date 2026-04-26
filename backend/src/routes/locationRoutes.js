const express = require("express");
const Location = require("../models/Location");
const asyncHandler = require("../utils/asyncHandler");
const httpError = require("../utils/httpError");
const { getWindowFromQuery } = require("../utils/time");
const { attachAvailability, slotsWithAvailability } = require("../services/availabilityService");

const router = express.Router();

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const window = getWindowFromQuery(req.query);
    const locations = await Location.find().sort({ name: 1 });
    const locationsWithAvailability = await attachAvailability(
      locations,
      window.startsAt,
      window.endsAt
    );

    res.json({
      window,
      locations: locationsWithAvailability,
    });
  })
);

router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const window = getWindowFromQuery(req.query);
    const location = await Location.findById(req.params.id);

    if (!location) {
      throw httpError(404, "Parking location not found");
    }

    const [locationWithAvailability] = await attachAvailability(
      [location],
      window.startsAt,
      window.endsAt
    );
    const slots = await slotsWithAvailability(req.params.id, window.startsAt, window.endsAt);

    res.json({
      window,
      location: locationWithAvailability,
      slots,
    });
  })
);

module.exports = router;
