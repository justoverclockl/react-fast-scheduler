import { Scheduler } from "@components/scheduler";
import { useSchedulerBaseData } from "@hooks/useSchedulerBaseData";
import { useSchedulerInteractions } from "@hooks/useSchedulerInteractions";
import { useSchedulerPresentationData } from "@hooks/useSchedulerPresentationData";
import { render } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";

import {
  makePresentationAppointment,
  selectedDate,
  testAdapter,
  testAppointments,
  testResources,
} from "../../helpers/scheduler-fixtures";

vi.mock("@hooks/useSchedulerBaseData", () => ({
  useSchedulerBaseData: vi.fn(),
}));

vi.mock("@hooks/useSchedulerInteractions", () => ({
  useSchedulerInteractions: vi.fn(),
}));

vi.mock("@hooks/useSchedulerPresentationData", () => ({
  useSchedulerPresentationData: vi.fn(),
}));

describe("Scheduler", () => {
  beforeEach(() => {
    vi.mocked(useSchedulerBaseData).mockReturnValue({
      appointmentMap: new Map([[1, makePresentationAppointment()]]),
      dayEndAbs: 1080,
      dayMinutes: 540,
      dayStartAbs: 540,
      gridHeight: 1116,
      gridMinWidth: 912,
      renderAppts: [makePresentationAppointment()],
    });

    vi.mocked(useSchedulerInteractions).mockReturnValue({
      colRefs: { current: {} },
      drag: { kind: "none" },
      isDropInvalid: false,
      movePreview: null,
      onApptPointerDown: vi.fn(),
      onGlobalPointerMove: vi.fn(),
      onGlobalPointerUp: vi.fn(),
      onResizePointerDown: vi.fn(),
      suppressClickRef: { current: false },
    });

    vi.mocked(useSchedulerPresentationData).mockReturnValue({
      appointmentAppearanceByResource: new Map(),
      appointmentBgByResource: new Map(),
      effectiveAppts: [makePresentationAppointment()],
      laidOutByResource: new Map([
        [
          1,
          [
            {
              ...makePresentationAppointment(),
              lane: 0,
              lanes: 1,
            },
          ],
        ],
        [2, []],
      ]),
    });
  });

  it("passes the editable prop through to the interaction layer", () => {
    render(
      <Scheduler
        editable={false}
        resources={testResources}
        appointments={testAppointments}
        selectedDate={selectedDate}
        onSelectedDateChange={vi.fn()}
        adapter={testAdapter}
        renderAppointment={({ appointment }) => <div>{appointment.title}</div>}
      />
    );

    expect(useSchedulerInteractions).toHaveBeenCalledWith(
      expect.objectContaining({
        editable: false,
      })
    );
  });
});
