import { resolveSchedulerAppointmentAdapter } from "@utils/scheduler-adapter.utils";
import {
  buildAppointmentAppearanceByResource,
  buildPresentationAppointments,
  normalizeAppointments,
} from "@utils/scheduler-data.utils";
import { describe, expect, it } from "vitest";

import {
  makePresentationAppointment,
  selectedDate,
  testAdapter,
  testAppointments,
  testResources,
} from "../helpers/scheduler-fixtures";

describe("scheduler-data utils", () => {
  it("normalizes appointments for the selected day and clamps scheduler bounds", () => {
    const appointments = normalizeAppointments({
      adapter: testAdapter,
      appointments: [
        {
          ...testAppointments[0],
          start: new Date(2026, 2, 27, 8, 15).toISOString(),
          end: new Date(2026, 2, 27, 19, 15).toISOString(),
        },
        testAppointments[2],
      ],
      dayMinutes: 540,
      dayStartAbs: 540,
      selectedISO: "2026-03-27",
    });

    expect(appointments).toHaveLength(1);
    expect(appointments[0]).toMatchObject({
      id: 1,
      startMin: 0,
      endMin: 540,
      title: "Standup",
      visualState: "normal",
    });
  });

  it("normalizes appointments through field adapter shorthand", () => {
    const appointments = normalizeAppointments({
      adapter: resolveSchedulerAppointmentAdapter({
        id: "id",
        resourceId: "resourceId",
        start: "start",
        end: "end",
        title: "title",
      }),
      appointments: testAppointments,
      dayMinutes: 540,
      dayStartAbs: 540,
      selectedISO: "2026-03-27",
    });

    expect(appointments).toHaveLength(2);
    expect(appointments[0]).toMatchObject({
      id: 1,
      resourceId: 1,
      title: "Standup",
    });
  });

  it("updates only the resized appointment in presentation data", () => {
    const appointments = [
      makePresentationAppointment(),
      makePresentationAppointment({
        id: 2,
        renderKey: "2",
        resourceId: 2,
        startMin: 60,
        endMin: 90,
        title: "Planning",
      }),
    ];

    const result = buildPresentationAppointments(
      appointments,
      {
        kind: "resize",
        appointmentId: 1,
        pointerId: 10,
        resourceId: 1,
        startMin: 15,
        endMin: 75,
      },
      selectedDate,
      540
    );

    expect(result[0]).toMatchObject({
      id: 1,
      resourceId: 1,
      startMin: 15,
      endMin: 75,
      visualState: "dragging",
    });
    expect(result[0].start).toEqual(new Date(2026, 2, 27, 9, 15));
    expect(result[0].end).toEqual(new Date(2026, 2, 27, 10, 15));
    expect(result[1]).toBe(appointments[1]);
  });

  it("applies appointment appearance precedence by resource", () => {
    const result = buildAppointmentAppearanceByResource(
      testResources,
      { 1: "from-id-map" },
      (resource) => (resource.id === 2 ? { className: "from-appearance" } : undefined),
      new Map([
        [1, "from-token"],
        [2, "from-token"],
      ]),
      new Map([
        [1, "from-background"],
        [2, "from-background"],
      ])
    );

    expect(result.get(1)).toEqual({ className: "from-id-map" });
    expect(result.get(2)).toEqual({ className: "from-appearance" });
  });
});
