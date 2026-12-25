import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  formatGreetingDate,
  formatNumber,
  isoDate,
  lastNDays,
  relativeTime,
  shortDayLabel,
  startOfWeek,
} from "../src/lib/format.ts";

describe("isoDate", () => {
  it("pads month and day to two digits", () => {
    assert.equal(isoDate(new Date(2026, 0, 5)), "2026-01-05");
  });

  it("uses the local calendar date", () => {
    const d = new Date(2026, 11, 31, 23, 59, 59);
    assert.equal(isoDate(d), "2026-12-31");
  });
});

describe("startOfWeek", () => {
  it("treats Monday as the first day of the week", () => {
    // 2026-05-13 is a Wednesday.
    const wednesday = new Date(2026, 4, 13, 15, 30);
    const monday = startOfWeek(wednesday);
    assert.equal(monday.getDay(), 1);
    assert.equal(isoDate(monday), "2026-05-11");
    assert.equal(monday.getHours(), 0);
    assert.equal(monday.getMinutes(), 0);
  });

  it("rolls Sunday back to the previous Monday", () => {
    const sunday = new Date(2026, 4, 17, 9, 0);
    assert.equal(isoDate(startOfWeek(sunday)), "2026-05-11");
  });

  it("returns the same day when given a Monday", () => {
    const monday = new Date(2026, 4, 11, 8, 0);
    assert.equal(isoDate(startOfWeek(monday)), "2026-05-11");
  });

  it("does not mutate its argument", () => {
    const input = new Date(2026, 4, 13, 15, 30);
    startOfWeek(input);
    assert.equal(input.getHours(), 15);
    assert.equal(isoDate(input), "2026-05-13");
  });
});

describe("lastNDays", () => {
  it("returns n consecutive days ending on the given day", () => {
    const end = new Date(2026, 4, 14, 18, 45);
    const days = lastNDays(7, end);
    assert.equal(days.length, 7);
    assert.equal(isoDate(days[0]), "2026-05-08");
    assert.equal(isoDate(days[6]), "2026-05-14");
    for (let i = 1; i < days.length; i++) {
      assert.equal(days[i].getTime() - days[i - 1].getTime(), 24 * 60 * 60 * 1000);
    }
  });

  it("handles a single day and an empty range", () => {
    const end = new Date(2026, 4, 14);
    assert.deepEqual(lastNDays(1, end).map(isoDate), ["2026-05-14"]);
    assert.deepEqual(lastNDays(0, end), []);
  });
});

describe("formatNumber / labels", () => {
  it("formats numbers with en-US grouping", () => {
    assert.equal(formatNumber(1234567), "1,234,567");
    assert.equal(formatNumber(0), "0");
  });

  it("renders a short weekday label", () => {
    assert.equal(shortDayLabel(new Date(2026, 4, 11)), "Mon");
  });

  it("renders the Munich greeting date", () => {
    assert.equal(
      formatGreetingDate(new Date(2026, 4, 11)),
      "Monday · 11 May 2026 · München",
    );
  });
});

describe("relativeTime", () => {
  it("covers the common buckets", () => {
    const now = Date.now();
    assert.equal(relativeTime(now), "just now");
    assert.equal(relativeTime(now - 45_000), "45 sec ago");
    assert.equal(relativeTime(now - 5 * 60_000), "5 min ago");
    assert.equal(relativeTime(now - 3 * 3_600_000), "3 hr ago");
    assert.equal(relativeTime(now - 24 * 3_600_000), "yesterday");
    assert.equal(relativeTime(now - 4 * 86_400_000), "4 days ago");
  });
});
