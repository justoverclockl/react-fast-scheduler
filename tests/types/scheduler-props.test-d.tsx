// Compile-time checks only (run by `npm run typecheck`).
import { Scheduler, applySchedulerAppointmentChange } from "../../src";

import type { SchedulerAppointmentChangeEvent } from "../../src";
import type { TestAppointment, TestResource } from "../helpers/scheduler-fixtures";

type StaffAppointment = {
  id: number;
  staffId: number;
  start: string;
  end: string;
  customerName: string;
};

declare const resources: TestResource[];
declare const defaultShaped: TestAppointment[];
declare const staffShaped: StaffAppointment[];
declare const change: SchedulerAppointmentChangeEvent<StaffAppointment, number>;
declare const defaultChange: SchedulerAppointmentChangeEvent<TestAppointment, number>;
const noop = () => undefined;

export const checks = [
  // Default field names: adapter can be omitted.
  <Scheduler
    key="a"
    resources={resources}
    appointments={defaultShaped}
    selectedDate={new Date()}
    onSelectedDateChange={noop}
  />,
  // Different field names: adapter is required...
  // @ts-expect-error missing adapter
  <Scheduler
    key="b"
    resources={resources}
    appointments={staffShaped}
    selectedDate={new Date()}
    onSelectedDateChange={noop}
  />,
  // ...but only the fields that differ.
  <Scheduler
    key="c"
    resources={resources}
    appointments={staffShaped}
    selectedDate={new Date()}
    onSelectedDateChange={noop}
    adapter={{ resourceId: "staffId", title: "customerName" }}
  />,
  <Scheduler
    key="d"
    resources={resources}
    appointments={staffShaped}
    selectedDate={new Date()}
    onSelectedDateChange={noop}
    // @ts-expect-error title has no default on this shape
    adapter={{ resourceId: "staffId" }}
  />,
  // The full v3 adapters keep working.
  <Scheduler
    key="e"
    resources={resources}
    appointments={staffShaped}
    selectedDate={new Date()}
    onSelectedDateChange={noop}
    adapter={{ id: "id", resourceId: "staffId", start: "start", end: "end", title: "customerName" }}
    onAppointmentClick={(appointment) => appointment.customerName}
  />,
];

applySchedulerAppointmentChange(defaultShaped, defaultChange);
applySchedulerAppointmentChange(staffShaped, change, { resourceId: "staffId" });
// @ts-expect-error resourceId has no default on this shape
applySchedulerAppointmentChange(staffShaped, change);
// @ts-expect-error resourceId has no default on this shape
applySchedulerAppointmentChange(staffShaped, change, {});
