import React, { useMemo, useState } from 'react';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  Plus,
  Stethoscope,
  X,
} from 'lucide-react';
import { BranchId, ClinicAppointment, Patient } from '../types';
import { CLINIC_BRANCHES } from '../data/mockClinicData';

interface AppointmentsViewProps {
  activeBranch: BranchId;
  patients: Patient[];
  appointments: ClinicAppointment[];
  onAddAppointment: (apt: ClinicAppointment) => void;
  onStartConsultation: (patientId: string) => void;
}

const DAYS_OF_WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const AppointmentsView: React.FC<AppointmentsViewProps> = ({
  activeBranch,
  patients,
  appointments,
  onAddAppointment,
  onStartConsultation,
}) => {
  const [selectedDay, setSelectedDay] = useState<number>(11);
  const [showAllList, setShowAllList] = useState(false);
  const [showNewModal, setShowNewModal] = useState(false);

  // New appointment form
  const [newPatientId, setNewPatientId] = useState('');
  const [newDate, setNewDate] = useState('2026-12-11');
  const [newTime, setNewTime] = useState('03:30 PM');
  const [newType, setNewType] = useState<ClinicAppointment['type']>('Follow-up');
  const [newNotes, setNewNotes] = useState('');

  const branchName =
    CLINIC_BRANCHES.find((b) => b.id === activeBranch)?.name || 'Valenzuela Clinic';
  const branchPatients = patients.filter((p) => p.branch === activeBranch);
  const branchAppointments = useMemo(
    () => appointments.filter((a) => a.branch === activeBranch),
    [appointments, activeBranch]
  );

  // December 2026 starts on Tuesday (index 2) and has 31 days
  const calendarCells = useMemo(() => {
    const cells: (number | null)[] = [null, null];
    for (let d = 1; d <= 31; d++) cells.push(d);
    while (cells.length % 7 !== 0) cells.push(null);
    return cells;
  }, []);

  const selectedDateStr = `2026-12-${String(selectedDay).padStart(2, '0')}`;
  const displayedAppointments = showAllList
    ? branchAppointments
    : branchAppointments.filter((a) => a.date === selectedDateStr);

  const countForDay = (day: number) => {
    const dStr = `2026-12-${String(day).padStart(2, '0')}`;
    return branchAppointments.filter((a) => a.date === dStr).length;
  };

  const handleCreateAppointment = (e: React.FormEvent) => {
    e.preventDefault();
    const chosenPatient = branchPatients.find((p) => p.id === newPatientId);
    const created: ClinicAppointment = {
      id: `apt-${Date.now()}`,
      patientId: chosenPatient?.id || branchPatients[0]?.id || 'pt-1041',
      patientLabel: chosenPatient
        ? `${chosenPatient.placeholderLabel} (${chosenPatient.code})`
        : 'Walk-in Patient (Placeholder)',
      date: newDate,
      time: newTime,
      type: newType,
      branch: activeBranch,
      notes: newNotes.trim() || 'Routine ophthalmic evaluation.',
      status: 'Confirmed',
    };
    onAddAppointment(created);
    const dayNum = Number(newDate.split('-')[2]);
    if (!Number.isNaN(dayNum)) setSelectedDay(dayNum);
    setShowAllList(false);
    setNewNotes('');
    setShowNewModal(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-clinic-950 tracking-tight">
            Appointments &amp; Calendar
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            {branchName} · Tap any date to view or schedule visits
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowNewModal(true)}
          className="min-h-[48px] px-5 rounded-xl bg-clinic-700 hover:bg-clinic-800 text-white text-sm font-semibold inline-flex items-center gap-2 shadow-sm shadow-clinic-900/15 whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>New Appointment</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Calendar Card */}
        <section className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6">
          <div className="flex items-center justify-between gap-4 pb-5 border-b border-slate-100">
            <div>
              <h3 className="text-lg font-semibold text-clinic-950">December 2026</h3>
              <p className="text-xs text-slate-500 mt-0.5">Schedule and manage patient visits</p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous month"
                onClick={() => setSelectedDay(1)}
                className="min-h-[44px] px-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-sm text-slate-700 inline-flex items-center gap-1"
              >
                <ChevronLeft className="w-4 h-4" />
                <span className="hidden sm:inline">Previous</span>
              </button>
              <button
                type="button"
                aria-label="Next month"
                onClick={() => setSelectedDay(11)}
                className="min-h-[44px] px-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-sm text-slate-700 inline-flex items-center gap-1"
              >
                <span className="hidden sm:inline">Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Day Headers */}
          <div className="grid grid-cols-7 gap-1.5 mt-4 mb-2 text-center text-xs font-semibold text-slate-400">
            {DAYS_OF_WEEK.map((d) => (
              <div key={d} className="py-2">
                {d}
              </div>
            ))}
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-1.5">
            {calendarCells.map((day, idx) => {
              if (!day) return <div key={`empty-${idx}`} className="min-h-[56px]" />;
              const count = countForDay(day);
              const isToday = day === 11;
              const isSelected = !showAllList && selectedDay === day;

              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => {
                    setSelectedDay(day);
                    setShowAllList(false);
                  }}
                  className={`min-h-[58px] rounded-xl flex flex-col items-center justify-center gap-1 clinical-transition border ${
                    isSelected
                      ? 'bg-clinic-700 text-white border-clinic-700 shadow-sm shadow-clinic-900/15'
                      : isToday
                      ? 'bg-clinic-50 text-clinic-900 border-clinic-200 font-semibold'
                      : 'bg-white text-slate-700 border-transparent hover:bg-slate-50 hover:border-slate-200'
                  }`}
                >
                  <span className="text-sm font-mono tabular-nums font-medium">{day}</span>
                  {count > 0 && (
                    <span
                      className={`text-[10.5px] font-medium tabular-nums ${
                        isSelected ? 'text-blue-100' : 'text-clinic-700'
                      }`}
                    >
                      {count} {count === 1 ? 'visit' : 'visits'}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Quiet Legend */}
          <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
            <div className="flex items-center gap-4">
              <span>Selected: Dec {selectedDay}, 2026</span>
              <span aria-hidden="true">·</span>
              <span>Today: Dec 11</span>
            </div>
            <button
              type="button"
              onClick={() => setShowAllList((v) => !v)}
              className="text-clinic-700 font-semibold hover:underline"
            >
              {showAllList ? 'Show Selected Day' : `View All Appointments (${branchAppointments.length})`}
            </button>
          </div>
        </section>

        {/* Right: Day Schedule Panel */}
        <aside className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200/75 flex items-center justify-between gap-2">
            <div>
              <h3 className="text-[15.5px] font-semibold text-clinic-950">
                {showAllList
                  ? 'All Scheduled Visits'
                  : selectedDay === 11
                  ? "Today's Schedule"
                  : `Dec ${selectedDay}, 2026`}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                {displayedAppointments.length} appointment
                {displayedAppointments.length === 1 ? '' : 's'}
              </p>
            </div>
          </div>

          {displayedAppointments.length === 0 ? (
            <div className="p-8 text-center">
              <CalendarDays className="w-8 h-8 text-slate-300 mx-auto mb-3" />
              <p className="text-sm font-medium text-slate-700">No appointments scheduled</p>
              <p className="text-xs text-slate-500 mt-1 mb-4">
                Add a follow-up or IOP check for this date.
              </p>
              <button
                type="button"
                onClick={() => {
                  setNewDate(selectedDateStr);
                  setShowNewModal(true);
                }}
                className="min-h-[44px] px-4 rounded-xl border border-slate-200 hover:bg-slate-50 text-sm font-medium text-slate-700 inline-flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                <span>Add Appointment</span>
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {displayedAppointments.map((apt) => (
                <div key={apt.id} className="p-5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono tabular-nums font-semibold text-clinic-800 inline-flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      {apt.time}
                    </span>
                    <span className="text-slate-500">{apt.type}</span>
                  </div>
                  <div className="text-[14.5px] font-semibold text-slate-900">
                    {apt.patientLabel}
                  </div>
                  <p className="text-xs text-slate-500">{apt.notes}</p>
                  <div className="pt-1 flex items-center justify-between">
                    <span
                      className={`text-xs font-medium ${
                        apt.status === 'Checked In' ? 'text-emerald-700' : 'text-slate-500'
                      }`}
                    >
                      {apt.status}
                    </span>
                    <button
                      type="button"
                      onClick={() => onStartConsultation(apt.patientId)}
                      className="min-h-[38px] px-3 rounded-xl bg-clinic-50 hover:bg-clinic-100 text-clinic-800 text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      <Stethoscope className="w-3.5 h-3.5" />
                      <span>Open Consult</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </aside>
      </div>

      {/* New Appointment Modal */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-[2px]">
          <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-xl p-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-semibold text-clinic-950">Schedule Appointment</h3>
              <button
                type="button"
                onClick={() => setShowNewModal(false)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateAppointment} className="mt-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Patient</label>
                <select
                  value={newPatientId}
                  onChange={(e) => setNewPatientId(e.target.value)}
                  className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-200 bg-white text-sm"
                >
                  <option value="">Select patient record...</option>
                  {branchPatients.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.placeholderLabel} · {p.code}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Date</label>
                  <input
                    type="date"
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className="w-full min-h-[46px] px-3 rounded-xl border border-slate-200 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Time</label>
                  <input
                    type="text"
                    value={newTime}
                    onChange={(e) => setNewTime(e.target.value)}
                    className="w-full min-h-[46px] px-3 rounded-xl border border-slate-200 text-sm font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Visit Type</label>
                <select
                  value={newType}
                  onChange={(e) => setNewType(e.target.value as ClinicAppointment['type'])}
                  className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-200 bg-white text-sm"
                >
                  <option value="Follow-up">Follow-up</option>
                  <option value="Baseline Eye Exam">Baseline Eye Exam</option>
                  <option value="IOP Check">IOP Check</option>
                  <option value="Post-Op Check">Post-Op Check</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Notes</label>
                <input
                  type="text"
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="e.g., Repeat IOP + OCT review"
                  className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewModal(false)}
                  className="min-h-[44px] px-4 rounded-xl border border-slate-200 text-sm text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] px-5 rounded-xl bg-clinic-700 text-white text-sm font-semibold"
                >
                  Confirm Schedule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
