import { GUTTER_W, PX_PER_MIN, RESOURCE_MIN_W, TOP_PAD, BOTTOM_PAD } from "@components/constants";
import { useSchedulerBaseData } from "@hooks/useSchedulerBaseData";
import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  selectedDate,
  testAdapter,
  testAppointments,
  testResources,
} from "../helpers/scheduler-fixtures";

describe("useSchedulerBaseData", () => {
  it("computes scheduler metrics and selected-day appointments", () => {
    const { result } = renderHook(() =>
      useSchedulerBaseData({
        adapter: testAdapter,
        appointments: testAppointments,
        dayStart: "09:00",
        dayEnd: "18:00",
        resources: testResources,
        selectedDate,
      })
    );

    expect(result.current.dayStartAbs).toBe(540);
    expect(result.current.dayEndAbs).toBe(1080);
    expect(result.current.dayMinutes).toBe(540);
    expect(result.current.gridHeight).toBe(TOP_PAD + 540 * PX_PER_MIN + BOTTOM_PAD);
    expect(result.current.gridMinWidth).toBe(GUTTER_W + testResources.length * RESOURCE_MIN_W);
    expect(result.current.renderAppts).toHaveLength(2);
    expect(result.current.appointmentMap.get(1)?.title).toBe("Standup");
  });

  it("works without an adapter and keeps results stable for inline adapter objects", () => {
    const { result, rerender } = renderHook(() =>
      useSchedulerBaseData({
        adapter: { id: "id", title: "title" },
        appointments: testAppointments,
        resources: testResources,
        selectedDate,
      })
    );
    const first = result.current.renderAppts;
    rerender();
    expect(result.current.renderAppts).toBe(first);

    const { result: noAdapter } = renderHook(() =>
      useSchedulerBaseData({
        appointments: testAppointments,
        resources: testResources,
        selectedDate,
      })
    );
    expect(noAdapter.current.appointmentMap.get(2)?.title).toBe("Planning");
  });
});
