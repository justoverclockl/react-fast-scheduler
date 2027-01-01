import { resolveSchedulerAppointmentAdapter } from "@utils/scheduler-adapter.utils";
import { describe, expect, it } from "vitest";

import { testAdapter, testAppointments, type TestAppointment } from "../helpers/scheduler-fixtures";

type StaffAppointment = {
  id: number;
  staffId: number;
  start: string;
  end: string;
  title: string;
};

describe("resolveSchedulerAppointmentAdapter", () => {
  it("falls back to the default field names when no adapter is given", () => {
    const adapter = resolveSchedulerAppointmentAdapter<TestAppointment, number>();
    const appointment = testAppointments[0];

    expect(adapter.getId(appointment)).toBe(1);
    expect(adapter.getResourceId(appointment)).toBe(1);
    expect(adapter.getStart(appointment)).toBe(appointment.start);
    expect(adapter.getEnd(appointment)).toBe(appointment.end);
    expect(adapter.getTitle(appointment)).toBe("Standup");
  });

  it("merges a partial adapter with the defaults", () => {
    const appointment: StaffAppointment = {
      id: 7,
      staffId: 3,
      start: "2026-03-27T09:00:00.000Z",
      end: "2026-03-27T10:00:00.000Z",
      title: "Cut",
    };
    const adapter = resolveSchedulerAppointmentAdapter<StaffAppointment, number>({
      resourceId: "staffId",
      title: (item) => item.title.toUpperCase(),
    });

    expect(adapter.getId(appointment)).toBe(7);
    expect(adapter.getResourceId(appointment)).toBe(3);
    expect(adapter.getTitle(appointment)).toBe("CUT");
  });

  it("returns getter adapters unchanged", () => {
    expect(resolveSchedulerAppointmentAdapter(testAdapter)).toBe(testAdapter);
  });
});
