import test from "node:test";
import assert from "node:assert/strict";
import { isPast, parseDayMonthYear, upcoming } from "../src/lib/dates";

const now = new Date("2026-12-27T10:00:00Z");

test("reads the last day in free-text dates", () => {
  assert.equal(parseDayMonthYear("30 September 2025")?.toISOString().slice(0, 10), "2025-09-30");
  assert.equal(parseDayMonthYear("7-11 Apr 2025")?.toISOString().slice(0, 10), "2025-04-11");
  assert.equal(parseDayMonthYear("28 Dec 2026 - 4 Jan 2027")?.toISOString().slice(0, 10), "2027-01-04");
  assert.equal(parseDayMonthYear("2027-02-01 - 2027-02-05")?.toISOString().slice(0, 10), "2027-02-05");
  assert.equal(parseDayMonthYear("Schedule to be announced"), null);
});

test("hides dates that have gone by and keeps the rest", () => {
  assert.equal(isPast("30 September 2025", now), true);
  assert.equal(isPast("27 December 2026", now), false);
  assert.equal(isPast("5 Days", now), false);
  assert.equal(upcoming("30 September 2025", now), "Next date to be announced");
  assert.equal(upcoming("28 February 2027", now), "28 February 2027");
});
