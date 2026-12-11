const MINUTE = 60_000;

function partsInZone(timestamp, timeZone) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone, year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23"
  }).formatToParts(new Date(timestamp));
  return Object.fromEntries(parts.filter(p => p.type !== "literal").map(p => [p.type, Number(p.value)]));
}

function zoneOffset(timestamp, timeZone) {
  const p = partsInZone(timestamp, timeZone);
  const representedAsUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return representedAsUtc - Math.floor(timestamp / 1000) * 1000;
}

export function zonedTimeToUtc(date, time, timeZone, dayOffset = 0) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) {
    throw new Error("Use a valid date and time.");
  }
  const [year, month, day] = date.split("-").map(Number);
  const [hour, minute] = time.split(":").map(Number);
  if (hour > 23 || minute > 59) throw new Error("Use a valid time.");
  // Validate the IANA zone through Intl rather than maintaining a stale list.
  new Intl.DateTimeFormat("en", { timeZone });
  const wallAsUtc = Date.UTC(year, month - 1, day + dayOffset, hour, minute);
  let result = wallAsUtc - zoneOffset(wallAsUtc, timeZone);
  // A second pass handles dates near daylight-saving transitions.
  result = wallAsUtc - zoneOffset(result, timeZone);
  return result;
}

export function availabilityInterval(person, date) {
  const start = zonedTimeToUtc(date, person.start, person.timeZone);
  let end = zonedTimeToUtc(date, person.end, person.timeZone);
  if (end <= start) end = zonedTimeToUtc(date, person.end, person.timeZone, 1);
  return { start, end };
}

export function findOverlap(people, date) {
  if (!Array.isArray(people) || people.length < 2) throw new Error("Add at least two people.");
  const intervals = people.map(person => availabilityInterval(person, date));
  const start = Math.max(...intervals.map(i => i.start));
  const end = Math.min(...intervals.map(i => i.end));
  return end > start ? { start, end } : null;
}

export function generateSlots(overlap, durationMinutes = 60, stepMinutes = 30) {
  if (!overlap) return [];
  if (!(durationMinutes > 0) || !(stepMinutes > 0)) throw new Error("Duration and step must be positive.");
  const slots = [];
  for (let start = overlap.start; start + durationMinutes * MINUTE <= overlap.end; start += stepMinutes * MINUTE) {
    slots.push({ start, end: start + durationMinutes * MINUTE });
  }
  return slots;
}

export function formatInZone(timestamp, timeZone) {
  return new Intl.DateTimeFormat(undefined, {
    timeZone, weekday: "short", month: "short", day: "numeric",
    hour: "numeric", minute: "2-digit", timeZoneName: "short"
  }).format(new Date(timestamp));
}
