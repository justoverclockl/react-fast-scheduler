// Compile-time checks for the README examples (run by `npm run typecheck`).
import { useState } from "react";

import { Scheduler, applySchedulerAppointmentChange } from "../../src";

import type { BaseSchedulerResource, SchedulerAppointmentChangeEvent, SchedulerView } from "../../src";

const resources = [
  { id: 1, label: "Alice" },
  { id: 2, label: "Bob" },
];

export const MinimalScheduler = () => {
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [appointments, setAppointments] = useState([
    { id: 1, resourceId: 1, title: "Haircut", start: "2026-03-27T09:00:00", end: "2026-03-27T10:00:00" },
  ]);

  return (
    <Scheduler
      resources={resources}
      appointments={appointments}
      selectedDate={selectedDate}
      onSelectedDateChange={setSelectedDate}
      onAppointmentChange={(change) =>
        setAppointments((prev) =>
          applySchedulerAppointmentChange(prev, change, {
            dateValue: (date) => date.toISOString(),
          })
        )
      }
      onAppointmentClick={(appointment) => void appointment}
    />
  );
};

type Staff = BaseSchedulerResource<number> & { firstName: string };
type Appointment = {
  id: number;
  staffId: number;
  customerName: string;
  title: string;
  start: string;
  end: string;
};

export const FullScheduler = ({ staff, appointments }: { staff: Staff[]; appointments: Appointment[] }) => {
  const handleAppointmentChange = (change: SchedulerAppointmentChangeEvent<Appointment, number>) => {
    void applySchedulerAppointmentChange(appointments, change, {
      resourceId: "staffId",
      dateValue: (date) => date.toISOString(),
    });
  };

  return (
    <Scheduler<Appointment, Staff, number>
      resources={staff}
      appointments={appointments}
      selectedDate={new Date()}
      onSelectedDateChange={() => undefined}
      adapter={{
        resourceId: "staffId",
        title: (item) => `${item.customerName} - ${item.title}`,
      }}
      onAppointmentChange={handleAppointmentChange}
      getResourceAppointmentColorToken={(resource) => (resource.id === 1 ? "blue" : "rose")}
    />
  );
};

export const ViewsScheduler = ({ staff, appointments }: { staff: Staff[]; appointments: Appointment[] }) => {
  const [view, setView] = useState<SchedulerView>("agenda");

  return (
    <Scheduler<Appointment, Staff, number>
      resources={staff}
      appointments={appointments}
      selectedDate={new Date()}
      onSelectedDateChange={() => undefined}
      adapter={{ resourceId: "staffId" }}
      views={["day", "agenda"]}
      view={view}
      onViewChange={setView}
      viewLabels={{ day: "Giorno", agenda: "Agenda" }}
      agendaEmptyState="Nessun appuntamento"
      renderAgendaItem={({ appointment, resource, appointmentAppearance }) => (
        <div className={`flex gap-3 rounded-md p-2 ${appointmentAppearance?.className ?? ""}`}>
          <span>{appointment.start.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
          <strong>{appointment.raw.customerName}</strong>
          <span>{resource.firstName}</span>
        </div>
      )}
      renderToolbar={({ defaultViewSwitcher, views, onViewChange }) => (
        <div>
          {defaultViewSwitcher}
          {views.map((option) => (
            <button
              key={option}
              onClick={() => onViewChange(option)}
            >{option}</button>
          ))}
        </div>
      )}
    />
  );
};
