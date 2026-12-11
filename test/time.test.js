import test from "node:test";
import assert from "node:assert/strict";
import { findOverlap, generateSlots, zonedTimeToUtc } from "../src/time.js";

const person = (timeZone, start = "09:00", end = "17:00") => ({ name: timeZone, timeZone, start, end });

test("converts standard time in Chicago to UTC", () => {
  assert.equal(new Date(zonedTimeToUtc("2026-12-15", "09:00", "America/Chicago")).toISOString(), "2026-12-15T15:00:00.000Z");
});
test("accounts for daylight saving time", () => {
  assert.equal(new Date(zonedTimeToUtc("2026-07-15", "09:00", "America/Chicago")).toISOString(), "2026-07-15T14:00:00.000Z");
});
test("finds Chicago and London overlap", () => {
  const overlap = findOverlap([person("America/Chicago"), person("Europe/London")], "2026-12-15");
  assert.deepEqual([new Date(overlap.start).toISOString(), new Date(overlap.end).toISOString()],
    ["2026-12-15T15:00:00.000Z", "2026-12-15T17:00:00.000Z"]);
});
test("supports a window that crosses midnight", () => {
  const overlap = findOverlap([person("UTC", "22:00", "02:00"), person("UTC", "23:00", "01:00")], "2026-12-15");
  assert.equal(new Date(overlap.end).toISOString(), "2026-12-16T01:00:00.000Z");
});
test("returns no overlap and no slots when schedules do not meet", () => {
  const overlap = findOverlap([person("UTC", "08:00", "09:00"), person("UTC", "10:00", "11:00")], "2026-12-15");
  assert.equal(overlap, null); assert.deepEqual(generateSlots(overlap), []);
});
test("generates only slots that fully fit", () => {
  assert.equal(generateSlots({ start: 0, end: 2 * 60 * 60_000 }, 60, 30).length, 3);
});
test("rejects an unknown time zone", () => assert.throws(() => zonedTimeToUtc("2026-12-15", "09:00", "Moon/Base")));
