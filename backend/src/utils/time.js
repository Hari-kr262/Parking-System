const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

const pad = (value) => String(value).padStart(2, "0");

const toDateInput = (date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const toTimeInput = (date) => `${pad(date.getHours())}:${pad(date.getMinutes())}`;

const parseBookingWindow = (date, startTime, endTime) => {
  if (!date || !startTime || !endTime) {
    throw new Error("Date, start time, and end time are required");
  }

  if (!TIME_PATTERN.test(startTime) || !TIME_PATTERN.test(endTime)) {
    throw new Error("Time must use HH:mm format");
  }

  const startsAt = new Date(`${date}T${startTime}:00`);
  const endsAt = new Date(`${date}T${endTime}:00`);

  if (Number.isNaN(startsAt.getTime()) || Number.isNaN(endsAt.getTime())) {
    throw new Error("Invalid booking date or time");
  }

  if (endsAt <= startsAt) {
    throw new Error("End time must be after start time");
  }

  return { date, startTime, endTime, startsAt, endsAt };
};

const getDefaultWindow = () => {
  const start = new Date();
  start.setMinutes(0, 0, 0);
  start.setHours(start.getHours() + 1);

  const end = new Date(start);
  end.setHours(end.getHours() + 2);

  return parseBookingWindow(toDateInput(start), toTimeInput(start), toTimeInput(end));
};

const getWindowFromQuery = (query) => {
  if (query.date && query.startTime && query.endTime) {
    return parseBookingWindow(query.date, query.startTime, query.endTime);
  }

  return getDefaultWindow();
};

const hoursBetween = (startsAt, endsAt) =>
  Math.max((endsAt.getTime() - startsAt.getTime()) / (1000 * 60 * 60), 0);

module.exports = {
  getDefaultWindow,
  getWindowFromQuery,
  hoursBetween,
  parseBookingWindow,
  toDateInput,
  toTimeInput,
};
