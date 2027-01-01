import { ResourceColInner } from "@components/scheduler/parts/ResourceColInner";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { makePresentationAppointment, testAppointments, testResources } from "../../helpers/scheduler-fixtures";

const renderColumn = (suppressClick: boolean, onAppointmentClick = vi.fn()) => {
  render(
    <ResourceColInner
      resource={testResources[0]}
      colRefs={{ current: {} }}
      gridHeight={1000}
      dayMinutes={540}
      appointments={[{ ...makePresentationAppointment(), lane: 0, lanes: 1 }]}
      appointmentAppearance={undefined}
      appointmentBg={undefined}
      isDropInvalid={false}
      onAppointmentClick={onAppointmentClick}
      onApptPointerDown={vi.fn()}
      onResizePointerDown={vi.fn()}
      drag={{ kind: "none" }}
      suppressClickRef={{ current: suppressClick }}
    />
  );
  return onAppointmentClick;
};

describe("ResourceColInner onAppointmentClick", () => {
  it("calls onAppointmentClick with the raw appointment on a plain click", () => {
    const onAppointmentClick = renderColumn(false);
    fireEvent.click(screen.getByText("Standup"));
    expect(onAppointmentClick).toHaveBeenCalledWith(testAppointments[0], expect.anything());
  });

  it("ignores the click fired at the end of a drag", () => {
    const onAppointmentClick = renderColumn(true);
    fireEvent.click(screen.getByText("Standup"));
    expect(onAppointmentClick).not.toHaveBeenCalled();
  });
});

describe("ResourceColInner grid lines", () => {
  it("draws the lines with two background elements instead of one element per line", () => {
    const { container } = render(
      <ResourceColInner
        resource={testResources[0]}
        colRefs={{ current: {} }}
        gridHeight={1000}
        dayMinutes={540}
        appointments={[]}
        appointmentAppearance={undefined}
        appointmentBg={undefined}
        isDropInvalid={false}
        onApptPointerDown={vi.fn()}
        onResizePointerDown={vi.fn()}
        drag={{ kind: "none" }}
        suppressClickRef={{ current: false }}
      />
    );

    expect(container.querySelectorAll(".rfs-hour-line, .rfs-slot-line")).toHaveLength(0);
    const hours = container.querySelector<HTMLElement>(".rfs-hour-lines");
    const slots = container.querySelector<HTMLElement>(".rfs-slot-lines");
    // 540 minutes: 9 hour steps of 120px and 36 slot steps of 30px, plus the last 1px line.
    expect(hours?.style.height).toBe("1081px");
    expect(hours?.style.backgroundSize).toBe("2px 120px");
    expect(slots?.style.height).toBe("1081px");
    expect(slots?.style.backgroundSize).toBe("2px 30px");
    expect(hours?.style.top).toBe("12px");
  });
});
