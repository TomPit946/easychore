// Returns Date for "YYYY-MM-DD" or null when the date does not exist
function parseDate(dateStr) {
  const d = new Date(`${dateStr}T00:00:00Z`);
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== dateStr) {
    return null;
  }
  return d;
}

// Returns Monday of the week of the given date as "YYYY-MM-DD" (null when invalid)
function getWeekStart(dateStr) {
  const d = parseDate(dateStr);
  if (!d) return null;
  const dayFromMonday = (d.getUTCDay() + 6) % 7;
  d.setUTCDate(d.getUTCDate() - dayFromMonday);
  return d.toISOString().slice(0, 10);
}

// Returns Monday of the current week as "YYYY-MM-DD"
function currentWeekStart() {
  return getWeekStart(new Date().toISOString().slice(0, 10));
}

module.exports = { getWeekStart, currentWeekStart };