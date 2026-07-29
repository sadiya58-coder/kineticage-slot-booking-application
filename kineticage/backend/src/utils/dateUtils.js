/**
 * Shared date helpers used by slot generation & seeding (DRY).
 */

// Returns a Date object representing midnight (00:00:00.000) of the given date, in local server time.
const startOfDay = (date = new Date()) => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
};

// Returns an array of Date objects (start of day) for "count" days starting today (inclusive).
const getNextNDays = (count = 3, from = new Date()) => {
  const days = [];
  const base = startOfDay(from);
  for (let i = 0; i < count; i += 1) {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    days.push(d);
  }
  return days;
};

// Formats a Date as YYYY-MM-DD (used for grouping/display).
const formatDateOnly = (date) => {
  const d = new Date(date);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

module.exports = { startOfDay, getNextNDays, formatDateOnly };
