import { Scheduler } from "@components/scheduler";
import { Calendar } from "@components/ui/calendar";
import { fireEvent, render, screen } from "@testing-library/react";
import {
  getSchedulerVisibleDays,
  isSchedulerWorkingDay,
  shiftWorkingDays,
} from "@utils/scheduler-core.utils";
import { describe, expect, it, vi } from "vitest";

import { selectedDate, testAppointments, testResources } from "../../helpers/scheduler-fixtures";

import type {
  SchedulerDatePickerRenderArgs,
  SchedulerToolbarRenderArgs,
  SchedulerWeekday,
} from "@rfs-types";

const MON_TO_FRI: SchedulerWeekday[] = [1, 2, 3, 4, 5];

// 2026-03-27 is a Friday.
const friday = selectedDate;
const monday = new Date(2026, 2, 30);

const baseProps = {
  resources: testResources,
  appointments: testAppointments,
  selectedDate,
  onSelectedDateChange: vi.fn(),
};

describe("working days utilities", () => {
  it("treats every day as working when workingDays is missing or empty", () => {
    const saturday = new Date(2026, 2, 28);
    expect(isSchedulerWorkingDay(saturday)).toBe(true);
    expect(isSchedulerWorkingDay(saturday, [])).toBe(true);
    expect(isSchedulerWorkingDay(saturday, MON_TO_FRI)).toBe(false);
    expect(isSchedulerWorkingDay(friday, MON_TO_FRI)).toBe(true);
  });

  it("skips non-working days when moving", () => {
    expect(shiftWorkingDays(friday, 1)).toEqual(new Date(2026, 2, 28));
    expect(shiftWorkingDays(friday, 1, MON_TO_FRI)).toEqual(monday);
    expect(shiftWorkingDays(monday, -1, MON_TO_FRI)).toEqual(friday);
  });

  it("keeps only the working days of the week", () => {
    expect(getSchedulerVisibleDays("week", friday)).toHaveLength(7);
    const days = getSchedulerVisibleDays("week", friday, { workingDays: MON_TO_FRI });
    expect(days.map((day) => day.getDate())).toEqual([23, 24, 25, 26, 27]);
    expect(getSchedulerVisibleDays("day", friday, { workingDays: MON_TO_FRI })).toEqual([friday]);
  });
});

describe("Scheduler with workingDays", () => {
  it("shows only working days in the week view", () => {
    render(
      <Scheduler
        {...baseProps}
        views={["week"]}
        workingDays={MON_TO_FRI}
      />
    );

    expect(screen.getByText("Mon 23")).toBeInTheDocument();
    expect(screen.getByText("Fri 27")).toBeInTheDocument();
    expect(screen.queryByText("Sat 28")).not.toBeInTheDocument();
    expect(screen.queryByText("Sun 29")).not.toBeInTheDocument();
    // Saturday's appointment is outside the visible days.
    expect(screen.queryByText("Outside selected day")).not.toBeInTheDocument();
    expect(screen.getAllByRole("list")).toHaveLength(10);
  });

  it("skips non-working days with Prev/Next in the day view", () => {
    const onSelectedDateChange = vi.fn();
    const { rerender } = render(
      <Scheduler
        {...baseProps}
        onSelectedDateChange={onSelectedDateChange}
        workingDays={MON_TO_FRI}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(onSelectedDateChange).toHaveBeenLastCalledWith(monday);

    rerender(
      <Scheduler
        {...baseProps}
        selectedDate={monday}
        onSelectedDateChange={onSelectedDateChange}
        workingDays={MON_TO_FRI}
      />
    );
    fireEvent.click(screen.getByRole("button", { name: "Prev" }));
    expect(onSelectedDateChange).toHaveBeenLastCalledWith(friday);
  });

  it("moves by one day, as before, without workingDays", () => {
    const onSelectedDateChange = vi.fn();
    render(
      <Scheduler
        {...baseProps}
        onSelectedDateChange={onSelectedDateChange}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(onSelectedDateChange).toHaveBeenLastCalledWith(new Date(2026, 2, 28));
  });

  it("gives custom toolbars isWorkingDay and day navigation that skips non-working days", () => {
    const onSelectedDateChange = vi.fn();
    const renderToolbar = vi.fn<(args: SchedulerToolbarRenderArgs) => null>(() => null);
    render(
      <Scheduler
        {...baseProps}
        onSelectedDateChange={onSelectedDateChange}
        workingDays={MON_TO_FRI}
        renderToolbar={renderToolbar}
      />
    );

    const [args] = renderToolbar.mock.calls[0];
    expect(args.isWorkingDay(new Date(2026, 2, 28))).toBe(false);
    expect(args.isWorkingDay(friday)).toBe(true);
    args.goToNextDay();
    expect(onSelectedDateChange).toHaveBeenLastCalledWith(monday);
  });

  it("passes isWorkingDay to a custom date picker", () => {
    const renderDatePicker = vi.fn<(args: SchedulerDatePickerRenderArgs) => null>(() => null);
    render(
      <Scheduler
        {...baseProps}
        workingDays={MON_TO_FRI}
        renderDatePicker={renderDatePicker}
      />
    );

    const [args] = renderDatePicker.mock.calls[0];
    expect(args.isWorkingDay(new Date(2026, 2, 28))).toBe(false);
    expect(args.isWorkingDay(friday)).toBe(true);
  });
});

describe("Calendar", () => {
  it("disables the days rejected by isDisabled", () => {
    render(
      <Calendar
        selected={friday}
        isDisabled={(date) => !isSchedulerWorkingDay(date, MON_TO_FRI)}
      />
    );

    // The March grid also shows February 27-28, which are a Friday and a Saturday too.
    for (const saturday of screen.getAllByRole("button", { name: "28" })) {
      expect(saturday).toBeDisabled();
    }
    for (const fridayButton of screen.getAllByRole("button", { name: "27" })) {
      expect(fridayButton).toBeEnabled();
    }
  });
});
