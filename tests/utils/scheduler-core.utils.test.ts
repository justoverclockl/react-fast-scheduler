import {
  dateAtMinute,
  fromInputDateValue,
  fullName,
  isNameLike,
  layoutOverlaps,
  minutesFromDayStart,
  parseHHMM,
  toInputDateValue,
} from "@utils/scheduler-core.utils";
import { describe, expect, it } from "vitest";

describe("scheduler-core utils", () => {
  it("formats and parses input dates", () => {
    const date = new Date(2026, 2, 27, 14, 45);

    expect(toInputDateValue(date)).toBe("2026-03-27");
    expect(fromInputDateValue("2026-03-27")).toEqual(new Date(2026, 2, 27));
    expect(fromInputDateValue("2026-nope-27")).toBeNull();
  });

  it("handles scheduler minute conversions", () => {
    const dayStartAbs = parseHHMM("09:00");
    const selectedDate = new Date(2026, 2, 27);
    const builtDate = dateAtMinute(selectedDate, dayStartAbs, 75);

    expect(builtDate).toEqual(new Date(2026, 2, 27, 10, 15));
    expect(minutesFromDayStart(dayStartAbs, builtDate)).toBe(75);
  });

  it("detects name-like resources and builds a full name", () => {
    expect(isNameLike({ firstName: "Ada" })).toBe(true);
    expect(isNameLike({ label: "Room A" })).toBe(false);
    expect(fullName({ firstName: "Ada", lastName: "Lovelace" })).toBe("Ada Lovelace");
  });

  it("assigns lanes only within overlapping groups", () => {
    const result = layoutOverlaps([
      { id: "a", startMin: 0, endMin: 60 },
      { id: "b", startMin: 30, endMin: 90 },
      { id: "c", startMin: 90, endMin: 120 },
      { id: "d", startMin: 200, endMin: 240 },
    ]);

    expect(result).toEqual([
      { id: "a", startMin: 0, endMin: 60, lane: 0, lanes: 2 },
      { id: "b", startMin: 30, endMin: 90, lane: 1, lanes: 2 },
      { id: "c", startMin: 90, endMin: 120, lane: 0, lanes: 1 },
      { id: "d", startMin: 200, endMin: 240, lane: 0, lanes: 1 },
    ]);
  });
});
