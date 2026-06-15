function parseEnvironmentId(search) {
  const params = new URLSearchParams(search);
  const rawValue = Number(params.get('ambiente'));
  return Number.isInteger(rawValue) && rawValue > 0 ? rawValue : null;
}

function formatHour(hour, minutes = 0) {
  return `${String(hour).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

function formatDateOnly(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getReferenceDateByOffset(weekOffset) {
  const date = new Date();
  date.setDate(date.getDate() + weekOffset * 7);
  return formatDateOnly(date);
}

function parseTimeToMinutes(value) {
  if (!value) {
    return null;
  }

  const [hours, minutes] = String(value)
    .split(':')
    .map((part) => Number(part));

  if (!Number.isInteger(hours) || !Number.isInteger(minutes)) {
    return null;
  }

  return hours * 60 + minutes;
}

function getDefaultEndTimeFromStart(startTime, durationMinutes = 120) {
  const startMinutes = parseTimeToMinutes(startTime);

  if (!Number.isInteger(startMinutes)) {
    return '';
  }

  const safeDuration = Number.isFinite(durationMinutes) ? Math.max(0, Math.floor(durationMinutes)) : 120;
  const endMinutes = Math.min(startMinutes + safeDuration, 23 * 60 + 59);
  const hours = String(Math.floor(endMinutes / 60)).padStart(2, '0');
  const minutes = String(endMinutes % 60).padStart(2, '0');

  return `${hours}:${minutes}`;
}

function parseDateKey(value) {
  if (!value) {
    return null;
  }

  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return formatDateOnly(date);
}

function isTimeRangeValid(startMinutes, endMinutes) {
  return Number.isInteger(startMinutes) && Number.isInteger(endMinutes) && endMinutes > startMinutes;
}

function hasTimeOverlap(itemStart, itemEnd, rangeStart, rangeEnd) {
  return itemStart < rangeEnd && itemEnd > rangeStart;
}

function getDayKeyFromDate(dateValue) {
  const parsedDate = new Date(`${dateValue}T00:00:00`);

  if (Number.isNaN(parsedDate.getTime())) {
    return null;
  }

  const weekdayIndex = parsedDate.getDay();
  if (weekdayIndex === 0 || weekdayIndex > 6) {
    return null;
  }

  return ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'][weekdayIndex - 1];
}

function getDayBucketForDate(schedule, dateValue) {
  const dayKey = getDayKeyFromDate(dateValue);
  if (!dayKey) {
    return null;
  }

  return Array.isArray(schedule?.dias)
    ? schedule.dias.find((item) => item.key === dayKey) || null
    : null;
}

export {
  parseEnvironmentId,
  formatHour,
  formatDateOnly,
  getReferenceDateByOffset,
  parseTimeToMinutes,
  getDefaultEndTimeFromStart,
  parseDateKey,
  isTimeRangeValid,
  hasTimeOverlap,
  getDayBucketForDate
};
