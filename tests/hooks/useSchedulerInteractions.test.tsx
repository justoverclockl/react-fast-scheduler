import { useSchedulerInteractions } from "@hooks/useSchedulerInteractions";
import { renderHook, waitFor } from "@testing-library/react";
import { act } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  makePresentationAppointment,
  selectedDate,
  testResources,
} from "../helpers/scheduler-fixtures";

import type { SchedulerAppointmentChangeArgs } from "@rfs-types";
import type * as React from "react";

function createPointerEvent(
  overrides: Partial<React.PointerEvent> = {}
): React.PointerEvent {
  return {
    button: 0,
    clientX: 0,
    clientY: 0,
    currentTarget: {
      getBoundingClientRect: () => ({
        bottom: 72,
        height: 60,
        left: 0,
        right: 150,
        toJSON: () => undefined,
        top: 12,
        width: 150,
        x: 0,
        y: 12,
      }),
    },
    pointerId: 1,
    stopPropagation: () => undefined,
    ...overrides,
  } as React.PointerEvent;
}

describe("useSchedulerInteractions", () => {
  let nextFrameId = 1;
  let queuedFrame: FrameRequestCallback | null = null;

  const flushAnimationFrame = () => {
    const callback = queuedFrame;
    queuedFrame = null;
    callback?.(0);
  };

  beforeEach(() => {
    vi.restoreAllMocks();
    nextFrameId = 1;
    queuedFrame = null;
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => {
      queuedFrame = callback;
      return nextFrameId++;
    });
    vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => undefined);
  });

  it("persists moved appointments when editable is true", async () => {
    const appointment = makePresentationAppointment();
    const onAppointmentChange = vi.fn();
    const { result } = renderHook(() =>
      useSchedulerInteractions({
        appointmentMap: new Map([[appointment.id, appointment]]),
        dayMinutes: 540,
        dayStartAbs: 540,
        onAppointmentChange,
        onPersistMoveResize: undefined,
        renderAppts: [appointment],
        resources: testResources,
        selectedDate,
        editable: true,
      })
    );

    result.current.colRefs.current["1"] = {
      getBoundingClientRect: () => ({
        bottom: 1200,
        height: 1200,
        left: 0,
        right: 300,
        toJSON: () => undefined,
        top: 0,
        width: 300,
        x: 0,
        y: 0,
      }),
    } as HTMLDivElement;

    act(() => {
      result.current.onApptPointerDown(
        createPointerEvent({ clientX: 50, clientY: 22, pointerId: 1 }),
        appointment
      );
    });

    act(() => {
      result.current.onGlobalPointerMove(
        createPointerEvent({ clientX: 50, clientY: 102, pointerId: 1 }) as React.PointerEvent<HTMLElement>
      );
      flushAnimationFrame();
      result.current.onGlobalPointerMove(
        createPointerEvent({ clientX: 50, clientY: 102, pointerId: 1 }) as React.PointerEvent<HTMLElement>
      );
      flushAnimationFrame();
      result.current.onGlobalPointerUp();
    });

    await waitFor(() => expect(onAppointmentChange).toHaveBeenCalledTimes(1));
    const moveCall = onAppointmentChange.mock.calls[0]?.[0] as
      | SchedulerAppointmentChangeArgs<(typeof appointment)["raw"], number>
      | undefined;
    expect(moveCall).toMatchObject({
      kind: "move",
      resourceId: 1,
      start: new Date(2026, 2, 27, 9, 45),
      end: new Date(2026, 2, 27, 10, 15),
      next: {
        resourceId: 1,
        start: new Date(2026, 2, 27, 9, 45),
        end: new Date(2026, 2, 27, 10, 15),
      },
    });
  });

  it("blocks move persistence when editable is false", async () => {
    const appointment = makePresentationAppointment();
    const onAppointmentChange = vi.fn();
    const { result } = renderHook(() =>
      useSchedulerInteractions({
        appointmentMap: new Map([[appointment.id, appointment]]),
        dayMinutes: 540,
        dayStartAbs: 540,
        onAppointmentChange,
        onPersistMoveResize: undefined,
        renderAppts: [appointment],
        resources: testResources,
        selectedDate,
        editable: false,
      })
    );

    act(() => {
      result.current.onApptPointerDown(
        createPointerEvent({ clientX: 50, clientY: 22, pointerId: 1 }),
        appointment
      );
      result.current.onGlobalPointerMove(
        createPointerEvent({ clientX: 50, clientY: 102, pointerId: 1 }) as React.PointerEvent<HTMLElement>
      );
      flushAnimationFrame();
      result.current.onGlobalPointerUp();
    });

    await waitFor(() => expect(onAppointmentChange).not.toHaveBeenCalled());
    expect(result.current.drag).toEqual({ kind: "none" });
  });

  it("persists resized appointments only when editable is true", async () => {
    const appointment = makePresentationAppointment();
    const onAppointmentChange = vi.fn();
    const { result, rerender } = renderHook(
      ({ editable }) =>
        useSchedulerInteractions({
          appointmentMap: new Map([[appointment.id, appointment]]),
          dayMinutes: 540,
          dayStartAbs: 540,
          onAppointmentChange,
          onPersistMoveResize: undefined,
          renderAppts: [appointment],
          resources: testResources,
          selectedDate,
          editable,
        }),
      { initialProps: { editable: true } }
    );

    result.current.colRefs.current["1"] = {
      getBoundingClientRect: () => ({
        bottom: 1200,
        height: 1200,
        left: 0,
        right: 300,
        toJSON: () => undefined,
        top: 0,
        width: 300,
        x: 0,
        y: 0,
      }),
    } as HTMLDivElement;

    act(() => {
      result.current.onResizePointerDown(
        createPointerEvent({ clientX: 20, clientY: 72, pointerId: 2 }),
        appointment
      );
      result.current.onGlobalPointerMove(
        createPointerEvent({ clientX: 20, clientY: 162, pointerId: 2 }) as React.PointerEvent<HTMLElement>
      );
      flushAnimationFrame();
      result.current.onGlobalPointerMove(
        createPointerEvent({ clientX: 20, clientY: 162, pointerId: 2 }) as React.PointerEvent<HTMLElement>
      );
      flushAnimationFrame();
      result.current.onGlobalPointerUp();
    });

    await waitFor(() => expect(onAppointmentChange).toHaveBeenCalledTimes(1));
    const resizeCall = onAppointmentChange.mock.calls[0]?.[0] as
      | SchedulerAppointmentChangeArgs<(typeof appointment)["raw"], number>
      | undefined;
    expect(resizeCall).toMatchObject({
      kind: "resize",
      end: new Date(2026, 2, 27, 10, 15),
      next: {
        end: new Date(2026, 2, 27, 10, 15),
      },
    });

    onAppointmentChange.mockClear();
    rerender({ editable: false });

    act(() => {
      result.current.onResizePointerDown(
        createPointerEvent({ clientX: 20, clientY: 72, pointerId: 3 }),
        appointment
      );
      result.current.onGlobalPointerMove(
        createPointerEvent({ clientX: 20, clientY: 162, pointerId: 3 }) as React.PointerEvent<HTMLElement>
      );
      flushAnimationFrame();
      result.current.onGlobalPointerUp();
    });

    await waitFor(() => expect(onAppointmentChange).not.toHaveBeenCalled());
  });
});
