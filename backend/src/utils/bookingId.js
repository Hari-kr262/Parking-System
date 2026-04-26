const createBookingId = () => {
  const timePart = Date.now().toString(36).toUpperCase();
  const randomPart = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `PARK-${timePart}-${randomPart}`;
};

module.exports = createBookingId;
