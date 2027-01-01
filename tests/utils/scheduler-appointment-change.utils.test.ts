import { applySchedulerAppointmentChange } from "@utils/scheduler-appointment-change.utils";
import { describe, expect, it } from "vitest";

import { testAppointments } from "../helpers/scheduler-fixtures";

describe("applySchedulerAppointmentChange", () => {
  it("updates only the matching appointment", () => {
    const nextStart = new Date(2026, 2, 27, 11, 0);
    const nextEnd = new Date(2026, 2, 27, 12, 0);

    const result = applySchedulerAppointmentChange(
      testAppointments,
      {
        kind: "move",
        appointment: testAppointments[0],
        resourceId: 2,
        start: nextStart,
        end: nextEnd,
        previousResourceId: 1,
        previousStart: new Date(testAppointments[0].start),
        previousEnd: new Date(testAppointments[0].end),
        previous: {
          resourceId: 1,
          start: new Date(testAppointments[0].start),
          end: new Date(testAppointments[0].end),
        },
        next: {
          resourceId: 2,
          start: nextStart,
          end: nextEnd,
        },
      },
      {
        getId: (appointment) => appointment.id,
        setResourceId: (appointment, resourceId) => ({ ...appointment, resourceId }),
        setStart: (appointment, start) => ({ ...appointment, start: start.toISOString() }),
        setEnd: (appointment, end) => ({ ...appointment, end: end.toISOString() }),
      }
    );

    expect(result[0]).toMatchObject({
      id: 1,
      resourceId: 2,
      start: nextStart.toISOString(),
      end: nextEnd.toISOString(),
    });
    expect(result[1]).toBe(testAppointments[1]);
  });

  it("supports key-based updates for common object-shaped appointments", () => {
    const nextStart = new Date(2026, 2, 27, 13, 0);
    const nextEnd = new Date(2026, 2, 27, 14, 0);

    const result = applySchedulerAppointmentChange(
      testAppointments,
      {
        kind: "resize",
        appointment: testAppointments[1],
        resourceId: 2,
        start: nextStart,
        end: nextEnd,
        previousResourceId: 1,
        previousStart: new Date(testAppointments[1].start),
        previousEnd: new Date(testAppointments[1].end),
        previous: {
          resourceId: 1,
          start: new Date(testAppointments[1].start),
          end: new Date(testAppointments[1].end),
        },
        next: {
          resourceId: 2,
          start: nextStart,
          end: nextEnd,
        },
      },
      {
        id: "id",
        resourceId: "resourceId",
        start: "start",
        end: "end",
        dateValue: (date) => date.toISOString(),
      }
    );

    expect(result[0]).toBe(testAppointments[0]);
    expect(result[1]).toMatchObject({
      id: 2,
      resourceId: 2,
      start: nextStart.toISOString(),
      end: nextEnd.toISOString(),
    });
  });

  it("uses the default field names when options are omitted", () => {
    const nextStart = new Date(2026, 2, 27, 15, 0);
    const nextEnd = new Date(2026, 2, 27, 16, 0);
    const change = {
      kind: "move" as const,
      appointment: testAppointments[0],
      resourceId: 2,
      start: nextStart,
      end: nextEnd,
      previousResourceId: 1,
      previousStart: new Date(testAppointments[0].start),
      previousEnd: new Date(testAppointments[0].end),
      previous: {
        resourceId: 1,
        start: new Date(testAppointments[0].start),
        end: new Date(testAppointments[0].end),
      },
      next: { resourceId: 2, start: nextStart, end: nextEnd },
    };

    const withoutOptions = applySchedulerAppointmentChange(testAppointments, change);
    expect(withoutOptions[0]).toMatchObject({ resourceId: 2, start: nextStart, end: nextEnd });
    expect(withoutOptions[1]).toBe(testAppointments[1]);

    const withDateValue = applySchedulerAppointmentChange(testAppointments, change, {
      dateValue: (date) => date.toISOString(),
    });
    expect(withDateValue[0]).toMatchObject({
      resourceId: 2,
      start: nextStart.toISOString(),
      end: nextEnd.toISOString(),
    });
  });
});
