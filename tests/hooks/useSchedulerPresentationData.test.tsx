import { useSchedulerPresentationData } from "@hooks/useSchedulerPresentationData";
import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  makePresentationAppointment,
  selectedDate,
  testResources,
} from "../helpers/scheduler-fixtures";

describe("useSchedulerPresentationData", () => {
  it("re-lays out only the resized resource and resolves appearance maps", () => {
    const renderAppts = [
      makePresentationAppointment(),
      makePresentationAppointment({
        id: 2,
        renderKey: "2",
        startMin: 15,
        endMin: 60,
        title: "Planning",
      }),
      makePresentationAppointment({
        id: 3,
        renderKey: "3",
        resourceId: 2,
        startMin: 0,
        endMin: 30,
        title: "Support",
      }),
    ];

    const { result } = renderHook(() =>
      useSchedulerPresentationData({
        appointmentColorTokenClassMap: { cyan: "custom-cyan" },
        dayStartAbs: 540,
        drag: {
          kind: "resize",
          appointmentId: 1,
          pointerId: 22,
          resourceId: 1,
          startMin: 0,
          endMin: 90,
        },
        getResourceAppointmentAppearance: undefined,
        getResourceAppointmentBackground: undefined,
        getResourceAppointmentColorToken: (resource) => (resource.id === 1 ? "cyan" : undefined),
        renderAppts,
        resourceAppointmentClassMap: undefined,
        resources: testResources,
        selectedDate,
      })
    );

    expect(result.current.effectiveAppts[0]).toMatchObject({
      id: 1,
      endMin: 90,
      visualState: "dragging",
    });
    expect(result.current.laidOutByResource.get(1)?.map((appointment) => appointment.lanes)).toEqual([
      2,
      2,
    ]);
    expect(result.current.laidOutByResource.get(2)?.[0]).toMatchObject({
      id: 3,
      lanes: 1,
    });
    expect(result.current.appointmentAppearanceByResource.get(1)).toEqual({
      className: "custom-cyan",
    });
  });
});
