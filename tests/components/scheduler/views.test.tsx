import { Scheduler } from "@components/scheduler";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { selectedDate, testAppointments, testResources } from "../../helpers/scheduler-fixtures";

const baseProps = {
  resources: testResources,
  appointments: testAppointments,
  selectedDate,
  onSelectedDateChange: vi.fn(),
};

describe("Scheduler views", () => {
  it("shows no view switcher by default", () => {
    render(<Scheduler {...baseProps} />);

    expect(screen.queryByRole("group", { name: "View" })).not.toBeInTheDocument();
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
  });

  it("switches to the agenda: one column per resource, time-ordered, no empty slots", () => {
    const onViewChange = vi.fn();
    render(
      <Scheduler
        {...baseProps}
        views={["day", "agenda"]}
        onViewChange={onViewChange}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "Agenda" }));

    expect(onViewChange).toHaveBeenCalledWith("agenda");
    const itemsIn = (name: string) =>
      screen
        .getAllByRole("list", { name })
        .flatMap((cell) => within(cell).queryAllByRole("listitem"));
    expect(itemsIn("Alice").map((item) => item.textContent)).toEqual([
      expect.stringContaining("Standup"),
      expect.stringContaining("Planning"),
    ]);
    expect(itemsIn("Bob")).toHaveLength(0);
    // A single list per resource, and no time gutter with empty slots.
    expect(screen.getAllByRole("list", { name: "Alice" })).toHaveLength(1);
    expect(screen.getAllByRole("list", { name: "Bob" })).toHaveLength(1);
    expect(screen.queryByText(/^\d{2}:\d{2}$/)).not.toBeInTheDocument();
    expect(screen.queryByText("Outside selected day")).not.toBeInTheDocument();
  });

  it("calls onAppointmentClick from an agenda row", () => {
    const onAppointmentClick = vi.fn();
    render(
      <Scheduler
        {...baseProps}
        defaultView="agenda"
        onAppointmentClick={onAppointmentClick}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: /Planning/ }));

    expect(onAppointmentClick).toHaveBeenCalledWith(testAppointments[1], expect.anything());
  });

  it("follows the controlled view prop", () => {
    const { rerender } = render(
      <Scheduler
        {...baseProps}
        views={["day", "agenda"]}
        view="day"
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "Agenda" }));
    expect(screen.queryByRole("list")).not.toBeInTheDocument();

    rerender(
      <Scheduler
        {...baseProps}
        views={["day", "agenda"]}
        view="agenda"
      />
    );
    expect(screen.getAllByRole("list", { name: "Alice" }).length).toBeGreaterThan(0);
  });

  it("shows the empty state when the day has no appointments", () => {
    render(
      <Scheduler
        {...baseProps}
        appointments={[]}
        defaultView="agenda"
        agendaEmptyState="Nessun appuntamento"
      />
    );

    expect(screen.getByText("Nessun appuntamento")).toBeInTheDocument();
  });
});
