import React, { useState } from 'react';
import {
  Bell,
  Building2,
  Camera,
  CheckCircle2,
  Lock,
  Send,
  Shield,
  Sparkles,
  Upload,
  User,
} from 'lucide-react';
import { BranchId, ClinicBranch } from '../types';
import { CLINIC_BRANCHES } from '../data/mockClinicData';

/* -------------------------------------------------------------------------- */
/* 1. AI Assistant (Subdued, System Prompt Bug Fixed)                         */
/* -------------------------------------------------------------------------- */

export const AIAssistantView: React.FC = () => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<{ role: 'assistant' | 'user'; text: string }[]>([
    {
      role: 'assistant',
      text: 'Hello Dra. Kaye. This secondary clinical reference tool can help format differential checklists, review ophthalmic drop schedules, or summarize patient instructions. It never modifies saved charts automatically.',
    },
  ]);

  const quickPrompts = [
    'Taper schedule for post-cataract Prednisolone Acetate 1%',
    'First-line workup checklist for IOP > 30 mmHg',
    'Patient-friendly dry eye warm compress instructions',
  ];

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setInput('');
    setMessages((prev) => [
      ...prev,
      { role: 'user', text: trimmed },
      {
        role: 'assistant',
        text: `Reference summary for "${trimmed}": Confirm baseline ocular findings, document slit-lamp and IOP readings before adjusting therapy, and verify patient allergy history prior to issuing prescriptions.`,
      },
    ]);
  };

  return (
    <div className="max-w-4xl space-y-5">
      <div>
        <h2 className="text-2xl font-semibold text-clinic-950 tracking-tight">AI Assistant</h2>
        <p className="text-sm text-slate-500 mt-0.5">
          Optional clinical reference tool · Kept lightweight so charting remains your primary workspace
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden flex flex-col min-h-[520px]">
        <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
            <Sparkles className="w-4 h-4 text-slate-400" />
            <span>Ophthalmology Clinical Reference</span>
          </div>
          <span className="text-xs text-slate-400">Drafts only · Never alters charts</span>
        </div>

        <div className="flex-1 p-5 space-y-4 overflow-y-auto">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`max-w-[82%] p-4 rounded-2xl text-[14.5px] leading-relaxed ${
                m.role === 'user'
                  ? 'ml-auto bg-clinic-700 text-white'
                  : 'bg-slate-50 border border-slate-200/70 text-slate-800'
              }`}
            >
              {m.text}
            </div>
          ))}

          {messages.length === 1 && (
            <div className="pt-2 space-y-2">
              <div className="text-xs font-medium text-slate-400">Quick Reference Prompts</div>
              <div className="flex flex-wrap gap-2">
                {quickPrompts.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => sendMessage(p)}
                    className="min-h-[42px] px-3.5 rounded-xl border border-slate-200 bg-white hover:bg-clinic-50 hover:border-clinic-200 text-xs font-medium text-slate-700 text-left clinical-transition"
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="p-4 border-t border-slate-200/80 bg-slate-50/50 flex items-center gap-2.5"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a clinical reference question..."
            className="flex-1 min-h-[48px] px-4 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:border-clinic-700 focus:outline-none"
          />
          <button
            type="submit"
            className="min-h-[48px] px-5 rounded-xl bg-clinic-700 hover:bg-clinic-800 text-white text-sm font-semibold inline-flex items-center gap-2"
          >
            <Send className="w-4 h-4" />
            <span>Send</span>
          </button>
        </form>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. Account Settings (Profile, Security, Notifications, Privacy)            */
/* -------------------------------------------------------------------------- */

export const AccountSettingsView: React.FC = () => {
  const [tab, setTab] = useState<'profile' | 'security' | 'notifications' | 'privacy'>('profile');
  const [saved, setSaved] = useState(false);

  const [firstName, setFirstName] = useState('Maria');
  const [lastName, setLastName] = useState('Carmela San Diego');
  const [username, setUsername] = useState('Dra. Kaye');
  const [email, setEmail] = useState('[email redacted]');
  const [phone, setPhone] = useState('');
  const [specialization, setSpecialization] = useState('Ophthalmology');
  const [license, setLicense] = useState('[PRC License Placeholder]');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    window.setTimeout(() => setSaved(false), 3000);
  };

  const tabs = [
    { id: 'profile' as const, label: 'Profile', icon: User },
    { id: 'security' as const, label: 'Security', icon: Lock },
    { id: 'notifications' as const, label: 'Notifications', icon: Bell },
    { id: 'privacy' as const, label: 'Privacy', icon: Shield },
  ];

  const inputClass =
    'w-full min-h-[46px] px-3.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:border-clinic-700 focus:outline-none';

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-clinic-950 tracking-tight">Account Settings</h2>
        <p className="text-sm text-slate-500 mt-0.5">
          Manage your physician profile, security, and voice-recording preferences
        </p>
      </div>

      {/* Segmented Tabs */}
      <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-xl overflow-x-auto">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`flex-1 min-h-[44px] px-4 rounded-lg text-sm font-medium inline-flex items-center justify-center gap-2 whitespace-nowrap clinical-transition ${
                active
                  ? 'bg-white text-clinic-950 shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {saved && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>Settings updated for Dra. Kaye.</span>
        </div>
      )}

      {tab === 'profile' && (
        <form
          onSubmit={handleSave}
          className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-5 border-b border-slate-100">
            <div className="w-16 h-16 rounded-2xl bg-clinic-800 text-white text-lg font-semibold flex items-center justify-center shrink-0">
              MC
            </div>
            <div className="flex-1">
              <div className="text-base font-semibold text-clinic-950">Profile Picture</div>
              <p className="text-xs text-slate-500 mt-0.5">
                Shown in clinic header and printed prescription headers
              </p>
              <div className="flex flex-wrap items-center gap-2.5 mt-3">
                <button
                  type="button"
                  onClick={() => setSaved(true)}
                  className="min-h-[42px] px-4 rounded-xl bg-clinic-700 text-white text-xs font-semibold inline-flex items-center gap-2"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Photo</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSaved(true)}
                  className="min-h-[42px] px-4 rounded-xl border border-slate-200 text-slate-700 text-xs font-medium inline-flex items-center gap-2 hover:bg-slate-50"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>Take Photo</span>
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">First Name *</label>
              <input value={firstName} onChange={(e) => setFirstName(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">Last Name *</label>
              <input value={lastName} onChange={(e) => setLastName(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">Display Name</label>
              <input value={username} onChange={(e) => setUsername(e.target.value)} className={inputClass} />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">Email Address *</label>
              <input value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">Phone Number</label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Enter phone number"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">Specialization</label>
              <input
                value={specialization}
                onChange={(e) => setSpecialization(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">License Number</label>
              <input value={license} onChange={(e) => setLicense(e.target.value)} className={inputClass} />
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              className="min-h-[48px] px-6 rounded-xl bg-clinic-700 hover:bg-clinic-800 text-white text-sm font-semibold"
            >
              Save Profile Changes
            </button>
          </div>
        </form>
      )}

      {tab !== 'profile' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <h3 className="text-base font-semibold text-clinic-950 capitalize">{tab} Preferences</h3>
          <p className="text-sm text-slate-600 leading-relaxed">
            {tab === 'security' &&
              'Two-factor authentication, session lock timeout for shared clinic tablets, and password rotation settings.'}
            {tab === 'notifications' &&
              'Configure follow-up reminders, elevated IOP alerts, and daily appointment summaries for Valenzuela Clinic and Meycauayan.'}
            {tab === 'privacy' &&
              'Voice consultation audio is processed strictly for clinical note drafting and never overwrites manually typed physician notes.'}
          </p>
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. Branch Management (Valenzuela Clinic & Meycauayan)                      */
/* -------------------------------------------------------------------------- */

interface BranchManagementViewProps {
  activeBranch: BranchId;
  onBranchChange: (branch: BranchId) => void;
}

export const BranchManagementView: React.FC<BranchManagementViewProps> = ({
  activeBranch,
  onBranchChange,
}) => {
  const [branches] = useState<ClinicBranch[]>(CLINIC_BRANCHES);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-clinic-950 tracking-tight">Branch Management</h2>
        <p className="text-sm text-slate-500 mt-0.5">
          Manage clinic locations, active schedules, and assigned physicians
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {branches.map((branch) => {
          const isCurrent = branch.id === activeBranch;
          return (
            <div
              key={branch.id}
              className={`bg-white rounded-2xl border p-6 space-y-4 ${
                isCurrent ? 'border-clinic-700/60 shadow-sm' : 'border-slate-200/80'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-clinic-50 text-clinic-700 flex items-center justify-center shrink-0">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-clinic-950">{branch.name}</h3>
                    <div className="text-xs text-slate-500 mt-0.5">{branch.status}</div>
                  </div>
                </div>
                {isCurrent && (
                  <span className="text-xs font-semibold text-clinic-700">Active Branch</span>
                )}
              </div>

              <div className="space-y-2 text-sm text-slate-600 pt-2 border-t border-slate-100">
                <div>{branch.address}</div>
                <div className="font-mono text-xs text-slate-500">{branch.hours}</div>
                <div className="font-mono text-xs text-slate-500">Contact: {branch.contact}</div>
                <div className="text-xs text-slate-500 pt-1">
                  Assigned Physicians: {branch.assignedDoctors.join(', ')}
                </div>
              </div>

              <div className="pt-2 flex items-center justify-between gap-3">
                <span className="text-xs text-slate-500 tabular-nums">
                  {branch.activePatients} registered patients
                </span>
                <button
                  type="button"
                  onClick={() => onBranchChange(branch.id)}
                  className={`min-h-[44px] px-4 rounded-xl text-sm font-semibold clinical-transition ${
                    isCurrent
                      ? 'bg-clinic-50 text-clinic-800'
                      : 'bg-clinic-700 hover:bg-clinic-800 text-white'
                  }`}
                >
                  {isCurrent ? 'Currently Selected' : `Switch to ${branch.name}`}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 4. User Management (Dignified Restricted Permission View)                  */
/* -------------------------------------------------------------------------- */

export const UserManagementView: React.FC = () => {
  const [requested, setRequested] = useState(false);

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-clinic-950 tracking-tight">User Management</h2>
        <p className="text-sm text-slate-500 mt-0.5">
          Staff accounts, roles, and branch access permissions
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 p-8 space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-600 flex items-center justify-center">
          <Lock className="w-5 h-5" />
        </div>
        <h3 className="text-lg font-semibold text-clinic-950">Administrator Permission Required</h3>
        <p className="text-sm text-slate-600 leading-relaxed">
          Your current account (<span className="font-medium text-slate-800">Dra. Kaye · Ophthalmologist</span>) does not have administrator permissions to add or modify staff accounts. Contact your clinic administrator to update user roles.
        </p>

        {requested ? (
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-800">
            Access request logged for clinic administrator review.
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setRequested(true)}
            className="min-h-[46px] px-5 rounded-xl border border-slate-200 hover:bg-slate-50 text-sm font-semibold text-slate-800 clinical-transition"
          >
            Request Admin Access
          </button>
        )}
      </div>
    </div>
  );
};
