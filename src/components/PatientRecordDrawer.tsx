import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  Check,
  ChevronDown,
  ChevronUp,
  Edit3,
  FilePlus2,
  Info,
  Mic,
  X,
} from 'lucide-react';
import { MedicalRecordEntry, Patient } from '../types';
import { CLINIC_BRANCHES } from '../data/mockClinicData';
import { getIopClinicalTone } from './OpticalMotifs';

interface PatientRecordDrawerProps {
  patient: Patient | null;
  onClose: () => void;
  onStartConsultation: (patientId: string, autoRecord?: boolean) => void;
  onAddAddendum: (patientId: string, entry: MedicalRecordEntry) => void;
  onUpdatePatient: (patient: Patient) => void;
}

export const PatientRecordDrawer: React.FC<PatientRecordDrawerProps> = ({
  patient,
  onClose,
  onStartConsultation,
  onAddAddendum,
  onUpdatePatient,
}) => {
  const [expandedId, setExpandedId] = useState<string | null>(
    patient?.records[0]?.id || null
  );
  const [showAddendumBox, setShowAddendumBox] = useState(false);
  const [addendumNote, setAddendumNote] = useState('');
  const [editingInfo, setEditingInfo] = useState(false);
  const [editAge, setEditAge] = useState('');
  const [editContact, setEditContact] = useState('');
  const [editAllergies, setEditAllergies] = useState('');

  useEffect(() => {
    setExpandedId(patient?.records[0]?.id || null);
    setShowAddendumBox(false);
    setEditingInfo(false);
    setAddendumNote('');
  }, [patient?.id]);

  if (!patient) return null;

  const branchName =
    CLINIC_BRANCHES.find((b) => b.id === patient.branch)?.name || 'Valenzuela Clinic';

  const startEdit = () => {
    setEditAge(String(patient.age));
    setEditContact(patient.contactPlaceholder);
    setEditAllergies(patient.allergies);
    setEditingInfo(true);
  };

  const saveEdit = () => {
    onUpdatePatient({
      ...patient,
      age: Number(editAge) || patient.age,
      contactPlaceholder: editContact.trim() || patient.contactPlaceholder,
      allergies: editAllergies.trim() || 'None reported',
    });
    setEditingInfo(false);
  };

  const submitAddendum = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addendumNote.trim()) return;

    const newEntry: MedicalRecordEntry = {
      id: `add-${Date.now()}`,
      date: 'Dec 11, 2026',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type: 'Addendum',
      format: 'SOAP',
      doctor: 'Maria Carmela San Diego',
      branch: patient.branch,
      summary: 'Timestamped clinical addendum',
      isNew: true,
      soap: {
        subjective: addendumNote.trim(),
        objective: 'See original consultation record.',
        assessment: 'Appended clarification / amendment.',
      },
    };
    onAddAddendum(patient.id, newEntry);
    setExpandedId(newEntry.id);
    setAddendumNote('');
    setShowAddendumBox(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#061226]/45 backdrop-blur-[3px]"
        onClick={onClose}
      />

      {/* Slide-over Clinical Drawer */}
      <motion.div
        initial={{ x: 28, opacity: 0.92 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        role="dialog"
        aria-modal="true"
        aria-label="Patient Record Details"
        className="relative z-10 w-full max-w-2xl bg-[#F8FAFD] h-full shadow-2xl border-l border-slate-200 flex flex-col"
      >
        {/* Deep Navy Drawer Header */}
        <div className="px-6 py-5 bg-gradient-to-r from-[#081A38] to-[#11336E] text-white flex items-start justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-blue-200/85">
              <span className="font-mono tabular-nums text-sky-300 font-semibold">
                {patient.code}
              </span>
              <span aria-hidden="true">·</span>
              <span>{branchName}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {patient.records.length}{' '}
                {patient.records.length === 1 ? 'record' : 'records'}
              </span>
            </div>
            <h2 className="text-xl font-semibold text-white tracking-tight mt-1 truncate">
              {patient.placeholderLabel}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close patient record"
            className="min-h-[42px] min-w-[42px] -mr-2 flex items-center justify-center rounded-xl text-blue-200 hover:text-white hover:bg-white/10 clinical-transition shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-7">
          {/* Patient Summary Grid */}
          <section>
            <div className="flex items-center justify-between mb-3.5">
              <h3 className="text-[14px] font-semibold text-clinic-950">Patient Information</h3>
              {!editingInfo ? (
                <button
                  type="button"
                  onClick={startEdit}
                  className="min-h-[40px] px-3 rounded-xl text-[13px] font-medium text-clinic-700 hover:bg-clinic-50 inline-flex items-center gap-1.5 clinical-transition"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit Info</span>
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingInfo(false)}
                    className="min-h-[38px] px-3 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={saveEdit}
                    className="min-h-[38px] px-3.5 rounded-lg bg-clinic-700 text-white text-xs font-semibold inline-flex items-center gap-1"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Save</span>
                  </button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-4 py-4 border-y border-slate-200/75">
              <div>
                <div className="text-[12px] text-slate-400">Age / Sex</div>
                {editingInfo ? (
                  <input
                    type="number"
                    value={editAge}
                    onChange={(e) => setEditAge(e.target.value)}
                    className="mt-1 w-24 min-h-[38px] px-2.5 rounded-lg border border-slate-300 text-sm"
                  />
                ) : (
                  <div className="text-[14.5px] font-medium text-slate-900 mt-0.5 tabular-nums">
                    {patient.age} yrs · {patient.sex}
                  </div>
                )}
              </div>

              <div>
                <div className="text-[12px] text-slate-400">Contact</div>
                {editingInfo ? (
                  <input
                    type="text"
                    value={editContact}
                    onChange={(e) => setEditContact(e.target.value)}
                    className="mt-1 w-full min-h-[38px] px-2.5 rounded-lg border border-slate-300 text-sm"
                  />
                ) : (
                  <div className="text-[14px] font-medium text-slate-800 mt-0.5 truncate">
                    {patient.contactPlaceholder}
                  </div>
                )}
              </div>

              <div>
                <div className="text-[12px] text-slate-400">Date Registered</div>
                <div className="text-[14px] font-medium text-slate-800 mt-0.5 font-mono tabular-nums">
                  {patient.dateRegistered}
                </div>
              </div>

              <div>
                <div className="text-[12px] text-slate-400">Last Visit</div>
                <div className="text-[14px] font-medium text-slate-800 mt-0.5 font-mono tabular-nums">
                  {patient.lastVisit}
                </div>
              </div>

              <div>
                <div className="text-[12px] text-slate-400">Systemic History</div>
                <div className="text-[14px] font-medium text-slate-800 mt-0.5">
                  {patient.conditions.join(', ') || 'None'}
                </div>
              </div>

              <div>
                <div className="text-[12px] text-slate-400">Allergies</div>
                {editingInfo ? (
                  <input
                    type="text"
                    value={editAllergies}
                    onChange={(e) => setEditAllergies(e.target.value)}
                    className="mt-1 w-full min-h-[38px] px-2.5 rounded-lg border border-slate-300 text-sm"
                  />
                ) : (
                  <div className="text-[14px] font-medium text-slate-800 mt-0.5">
                    {patient.allergies}
                  </div>
                )}
              </div>
            </div>

            {patient.eyeHistory && (
              <div className="mt-3.5 text-[13.5px] text-slate-600">
                <span className="font-medium text-slate-800">Ocular History: </span>
                {patient.eyeHistory}
              </div>
            )}
          </section>

          {/* Medical Record History */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-[15px] font-semibold text-clinic-950">
                  Medical Record History
                </h3>
                <p className="text-xs text-slate-500">Newest first · Immutable clinical timeline</p>
              </div>

              <button
                type="button"
                onClick={() => setShowAddendumBox((v) => !v)}
                className="min-h-[44px] px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-[13.5px] font-medium inline-flex items-center gap-2 clinical-transition"
              >
                <FilePlus2 className="w-4 h-4 text-clinic-700" />
                <span>Add Addendum</span>
              </button>
            </div>

            {/* Inline Addendum Form */}
            {showAddendumBox && (
              <form
                onSubmit={submitAddendum}
                className="p-4 rounded-2xl bg-clinic-50/60 border border-clinic-100 space-y-3"
              >
                <label className="block text-[13px] font-semibold text-clinic-950">
                  New Timestamped Addendum / Correction
                </label>
                <textarea
                  rows={3}
                  value={addendumNote}
                  onChange={(e) => setAddendumNote(e.target.value)}
                  placeholder="Enter clarification, updated IOP reading, or follow-up amendment..."
                  className="w-full p-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:border-clinic-700 focus:outline-none"
                  required
                />
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddendumBox(false)}
                    className="min-h-[40px] px-4 rounded-xl text-sm text-slate-600 hover:bg-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="min-h-[40px] px-4 rounded-xl bg-clinic-700 hover:bg-clinic-800 text-white text-sm font-semibold"
                  >
                    Append Entry
                  </button>
                </div>
              </form>
            )}

            {/* Timeline Entries */}
            {patient.records.length === 0 ? (
              <div className="py-10 text-center rounded-2xl border border-dashed border-slate-200">
                <p className="text-sm font-medium text-slate-700">No consultation entries yet</p>
                <p className="text-xs text-slate-500 mt-1">
                  Start a consultation below to record this patient&apos;s first visit.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {patient.records.map((entry) => {
                  const isOpen = expandedId === entry.id;
                  return (
                    <div
                      key={entry.id}
                      className="rounded-2xl border border-slate-200/90 bg-white overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => setExpandedId(isOpen ? null : entry.id)}
                        className="w-full text-left px-5 py-4 min-h-[64px] hover:bg-slate-50/70 flex items-center justify-between gap-4 clinical-transition"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2 text-[13px]">
                            <span className="font-semibold text-clinic-950 font-mono tabular-nums">
                              {entry.date} · {entry.time}
                            </span>
                            <span className="text-slate-300" aria-hidden="true">
                              ·
                            </span>
                            <span className="font-medium text-clinic-700">
                              {entry.type} ({entry.format})
                            </span>
                            {entry.isNew && (
                              <>
                                <span className="text-slate-300" aria-hidden="true">
                                  ·
                                </span>
                                <span className="text-emerald-700 font-medium">Latest</span>
                              </>
                            )}
                          </div>
                          <div className="text-[14px] text-slate-700 mt-1 truncate">
                            {entry.summary}
                          </div>
                        </div>

                        {isOpen ? (
                          <ChevronUp className="w-5 h-5 text-slate-400 shrink-0" />
                        ) : (
                          <ChevronDown className="w-5 h-5 text-slate-400 shrink-0" />
                        )}
                      </button>

                      {isOpen && (
                        <div className="px-5 pb-5 pt-2 border-t border-slate-100 space-y-4">
                          {entry.soap && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              <div className="p-3.5 rounded-xl bg-slate-50/90">
                                <div className="text-[12px] font-semibold text-clinic-800 mb-1.5">
                                  Subjective
                                </div>
                                <p className="text-[13.5px] text-slate-800 whitespace-pre-line leading-relaxed">
                                  {entry.soap.subjective}
                                </p>
                              </div>
                              <div className="p-3.5 rounded-xl bg-slate-50/90">
                                <div className="text-[12px] font-semibold text-clinic-800 mb-1.5">
                                  Objective (VA / IOP / Exam)
                                </div>
                                <p className="text-[13px] font-mono tabular-nums text-slate-800 whitespace-pre-line leading-relaxed">
                                  {entry.soap.objective}
                                </p>
                              </div>
                              <div className="p-3.5 rounded-xl bg-slate-50/90 sm:col-span-2">
                                <div className="text-[12px] font-semibold text-clinic-800 mb-1.5">
                                  Assessment
                                </div>
                                <p className="text-[13.5px] text-slate-800 leading-relaxed">
                                  {entry.soap.assessment}
                                </p>
                              </div>
                              {(entry.soap.plan || entry.soap.followUp) && (
                                <div className="p-3.5 rounded-xl bg-slate-50/90 sm:col-span-2 space-y-1.5">
                                  <div className="text-[12px] font-semibold text-clinic-800">
                                    Management &amp; Follow-up
                                  </div>
                                  {entry.soap.plan && (
                                    <p className="text-[13.5px] text-slate-800 leading-relaxed">
                                      {entry.soap.plan}
                                    </p>
                                  )}
                                  {entry.soap.followUp && (
                                    <p className="text-[13px] text-clinic-800 font-medium">
                                      Follow-up: {entry.soap.followUp}
                                    </p>
                                  )}
                                </div>
                              )}
                            </div>
                          )}

                          {entry.baseline && (
                            <div className="space-y-3.5 text-[13.5px]">
                              <div className="p-3.5 rounded-xl bg-slate-50/90">
                                <div className="text-[12px] font-semibold text-clinic-800 mb-1">
                                  Chief Complaint
                                </div>
                                <p className="text-slate-800">{entry.baseline.chiefComplaint}</p>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div className="p-3.5 rounded-xl bg-od-50/75 border border-od-100">
                                  <div className="text-[12px] font-bold font-mono text-od-700 mb-1.5">
                                    OD · Right Eye
                                  </div>
                                  <div className="font-mono tabular-nums text-[13px] space-y-1 text-clinic-950">
                                    <div>
                                      VA: {entry.baseline.vaUnaidedOD} (PH {entry.baseline.vaPinholeOD})
                                    </div>
                                    <div
                                      className={`font-semibold inline-flex items-center gap-1 ${
                                        getIopClinicalTone(entry.baseline.iopOD).textClass
                                      }`}
                                    >
                                      {getIopClinicalTone(entry.baseline.iopOD).level ===
                                        'critical' && <AlertTriangle className="w-3.5 h-3.5" />}
                                      IOP: {entry.baseline.iopOD} mmHg ({entry.baseline.iopTime})
                                    </div>
                                  </div>
                                </div>

                                <div className="p-3.5 rounded-xl bg-os-50/75 border border-os-100">
                                  <div className="text-[12px] font-bold font-mono text-os-700 mb-1.5">
                                    OS · Left Eye
                                  </div>
                                  <div className="font-mono tabular-nums text-[13px] space-y-1 text-clinic-950">
                                    <div>
                                      VA: {entry.baseline.vaUnaidedOS} (PH {entry.baseline.vaPinholeOS})
                                    </div>
                                    <div
                                      className={`font-semibold inline-flex items-center gap-1 ${
                                        getIopClinicalTone(entry.baseline.iopOS).textClass
                                      }`}
                                    >
                                      {getIopClinicalTone(entry.baseline.iopOS).level ===
                                        'critical' && <AlertTriangle className="w-3.5 h-3.5" />}
                                      IOP: {entry.baseline.iopOS} mmHg ({entry.baseline.iopTime})
                                    </div>
                                  </div>
                                </div>
                              </div>

                              <div className="p-3.5 rounded-xl bg-slate-50/90 space-y-1">
                                <div className="text-[12px] font-semibold text-clinic-800">
                                  Slit Lamp &amp; Posterior Segment
                                </div>
                                <div className="text-slate-700">
                                  Lens: {entry.baseline.slitLamp.lens} · Cornea:{' '}
                                  {entry.baseline.slitLamp.cornea}
                                </div>
                                <div className="text-slate-700">
                                  Optic Disc: {entry.baseline.posteriorSegment.opticDisc} · C/D:{' '}
                                  {entry.baseline.posteriorSegment.cdRatio}
                                </div>
                              </div>

                              <div className="p-3.5 rounded-xl bg-slate-50/90 space-y-1.5">
                                <div className="text-[12px] font-semibold text-clinic-800">
                                  Diagnosis &amp; Management
                                </div>
                                <p className="font-medium text-slate-900">
                                  {entry.baseline.diagnosis}
                                </p>
                                <p className="text-slate-700">{entry.baseline.management}</p>
                                <p className="text-clinic-800 font-medium text-[13px]">
                                  Follow-up: {entry.baseline.followUp}
                                </p>
                              </div>
                            </div>
                          )}

                          <div className="text-[12px] text-slate-400 pt-1">
                            Attending Physician: {entry.doctor}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Legal Append-Only Notice (Clean hairline container, no thick left bar) */}
            <div className="p-4 rounded-2xl border border-amber-200/80 bg-amber-50/50 flex items-start gap-3">
              <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <p className="text-[12.5px] text-amber-950/85 leading-relaxed">
                <span className="font-semibold">Append-Only Medical Records:</span> Past clinical entries cannot be edited. Use <span className="font-medium">Add Addendum</span> above to attach a timestamped amendment.
              </p>
            </div>
          </section>
        </div>

        {/* Sticky Bottom Action Bar */}
        <div className="px-6 py-4 border-t border-slate-200/80 bg-white flex items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[48px] px-5 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Close
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onStartConsultation(patient.id, true);
            }}
            className="min-h-[48px] px-5 rounded-xl bg-clinic-700 hover:bg-clinic-800 text-white text-sm font-semibold inline-flex items-center gap-2 shadow-sm shadow-clinic-900/15 clinical-transition"
          >
            <Mic className="w-4 h-4" />
            <span>New Voice Consultation</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};
