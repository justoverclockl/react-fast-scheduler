import {
  buildNextMoveDrag,
  finishDrag,
  processPointerFrame,
  type PointerSnapshot,
} from "@hooks/useSchedulerInteractions.helpers";
import { describe, expect, it, vi } from "vitest";

import { makePresentationAppointment } from "../helpers/scheduler-fixtures";

describe("useSchedulerInteractions helpers", () => {
  it("starts a pending move after the drag threshold and creates a move preview", () => {
    const setDrag = vi.fn();
    const setMovePreview = vi.fn();
    const dragRef = { current: { kind: "none" } as const };
    const pendingDragRef = {
      current: {
        drag: {
          kind: "move" as const,
          appointmentId: 1,
          pointerId: 7,
          resourceId: 1,
          offsetMin: 0,
          durationMin: 30,
          startMin: 0,
          endMin: 30,
        },
        appointment: makePresentationAppointment(),
        startClientX: 100,
        startClientY: 100,
        width: 120,
        height: 60,
        offsetX: 10,
        offsetY: 8,
      },
    };
    const latestPointerRef = {
      current: { clientX: 110, clientY: 110, pointerId: 7 } satisfies PointerSnapshot,
    };
    const suppressClickRef = { current: false };

    processPointerFrame({
      dayMinutes: 540,
      dragRef,
      latestPointerRef,
      pendingDragRef,
      pointerToMin: () => 0,
      pointerToResourceId: () => 1,
      setDrag,
      setMovePreview,
      suppressClickRef,
    });

    expect(setDrag).toHaveBeenCalledWith({
      kind: "move",
      appointmentId: 1,
      pointerId: 7,
      resourceId: 1,
      offsetMin: 0,
      durationMin: 30,
      startMin: 0,
      endMin: 30,
    });
    expect(setMovePreview).toHaveBeenCalledTimes(1);
    expect(setMovePreview.mock.calls[0]?.[0]).toMatchObject({
      appointment: { id: 1 },
      clientX: 110,
      clientY: 110,
      width: 120,
      height: 60,
      offsetX: 10,
      offsetY: 8,
    });
    expect(suppressClickRef.current).toBe(true);
    expect(pendingDragRef.current).toBeNull();
  });

  it("computes the next move drag with snapping and clamping", () => {
    const nextDrag = buildNextMoveDrag(
      {
        kind: "move",
        appointmentId: 1,
        pointerId: 7,
        resourceId: 1,
        offsetMin: 10,
        durationMin: 30,
        startMin: 0,
        endMin: 30,
      },
      { clientX: 400, clientY: 180, pointerId: 7 },
      120,
      () => 2,
      () => 115
    );

    expect(nextDrag).toEqual({
      kind: "move",
      appointmentId: 1,
      pointerId: 7,
      resourceId: 2,
      offsetMin: 10,
      durationMin: 30,
      startMin: 90,
      endMin: 120,
    });
  });

  it("finishes a drag, resets refs, and persists only real drags", async () => {
    const persistDrag = vi.fn().mockResolvedValue(undefined);
    const setDrag = vi.fn();
    const setMovePreview = vi.fn();
    const cancelAnimationFrameSpy = vi
      .spyOn(window, "cancelAnimationFrame")
      .mockImplementation(() => undefined);

    finishDrag({
      dragRef: {
        current: {
          kind: "resize",
          appointmentId: 1,
          pointerId: 2,
          resourceId: 1,
          startMin: 0,
          endMin: 45,
        },
      },
      frameRef: { current: null },
      latestPointerRef: { current: { clientX: 0, clientY: 0, pointerId: 2 } },
      pendingDragRef: { current: null },
      persistDrag,
      setDrag,
      setMovePreview,
      suppressClickRef: { current: true },
    });

    expect(setMovePreview).toHaveBeenCalledWith(null);
    expect(setDrag).toHaveBeenCalledWith({ kind: "none" });
    expect(persistDrag).toHaveBeenCalledWith({
      kind: "resize",
      appointmentId: 1,
      pointerId: 2,
      resourceId: 1,
      startMin: 0,
      endMin: 45,
    });
    expect(cancelAnimationFrameSpy).not.toHaveBeenCalled();

    cancelAnimationFrameSpy.mockRestore();
  });
});
