import { defaultRenderAppointment } from "@components/defaultRenderAppointment";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { makePresentationAppointment } from "../../helpers/scheduler-fixtures";

const makeRenderedAppointment = (overrides = {}) => ({
  ...makePresentationAppointment(),
  lane: 0,
  lanes: 1,
  ...overrides,
});

describe("defaultRenderAppointment", () => {
  it("renders appointment content and invalid state", () => {
    render(
      defaultRenderAppointment({
        appointment: makeRenderedAppointment(),
        isDropInvalid: true,
        onPointerDown: vi.fn(),
        onResizePointerDown: vi.fn(),
        appointmentAppearance: { className: "from-appearance" },
        appointmentBackgroundColor: "legacy-background",
        drag: { kind: "none" },
        suppressClickRef: { current: false },
      })
    );

    expect(screen.getByText("Standup")).toBeInTheDocument();
    expect(screen.getByText("Daily sync")).toBeInTheDocument();
    expect(screen.getByText("X")).toBeInTheDocument();
  });

  it("delegates resize only for non-ghost appointments", () => {
    const resizeSpy = vi.fn();
    const { rerender } = render(
      defaultRenderAppointment({
        appointment: makeRenderedAppointment(),
        isDropInvalid: false,
        onPointerDown: vi.fn(),
        onResizePointerDown: resizeSpy,
        appointmentAppearance: undefined,
        appointmentBackgroundColor: undefined,
        drag: { kind: "none" },
        suppressClickRef: { current: false },
      })
    );

    fireEvent.pointerDown(screen.getByRole("button", { name: "Resize appointment" }));
    expect(resizeSpy).toHaveBeenCalledTimes(1);

    rerender(
      defaultRenderAppointment({
        appointment: makeRenderedAppointment({ visualState: "ghost" }),
        isDropInvalid: false,
        onPointerDown: vi.fn(),
        onResizePointerDown: resizeSpy,
        appointmentAppearance: undefined,
        appointmentBackgroundColor: undefined,
        drag: { kind: "none" },
        suppressClickRef: { current: false },
      })
    );

    fireEvent.pointerDown(screen.getByRole("button", { name: "Resize appointment" }));
    expect(resizeSpy).toHaveBeenCalledTimes(1);
  });
});
