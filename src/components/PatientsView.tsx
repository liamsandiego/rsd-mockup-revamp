import React, { useMemo, useState } from 'react';
import {
  ChevronRight,
  Edit3,
  MoreHorizontal,
  Plus,
  Search,
  Stethoscope,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import { BranchId, Patient } from '../types';
import { CLINIC_BRANCHES } from '../data/mockClinicData';

interface PatientsViewProps {
  activeBranch: BranchId;
  patients: Patient[];
  onSelectPatient: (patient: Patient) => void;
  onStartConsultation: (patientId: string) => void;
  onAddPatient: (patient: Patient) => void;
  onDeletePatient: (patientId: string) => void;
}

export const PatientsView: React.FC<PatientsViewProps> = ({
  activeBranch,
  patients,
  onSelectPatient,
  onStartConsultation,
  onAddPatient,
  onDeletePatient,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Active' | 'Follow-up Due'>('All');
  const [sortBy, setSortBy] = useState<'recent' | 'age' | 'records'>('recent');
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // New patient form state (uses placeholder-safe naming)
  const [newLabel, setNewLabel] = useState('');
  const [newAge, setNewAge] = useState('');
  const [newSex, setNewSex] = useState<'Female' | 'Male'>('Female');
  const [newContact, setNewContact] = useState('');

  const branchName = CLINIC_BRANCHES.find((b) => b.id === activeBranch)?.name || 'Valenzuela Clinic';

  const filteredPatients = useMemo(() => {
    const query = search.trim().toLowerCase();
    return patients
      .filter((p) => p.branch === activeBranch)
      .filter((p) => (statusFilter === 'All' ? true : p.status === statusFilter))
      .filter((p) => {
        if (!query) return true;
        return (
          p.placeholderLabel.toLowerCase().includes(query) ||
          p.code.toLowerCase().includes(query) ||
          p.contactPlaceholder.toLowerCase().includes(query) ||
          p.records.some((r) => r.summary.toLowerCase().includes(query))
        );
      })
      .sort((a, b) => {
        if (sortBy === 'age') return b.age - a.age;
        if (sortBy === 'records') return b.records.length - a.records.length;
        return 0;
      });
  }, [patients, activeBranch, statusFilter, search, sortBy]);

  const handleCreatePatient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLabel.trim() || !newAge) return;

    const nextNum = 48 + patients.length;
    const code = `PT-2026-0${nextNum}`;
    const created: Patient = {
      id: `pt-${Date.now()}`,
      code,
      placeholderLabel: newLabel.trim(),
      initials: `P${String.fromCharCode(65 + (patients.length % 26))}`,
      age: Number(newAge),
      sex: newSex,
      dateOfBirth: '1980-01-01',
      contactPlaceholder: newContact.trim() || '[Contact Redacted]',
      occupationPlaceholder: '[Occupation Placeholder]',
      addressPlaceholder: `${branchName} [Address Redacted]`,
      branch: activeBranch,
      dateRegistered: '2026-12-11',
      lastVisit: 'Dec 11, 2026 · Just registered',
      status: 'Active',
      conditions: ['None'],
      medications: 'None',
      allergies: 'None reported',
      eyeHistory: 'Newly registered patient record.',
      records: [],
    };
    onAddPatient(created);
    setNewLabel('');
    setNewAge('');
    setNewContact('');
    setShowAddModal(false);
    onSelectPatient(created);
  };

  return (
    <div className="space-y-5">
      {/* Page Header & Primary Action */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-clinic-950 tracking-tight">
            Patient Management
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            {branchName} · {filteredPatients.length} patient record
            {filteredPatients.length === 1 ? '' : 's'} shown · Personal identifiers kept as placeholders
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="min-h-[48px] px-5 rounded-xl bg-clinic-700 hover:bg-clinic-800 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-sm shadow-clinic-900/10 clinical-transition whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Patient</span>
        </button>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by record ID, placeholder label, or diagnosis..."
            className="w-full min-h-[46px] pl-10 pr-4 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white text-[14.5px] text-slate-900 focus:border-clinic-700 focus:ring-2 focus:ring-clinic-700/15 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Interactive Segmented Status Filter */}
          <div className="flex items-center p-1 bg-slate-100 rounded-xl">
            {(['All', 'Active', 'Follow-up Due'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`min-h-[38px] px-3.5 rounded-lg text-[13px] font-medium whitespace-nowrap clinical-transition ${
                  statusFilter === status
                    ? 'bg-white text-clinic-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          <select
            aria-label="Sort patients"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'recent' | 'age' | 'records')}
            className="min-h-[46px] px-3.5 rounded-xl border border-slate-200 bg-white text-[13.5px] text-slate-700 font-medium focus:border-clinic-700 focus:outline-none"
          >
            <option value="recent">Last Visit (Newest)</option>
            <option value="records">Most Records</option>
            <option value="age">Age (Oldest)</option>
          </select>
        </div>
      </div>

      {/* Patient Records Table / Tablet Cards */}
      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
        {filteredPatients.length === 0 ? (
          <div className="p-12 text-center">
            <UserPlus className="w-9 h-9 text-slate-300 mx-auto mb-3" />
            <p className="text-[15px] font-semibold text-slate-800">No matching patient records</p>
            <p className="text-sm text-slate-500 mt-1">
              Try adjusting your search query or register a new patient record for {branchName}.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200/80 bg-slate-50/80 text-[12.5px] font-semibold text-slate-500">
                  <th className="py-3.5 pl-6 pr-4">Patient Record</th>
                  <th className="py-3.5 px-4 hidden sm:table-cell">Age / Sex</th>
                  <th className="py-3.5 px-4 hidden md:table-cell">Last Visit</th>
                  <th className="py-3.5 px-4 hidden lg:table-cell">Records &amp; Status</th>
                  <th className="py-3.5 pl-4 pr-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredPatients.map((patient) => (
                  <tr
                    key={patient.id}
                    onClick={() => onSelectPatient(patient)}
                    className="hover:bg-clinic-50/40 cursor-pointer clinical-transition group"
                  >
                    <td className="py-4 pl-6 pr-4">
                      <div className="flex items-center gap-3.5">
                        <div className="w-10 h-10 rounded-xl bg-clinic-50 border border-clinic-100 text-clinic-800 font-semibold text-xs flex items-center justify-center shrink-0">
                          {patient.initials}
                        </div>
                        <div className="min-w-0">
                          <div className="text-[15px] font-semibold text-slate-900 group-hover:text-clinic-800 truncate">
                            {patient.placeholderLabel}
                          </div>
                          <div className="text-[12.5px] text-slate-500 flex flex-wrap items-center gap-1.5 mt-0.5">
                            <span className="font-mono tabular-nums">{patient.code}</span>
                            <span aria-hidden="true">·</span>
                            <span className="truncate">{patient.contactPlaceholder}</span>
                          </div>
                          <div className="sm:hidden text-[12px] text-slate-500 mt-1">
                            {patient.age} yrs · {patient.sex} · {patient.records.length}{' '}
                            {patient.records.length === 1 ? 'record' : 'records'}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-4 hidden sm:table-cell whitespace-nowrap">
                      <div className="text-[14px] text-slate-800 font-mono tabular-nums">
                        {patient.age} yrs
                      </div>
                      <div className="text-[12.5px] text-slate-500">{patient.sex}</div>
                    </td>

                    <td className="py-4 px-4 hidden md:table-cell whitespace-nowrap">
                      <div className="text-[13.5px] text-slate-700 font-mono tabular-nums">
                        {patient.lastVisit}
                      </div>
                      {patient.records[0] && (
                        <div className="text-[12.5px] text-slate-500 truncate max-w-[230px] mt-0.5">
                          {patient.records[0].summary}
                        </div>
                      )}
                    </td>

                    <td className="py-4 px-4 hidden lg:table-cell whitespace-nowrap">
                      <div className="text-[13.5px] text-slate-700 tabular-nums">
                        {patient.records.length}{' '}
                        {patient.records.length === 1 ? 'record' : 'records'}
                        <span className="mx-2 text-slate-300" aria-hidden="true">
                          ·
                        </span>
                        <span
                          className={
                            patient.status === 'Follow-up Due'
                              ? 'text-amber-700 font-medium'
                              : 'text-emerald-700 font-medium'
                          }
                        >
                          {patient.status}
                        </span>
                      </div>
                    </td>

                    <td
                      className="py-3.5 pl-4 pr-6 text-right whitespace-nowrap"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="inline-flex items-center justify-end gap-2 relative">
                        <button
                          type="button"
                          onClick={() => onSelectPatient(patient)}
                          className="min-h-[44px] px-4 rounded-xl bg-clinic-50 hover:bg-clinic-100 text-clinic-800 text-[13.5px] font-semibold inline-flex items-center gap-1.5 clinical-transition"
                        >
                          <span>View Chart</span>
                          <ChevronRight className="w-4 h-4" />
                        </button>

                        {/* Safe Overflow Menu — prevents accidental Delete taps on tablets */}
                        <button
                          type="button"
                          onClick={() =>
                            setOpenMenuId((id) => (id === patient.id ? null : patient.id))
                          }
                          aria-label="More patient actions"
                          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200/80 text-slate-500 hover:text-slate-800 hover:bg-slate-50"
                        >
                          <MoreHorizontal className="w-4 h-4" />
                        </button>

                        {openMenuId === patient.id && (
                          <>
                            <div
                              className="fixed inset-0 z-10"
                              onClick={() => setOpenMenuId(null)}
                            />
                            <div className="absolute right-0 top-12 w-52 rounded-2xl bg-white border border-slate-200 shadow-lg shadow-slate-900/8 p-1.5 z-20 text-left">
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMenuId(null);
                                  onStartConsultation(patient.id);
                                }}
                                className="w-full min-h-[44px] px-3 rounded-xl text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2.5"
                              >
                                <Stethoscope className="w-4 h-4 text-clinic-700" />
                                <span>New Consultation</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMenuId(null);
                                  onSelectPatient(patient);
                                }}
                                className="w-full min-h-[44px] px-3 rounded-xl text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2.5"
                              >
                                <Edit3 className="w-4 h-4 text-slate-400" />
                                <span>Edit Patient Info</span>
                              </button>
                              <div className="my-1 border-t border-slate-100" />
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMenuId(null);
                                  setConfirmDeleteId(patient.id);
                                }}
                                className="w-full min-h-[44px] px-3 rounded-xl text-sm text-rose-700 hover:bg-rose-50 flex items-center gap-2.5"
                              >
                                <Trash2 className="w-4 h-4 text-rose-600" />
                                <span>Archive / Delete</span>
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add New Patient Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-[2px]">
          <div className="w-full max-w-lg bg-white rounded-3xl border border-slate-200 shadow-xl p-6 sm:p-7">
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-semibold text-clinic-950">Register New Patient</h3>
                <p className="text-xs text-slate-500 mt-0.5">Branch: {branchName}</p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                aria-label="Close modal"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreatePatient} className="mt-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Patient Label / Name *
                </label>
                <input
                  type="text"
                  required
                  value={newLabel}
                  onChange={(e) => setNewLabel(e.target.value)}
                  placeholder="e.g., Patient Record H (Redacted)"
                  className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-200 text-sm focus:border-clinic-700 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Age *</label>
                  <input
                    type="number"
                    required
                    min={0}
                    max={120}
                    value={newAge}
                    onChange={(e) => setNewAge(e.target.value)}
                    placeholder="e.g., 52"
                    className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-200 text-sm focus:border-clinic-700 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Sex *</label>
                  <select
                    value={newSex}
                    onChange={(e) => setNewSex(e.target.value as 'Female' | 'Male')}
                    className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-200 text-sm bg-white focus:border-clinic-700 focus:outline-none"
                  >
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Contact Number (Placeholder)
                </label>
                <input
                  type="text"
                  value={newContact}
                  onChange={(e) => setNewContact(e.target.value)}
                  placeholder="[Contact Redacted · •••• 0000]"
                  className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-200 text-sm focus:border-clinic-700 focus:outline-none"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="min-h-[46px] px-5 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[46px] px-5 rounded-xl bg-clinic-700 hover:bg-clinic-800 text-white text-sm font-semibold"
                >
                  Create Patient Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirm Delete Modal (Replaces risky inline red Delete button) */}
      {confirmDeleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-[2px]">
          <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-xl p-6">
            <h3 className="text-lg font-semibold text-slate-900">Remove Patient Record?</h3>
            <p className="text-sm text-slate-600 mt-2">
              This removes the placeholder patient entry from the current prototype session. Destructive actions require confirmation so accidental tablet taps never delete medical records.
            </p>
            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmDeleteId(null)}
                className="min-h-[44px] px-4 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Keep Record
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeletePatient(confirmDeleteId);
                  setConfirmDeleteId(null);
                }}
                className="min-h-[44px] px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold"
              >
                Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
