import React, { useState } from 'react';
import {
  CheckCircle2,
  Pill,
  Plus,
  Printer,
  Trash2,
  X,
} from 'lucide-react';
import { BranchId, Patient, PrescriptionTemplate } from '../types';
import { CLINIC_BRANCHES, PRESCRIPTION_TEMPLATES } from '../data/mockClinicData';

interface PrescriptionsViewProps {
  activeBranch: BranchId;
  patients: Patient[];
}

interface MedicationDraft {
  id: string;
  medicineName: string;
  sig: string;
  frequency: string;
  duration: string;
  specialInstructions: string;
}

export const PrescriptionsView: React.FC<PrescriptionsViewProps> = ({
  activeBranch,
  patients,
}) => {
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [templates, setTemplates] = useState<PrescriptionTemplate[]>(PRESCRIPTION_TEMPLATES);
  const [activeTemplateId, setActiveTemplateId] = useState<string | null>(null);
  const [medications, setMedications] = useState<MedicationDraft[]>([
    {
      id: 'med-1',
      medicineName: '',
      sig: '',
      frequency: '',
      duration: '',
      specialInstructions: '',
    },
  ]);
  const [additionalNotes, setAdditionalNotes] = useState('');
  const [toast, setToast] = useState<string | null>(null);
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customSummary, setCustomSummary] = useState('');

  const branchName =
    CLINIC_BRANCHES.find((b) => b.id === activeBranch)?.name || 'Valenzuela Clinic';
  const branchPatients = patients.filter((p) => p.branch === activeBranch);

  const applyTemplate = (tpl: PrescriptionTemplate) => {
    setActiveTemplateId(tpl.id);
    setMedications(
      tpl.medications.map((m, idx) => ({
        id: `med-${Date.now()}-${idx}`,
        ...m,
      }))
    );
    setAdditionalNotes(tpl.additionalNotes);
  };

  const addMedication = () => {
    setMedications((prev) => [
      ...prev,
      {
        id: `med-${Date.now()}`,
        medicineName: '',
        sig: '',
        frequency: '',
        duration: '',
        specialInstructions: '',
      },
    ]);
  };

  const updateMed = (id: string, field: keyof MedicationDraft, value: string) => {
    setMedications((prev) =>
      prev.map((m) => (m.id === id ? { ...m, [field]: value } : m))
    );
  };

  const removeMed = (id: string) => {
    setMedications((prev) => (prev.length > 1 ? prev.filter((m) => m.id !== id) : prev));
  };

  const handleSaveRx = () => {
    setToast('Prescription prepared and queued for printing.');
    window.setTimeout(() => setToast(null), 3500);
  };

  const handleCreateCustomTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName.trim()) return;
    const next: PrescriptionTemplate = {
      id: `tpl-${Date.now()}`,
      name: customName.trim(),
      summary: customSummary.trim() || 'Saved clinic regimen',
      accent: 'blue',
      medications: medications.map(({ id: _id, ...rest }) => rest),
      additionalNotes,
    };
    setTemplates((prev) => [...prev, next]);
    setCustomName('');
    setCustomSummary('');
    setShowCustomModal(false);
  };

  const inputClass =
    'w-full min-h-[46px] px-3.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:border-clinic-700 focus:outline-none';

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-clinic-950 tracking-tight">
          Prescription Generator
        </h2>
        <p className="text-sm text-slate-500 mt-0.5">
          {branchName} · Tap any Quick Template on the right to populate common ophthalmic regimens
        </p>
      </div>

      {toast && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm font-medium flex items-center gap-2.5">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: New Prescription Composer */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 space-y-6">
          <div className="pb-4 border-b border-slate-100 flex items-center justify-between gap-4">
            <div>
              <h3 className="text-[16px] font-semibold text-clinic-950">New Prescription</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Standardized clinic Rx sheet · Dra. Kaye (Ophthalmologist)
              </p>
            </div>
            <span className="text-xs font-mono text-slate-400 tabular-nums">Dec 11, 2026</span>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Select Patient
            </label>
            <select
              value={selectedPatientId}
              onChange={(e) => setSelectedPatientId(e.target.value)}
              className={inputClass}
            >
              <option value="">Choose patient from records...</option>
              {branchPatients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.placeholderLabel} · {p.code} ({p.age}y {p.sex})
                </option>
              ))}
            </select>
          </div>

          {/* Medications Stack */}
          <div className="space-y-4">
            {medications.map((med, idx) => (
              <div
                key={med.id}
                className="p-5 rounded-2xl border border-slate-200/90 bg-slate-50/50 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm font-semibold text-clinic-900">
                    <Pill className="w-4 h-4 text-clinic-700" />
                    <span>Medication {idx + 1}</span>
                  </div>
                  {medications.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeMed(med.id)}
                      className="min-h-[36px] px-2.5 rounded-lg text-xs text-slate-500 hover:text-rose-700 hover:bg-rose-50 inline-flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1.5">
                      Medicine Name
                    </label>
                    <input
                      type="text"
                      value={med.medicineName}
                      onChange={(e) => updateMed(med.id, 'medicineName', e.target.value)}
                      placeholder="e.g., Artificial Tears"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1.5">
                      Sig: (Ensigna)
                    </label>
                    <input
                      type="text"
                      value={med.sig}
                      onChange={(e) => updateMed(med.id, 'sig', e.target.value)}
                      placeholder="e.g., Instill 1 drop in both eyes 4 times daily"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1.5">
                      Frequency
                    </label>
                    <select
                      value={med.frequency}
                      onChange={(e) => updateMed(med.id, 'frequency', e.target.value)}
                      className={inputClass}
                    >
                      <option value="">Select frequency</option>
                      <option value="Once nightly (HS)">Once nightly (HS)</option>
                      <option value="Once daily (OD)">Once daily (OD)</option>
                      <option value="2x daily (BID)">2x daily (BID)</option>
                      <option value="3x daily (TID)">3x daily (TID)</option>
                      <option value="4x daily (QID)">4x daily (QID)</option>
                      <option value="Every 2 hours">Every 2 hours</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1.5">
                      Duration
                    </label>
                    <input
                      type="text"
                      value={med.duration}
                      onChange={(e) => updateMed(med.id, 'duration', e.target.value)}
                      placeholder="e.g., 7 days"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">
                    Special Instructions
                  </label>
                  <textarea
                    rows={2}
                    value={med.specialInstructions}
                    onChange={(e) => updateMed(med.id, 'specialInstructions', e.target.value)}
                    placeholder="Special instructions for this medication..."
                    className="w-full p-3.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:border-clinic-700 focus:outline-none"
                  />
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={addMedication}
              className="w-full min-h-[48px] rounded-xl border border-dashed border-clinic-300 hover:border-clinic-600 hover:bg-clinic-50/50 text-clinic-800 text-sm font-semibold inline-flex items-center justify-center gap-2 clinical-transition"
            >
              <Plus className="w-4 h-4" />
              <span>Add Another Medication</span>
            </button>
          </div>

          {/* Additional Notes */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Additional Notes &amp; Instructions
            </label>
            <textarea
              rows={3}
              value={additionalNotes}
              onChange={(e) => setAdditionalNotes(e.target.value)}
              placeholder="Follow-up reminders, eye hygiene, warning signs..."
              className="w-full p-3.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:border-clinic-700 focus:outline-none"
            />
          </div>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleSaveRx}
              className="min-h-[50px] px-6 rounded-xl bg-clinic-700 hover:bg-clinic-800 text-white text-sm font-semibold inline-flex items-center gap-2 shadow-sm shadow-clinic-900/15"
            >
              <Printer className="w-4 h-4" />
              <span>Save &amp; Print Prescription</span>
            </button>
          </div>
        </div>

        {/* Right: Calm Quick Templates Panel (No rainbow borders) */}
        <aside className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/80 p-5 space-y-3.5">
          <div>
            <h3 className="text-[15.5px] font-semibold text-clinic-950">Quick Templates</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              One tap fills medications and instructions
            </p>
          </div>

          <div className="space-y-2.5">
            {templates.map((tpl) => {
              const selected = activeTemplateId === tpl.id;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => applyTemplate(tpl)}
                  className={`w-full text-left p-4 rounded-xl border min-h-[68px] clinical-transition ${
                    selected
                      ? 'border-clinic-700 bg-clinic-50/80'
                      : 'border-slate-200/80 bg-white hover:border-clinic-300 hover:bg-slate-50/70'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[14px] font-semibold text-clinic-950">{tpl.name}</span>
                    {selected && (
                      <span className="text-[11.5px] font-medium text-clinic-700">Applied</span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-1">{tpl.summary}</p>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setShowCustomModal(true)}
            className="w-full min-h-[46px] rounded-xl border border-dashed border-slate-300 hover:border-clinic-600 text-slate-700 hover:text-clinic-800 text-sm font-medium inline-flex items-center justify-center gap-2 clinical-transition"
          >
            <Plus className="w-4 h-4" />
            <span>Add Custom Template</span>
          </button>
        </aside>
      </div>

      {/* Custom Template Modal */}
      {showCustomModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-[2px]">
          <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-xl p-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-semibold text-clinic-950">Save Custom Template</h3>
              <button
                type="button"
                onClick={() => setShowCustomModal(false)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateCustomTemplate} className="mt-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Template Name *
                </label>
                <input
                  type="text"
                  required
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder="e.g., Post-Pterygium Regimen"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Short Summary
                </label>
                <input
                  type="text"
                  value={customSummary}
                  onChange={(e) => setCustomSummary(e.target.value)}
                  placeholder="e.g., Steroid taper + preservative-free tears"
                  className={inputClass}
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCustomModal(false)}
                  className="min-h-[44px] px-4 rounded-xl border border-slate-200 text-sm text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] px-5 rounded-xl bg-clinic-700 text-white text-sm font-semibold"
                >
                  Save Template
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
