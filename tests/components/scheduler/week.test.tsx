import { Scheduler } from "@components/scheduler";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { getSchedulerVisibleDays } from "@utils/scheduler-core.utils";
import { describe, expect, it, vi } from "vitest";

import { selectedDate, testAppointments, testResources } from "../../helpers/scheduler-fixtures";

import type { SchedulerToolbarRenderArgs } from "@rfs-types";

const baseProps = {
  resources: testResources,
  appointments: testAppointments,
  selectedDate,
  onSelectedDateChange: vi.fn(),
};

const itemsIn = (name: string) =>
  within(screen.getByRole("list", { name }))
    .queryAllByRole("listitem")
    .map((item) => item.textContent);

describe("Scheduler week view", () => {
  it("shows one row per resource and one column per day, Monday first", () => {
    render(
      <Scheduler
        {...baseProps}
        views={["day", "week"]}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "Week" }));

    // 2026-03-27 is a Friday: its week runs Mon 23 to Sun 29.
    expect(screen.getByText("Mon 23")).toBeInTheDocument();
    expect(screen.getByText("Sun 29")).toBeInTheDocument();
    expect(screen.getAllByText("Alice")).toHaveLength(1);
    expect(screen.getAllByText("Bob")).toHaveLength(1);
    // 7 cells per resource.
    expect(screen.getAllByRole("list")).toHaveLength(14);
  });

  it("lists each resource's appointments in the cell of their day, ordered by start", () => {
    render(
      <Scheduler
        {...baseProps}
        views={["week"]}
      />
    );

    expect(itemsIn("Alice, Fri 27")).toEqual([
      expect.stringContaining("Standup"),
      expect.stringContaining("Planning"),
    ]);
    expect(itemsIn("Bob, Sat 28")).toEqual([expect.stringContaining("Outside selected day")]);
    expect(itemsIn("Bob, Fri 27")).toEqual([]);
    expect(itemsIn("Alice, Sat 28")).toEqual([]);
  });

  it("calls onAppointmentClick from a cell item", () => {
    const onAppointmentClick = vi.fn();
    render(
      <Scheduler
        {...baseProps}
        views={["week"]}
        onAppointmentClick={onAppointmentClick}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: /Planning/ }));

    expect(onAppointmentClick).toHaveBeenCalledWith(testAppointments[1], expect.anything());
  });

  it("keeps the day view unchanged: only the selected day is shown", () => {
    render(
      <Scheduler
        {...baseProps}
        views={["day", "week"]}
      />
    );

    expect(screen.getByText("Standup")).toBeInTheDocument();
    expect(screen.queryByText("Outside selected day")).not.toBeInTheDocument();
  });

  it("moves by one week with the default toolbar", () => {
    const onSelectedDateChange = vi.fn();
    render(
      <Scheduler
        {...baseProps}
        onSelectedDateChange={onSelectedDateChange}
        views={["week"]}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "Prev" }));
    fireEvent.click(screen.getByRole("button", { name: "Next" }));

    expect(onSelectedDateChange).toHaveBeenNthCalledWith(1, new Date(2026, 2, 20));
    expect(onSelectedDateChange).toHaveBeenNthCalledWith(2, new Date(2026, 3, 3));
  });

  it("supports weekStartsOn and renderWeekDayHeader", () => {
    render(
      <Scheduler
        {...baseProps}
        views={["week"]}
        weekStartsOn={0}
        renderWeekDayHeader={(date) => `day-${date.getDate()}`}
      />
    );

    expect(screen.getByText("day-22")).toBeInTheDocument();
    expect(screen.getByText("day-28")).toBeInTheDocument();
    expect(screen.queryByText("day-29")).not.toBeInTheDocument();
  });

  it("passes visibleDays to a custom toolbar", () => {
    const renderToolbar = vi.fn<(args: SchedulerToolbarRenderArgs) => null>(() => null);
    render(
      <Scheduler
        {...baseProps}
        views={["week"]}
        renderToolbar={renderToolbar}
      />
    );

    const [args] = renderToolbar.mock.calls[0];
    expect(args.visibleDays).toEqual(getSchedulerVisibleDays("week", selectedDate));
    expect(args.visibleDays).toHaveLength(7);
  });
});

describe("Scheduler week view rendering", () => {
  it("re-renders only the row whose appointments changed", () => {
    const renderAgendaItem = vi.fn(({ appointment }: { appointment: { title: string } }) => (
      <span>{appointment.title}</span>
    ));
    const props = { ...baseProps, views: ["week" as const], renderAgendaItem };
    const { rerender } = render(<Scheduler {...props} />);
    expect(renderAgendaItem).toHaveBeenCalledTimes(3);

    renderAgendaItem.mockClear();
    // Only Bob's appointment changes; Alice's keep the same objects.
    rerender(
      <Scheduler
        {...props}
        appointments={[
          testAppointments[0],
          testAppointments[1],
          { ...testAppointments[2], title: "Changed" },
        ]}
      />
    );

    expect(renderAgendaItem).toHaveBeenCalledTimes(1);
    expect(screen.getByText("Changed")).toBeInTheDocument();
    expect(screen.getByText("Standup")).toBeInTheDocument();
  });
});
