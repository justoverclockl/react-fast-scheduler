import type { BaseSchedulerResource, SchedulerAppointmentAdapter, SchedulerPresentationAppointment } from "@rfs-types";

export type TestAppointment = {
  id: number;
  resourceId: number;
  title: string;
  start: string;
  end: string;
  description?: string;
};

export type TestResource = BaseSchedulerResource<number> & {
  appointmentColorClass?: string;
};

export const testResources: TestResource[] = [
  { id: 1, label: "Alice", appointmentColorClass: "bg-sky-100" },
  { id: 2, label: "Bob", appointmentColorClass: "bg-emerald-100" },
];

export const testAppointments: TestAppointment[] = [
  {
    id: 1,
    resourceId: 1,
    title: "Standup",
    start: "2026-03-27T09:00:00.000Z",
    end: "2026-03-27T09:30:00.000Z",
    description: "Daily sync",
  },
  {
    id: 2,
    resourceId: 1,
    title: "Planning",
    start: "2026-03-27T09:15:00.000Z",
    end: "2026-03-27T10:00:00.000Z",
  },
  {
    id: 3,
    resourceId: 2,
    title: "Outside selected day",
    start: "2026-03-28T09:00:00.000Z",
    end: "2026-03-28T10:00:00.000Z",
  },
];

export const testAdapter: SchedulerAppointmentAdapter<TestAppointment, number> = {
  getId: (item) => item.id,
  getResourceId: (item) => item.resourceId,
  getStart: (item) => item.start,
  getEnd: (item) => item.end,
  getTitle: (item) => item.title,
};

export const selectedDate = new Date(2026, 2, 27);

export function makePresentationAppointment(
  overrides: Partial<SchedulerPresentationAppointment<TestAppointment, number>> = {}
): SchedulerPresentationAppointment<TestAppointment, number> {
  return {
    raw: testAppointments[0],
    id: 1,
    resourceId: 1,
    start: new Date(2026, 2, 27, 9, 0),
    end: new Date(2026, 2, 27, 9, 30),
    startMin: 0,
    endMin: 30,
    title: "Standup",
    renderKey: "1",
    visualState: "normal",
    ...overrides,
  };
}
