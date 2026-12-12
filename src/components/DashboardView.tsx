import React from 'react';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  ChevronRight,
  Clock,
  Eye,
  FileText,
  Mic,
  Pill,
  Plus,
  Stethoscope,
  Users,
} from 'lucide-react';
import { BranchId, ClinicAppointment, NavRoute, Patient } from '../types';
import { CLINIC_BRANCHES } from '../data/mockClinicData';
import { IrisTextureOverlay, Sparkline, getIopClinicalTone } from './OpticalMotifs';

interface DashboardViewProps {
  activeBranch: BranchId;
  patients: Patient[];
  appointments: ClinicAppointment[];
  onNavigate: (route: NavRoute) => void;
  onStartConsultation: (patientId?: string, autoRecord?: boolean) => void;
  onSelectPatient: (patient: Patient) => void;
}

function extractOpticalSnapshot(patient: Patient): {
  vaOD: string;
  vaOS: string;
  iopOD: string;
  iopOS: string;
} {
  const latest = patient.records[0];
  if (latest?.baseline) {
    return {
      vaOD: latest.baseline.vaUnaidedOD,
      vaOS: latest.baseline.vaUnaidedOS,
      iopOD: latest.baseline.iopOD,
      iopOS: latest.baseline.iopOS,
    };
  }
  const obj = latest?.soap?.objective || '';
  const vaOdMatch = obj.match(/OD\s*(20\/\d+)/i);
  const vaOsMatch = obj.match(/OS\s*(20\/\d+)/i);
  const vaOuMatch = obj.match(/OU\s*(20\/\d+)/i);
  const iopOdMatch = obj.match(/IOP\s*OD\s*(\d+)/i) || obj.match(/IOP\s*(\d+)\s*\//i);
  const iopOsMatch = obj.match(/OS\s*(\d+)/i) || obj.match(/IOP\s*\d+\s*\/\s*(\d+)/i);

  return {
    vaOD: vaOdMatch?.[1] || vaOuMatch?.[1] || '20/25',
    vaOS: vaOsMatch?.[1] || vaOuMatch?.[1] || '20/25',
    iopOD: iopOdMatch?.[1] || '14',
    iopOS: iopOsMatch?.[1] || '14',
  };
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  activeBranch,
  patients,
  appointments,
  onNavigate,
  onStartConsultation,
  onSelectPatient,
}) => {
  const branchInfo = CLINIC_BRANCHES.find((b) => b.id === activeBranch) || CLINIC_BRANCHES[0];
  const branchPatients = patients.filter((p) => p.branch === activeBranch);
  const branchAppointments = appointments.filter((a) => a.branch === activeBranch);
  const todayAppointments = branchAppointments.filter((a) => a.date === '2026-12-11');
  const followUpDueCount = branchPatients.filter((p) => p.status === 'Follow-up Due').length;

  // Next patient up for the Hero stage
  const nextAppointment = todayAppointments[0] || branchAppointments[0] || null;
  const nextPatient =
    (nextAppointment && patients.find((p) => p.id === nextAppointment.patientId)) ||
    branchPatients[0] ||
    null;
  const nextVitals = nextPatient ? extractOpticalSnapshot(nextPatient) : null;
  const nextIopOdTone = getIopClinicalTone(nextVitals?.iopOD);
  const nextIopOsTone = getIopClinicalTone(nextVitals?.iopOS);

  const recentConsultations = branchPatients
    .flatMap((patient) =>
      patient.records.map((record) => ({
        patient,
        record,
        vitals: extractOpticalSnapshot(patient),
      }))
    )
    .slice(0, 4);

  // Strictly whole numbers with icons, sparklines, and color-coded states
  const stats = [
    {
      label: "Today's Patients",
      value: todayAppointments.length,
      unit: 'scheduled',
      stateText: todayAppointments.length > 0 ? 'Queue active' : 'Open walk-ins',
      stateColor: 'text-clinic-700',
      icon: Users,
      iconBg: 'bg-clinic-100/80 text-clinic-700',
      stroke: '#1B56C4',
      fillId: 'spark-patients',
      data: [1, 3, 2, 4, 3, 2, Math.max(todayAppointments.length, 2)],
      alertSurface: false,
    },
    {
      label: 'Consultations (7d)',
      value: activeBranch === 'valenzuela' ? 18 : 11,
      unit: 'completed',
      stateText: '+3 vs prior week',
      stateColor: 'text-teal-700',
      icon: Stethoscope,
      iconBg: 'bg-teal-100/80 text-teal-700',
      stroke: '#0F766E',
      fillId: 'spark-consults',
      data: [2, 3, 2, 4, 3, 2, 4],
      alertSurface: false,
    },
    {
      label: 'Prescriptions (7d)',
      value: activeBranch === 'valenzuela' ? 14 : 9,
      unit: 'issued',
      stateText: 'All signed',
      stateColor: 'text-emerald-700',
      icon: Pill,
      iconBg: 'bg-emerald-100/80 text-emerald-700',
      stroke: '#059669',
      fillId: 'spark-rx',
      data: [1, 2, 2, 3, 2, 2, 2],
      alertSurface: false,
    },
    {
      label: 'Follow-ups Due',
      value: followUpDueCount,
      unit: followUpDueCount === 1 ? 'chart' : 'charts',
      stateText: followUpDueCount > 0 ? 'High IOP check' : 'All caught up',
      stateColor: followUpDueCount > 0 ? 'text-amber-800' : 'text-emerald-700',
      icon: followUpDueCount > 0 ? AlertTriangle : Clock,
      iconBg:
        followUpDueCount > 0
          ? 'bg-amber-200/70 text-amber-900'
          : 'bg-emerald-100/80 text-emerald-700',
      stroke: followUpDueCount > 0 ? '#D97706' : '#059669',
      fillId: 'spark-followups',
      data: [1, 1, 2, 1, 2, 1, Math.max(followUpDueCount, 1)],
      alertSurface: followUpDueCount > 0,
    },
  ];

  return (
    <div className="space-y-6">
      {/* DOMINANT HERO STAGE: Deep Sapphire + Optical Motifs + Today's Next Patient + Big Start CTA */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        className="relative overflow-hidden rounded-[28px] hero-sapphire text-white p-6 sm:p-8 lg:p-9"
      >
        {/* Subtle Optical Iris & Snellen Eye-Chart Architectural Texture */}
        <IrisTextureOverlay
          className="absolute -right-24 -top-24 w-[420px] h-[420px]"
          opacity={0.18}
        />
        <div
          aria-hidden="true"
          className="hidden xl:flex flex-col items-center justify-center pointer-events-none select-none absolute right-10 top-6 bottom-6 font-mono text-white/[0.06] leading-none tracking-[0.26em] font-semibold"
        >
          <span className="text-[44px]">E</span>
          <span className="text-[28px] mt-2">F P</span>
          <span className="text-[20px] mt-2">T O Z</span>
          <span className="text-[14px] mt-2">L P E D</span>
          <span className="text-[10px] mt-2 tracking-[0.35em]">20/20</span>
        </div>

        <div className="relative z-10 grid grid-cols-1 xl:grid-cols-12 gap-7 items-center">
          {/* Left 7 Cols: Greeting + Next Patient Spotlight */}
          <div className="xl:col-span-7 space-y-5">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 text-[13px] text-blue-200/85">
                <span className="font-semibold text-white">{branchInfo.name}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">Friday, December 11, 2026</span>
              </div>
              <h2 className="text-[28px] sm:text-[34px] font-semibold tracking-tight text-white leading-[1.14]">
                Good afternoon, Dra. Kaye
              </h2>
            </div>

            {/* Today's Next Patient Card Inside Hero */}
            {nextPatient && nextVitals && (
              <div className="rounded-2xl bg-white/[0.08] border border-white/[0.15] backdrop-blur-md p-4 sm:p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-11 h-11 rounded-xl bg-white/15 border border-white/20 text-white font-semibold text-sm flex items-center justify-center shrink-0">
                      {nextPatient.initials}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-[12px] text-blue-200">
                        <span className="font-semibold text-sky-200">Next Patient Up</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {nextAppointment ? `${nextAppointment.time} · ${nextAppointment.type}` : 'Recent Chart'}
                        </span>
                      </div>
                      <div className="text-[16px] sm:text-[17px] font-semibold text-white truncate mt-0.5">
                        {nextPatient.placeholderLabel}
                      </div>
                      <div className="text-[12.5px] text-blue-200/80 font-mono tabular-nums">
                        {nextPatient.code} · {nextPatient.age}y {nextPatient.sex} ·{' '}
                        {nextPatient.conditions.join(', ')}
                      </div>
                    </div>
                  </div>

                  {nextAppointment && (
                    <span className="text-[12px] font-medium text-emerald-300 shrink-0">
                      {nextAppointment.status}
                    </span>
                  )}
                </div>

                {/* OD (Sapphire Blue) & OS (Optical Teal) Color-Coded Vitals */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  {/* OD Right Eye */}
                  <div className="rounded-xl bg-[#07152D]/60 border border-blue-400/25 px-3.5 py-2.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="w-7 h-7 rounded-lg bg-blue-500/25 border border-blue-400/40 text-blue-200 text-[11px] font-mono font-semibold flex items-center justify-center shrink-0">
                        OD
                      </span>
                      <div>
                        <div className="text-[11px] text-blue-200/75">Right Eye · VA</div>
                        <div className="text-[14px] font-mono tabular-nums font-semibold text-white">
                          {nextVitals.vaOD}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-[11px] text-blue-200/75">IOP</div>
                      <div
                        className={`text-[13.5px] font-mono tabular-nums font-semibold ${
                          nextIopOdTone.level === 'critical'
                            ? 'text-rose-300'
                            : nextIopOdTone.level === 'elevated'
                            ? 'text-amber-300'
                            : 'text-emerald-300'
                        }`}
                      >
                        {nextVitals.iopOD} mmHg
                        {nextIopOdTone.level === 'critical' ? ' · High' : ''}
                      </div>
                    </div>
                  </div>

                  {/* OS Left Eye */}
                  <div className="rounded-xl bg-[#07152D]/60 border border-teal-400/25 px-3.5 py-2.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="w-7 h-7 rounded-lg bg-teal-500/25 border border-teal-400/40 text-teal-200 text-[11px] font-mono font-semibold flex items-center justify-center shrink-0">
                        OS
                      </span>
                      <div>
                        <div className="text-[11px] text-teal-200/75">Left Eye · VA</div>
                        <div className="text-[14px] font-mono tabular-nums font-semibold text-white">
                          {nextVitals.vaOS}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-[11px] text-teal-200/75">IOP</div>
                      <div
                        className={`text-[13.5px] font-mono tabular-nums font-semibold ${
                          nextIopOsTone.level === 'critical'
                            ? 'text-rose-300'
                            : nextIopOsTone.level === 'elevated'
                            ? 'text-amber-300'
                            : 'text-emerald-300'
                        }`}
                      >
                        {nextVitals.iopOS} mmHg
                        {nextIopOsTone.level === 'critical' ? ' · High' : ''}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right 5 Cols: ONE Big Primary Start Consultation Action */}
          <div className="xl:col-span-5 flex flex-col justify-center xl:items-end gap-3">
            <motion.button
              type="button"
              whileHover={{ scale: 1.015 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onStartConsultation(nextPatient?.id, true)}
              className="w-full xl:max-w-[340px] min-h-[68px] px-6 rounded-2xl bg-white hover:bg-blue-50 text-clinic-950 shadow-xl shadow-[#050E1F]/35 flex items-center justify-between gap-4 clinical-transition group"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <span className="w-11 h-11 rounded-xl bg-clinic-700 text-white flex items-center justify-center shrink-0 shadow-md shadow-clinic-700/30 group-hover:bg-clinic-600 transition-colors">
                  <Mic className="w-5 h-5" />
                </span>
                <div className="text-left min-w-0">
                  <div className="text-[16px] font-bold tracking-tight text-clinic-950 leading-tight">
                    Start Consultation
                  </div>
                  <div className="text-[12px] text-slate-500 mt-0.5 truncate">
                    Voice capture + OD/OS exam
                  </div>
                </div>
              </div>
              <ArrowRight className="w-5 h-5 text-clinic-700 shrink-0 group-hover:translate-x-0.5 transition-transform" />
            </motion.button>

            <div className="w-full xl:max-w-[340px] grid grid-cols-2 gap-2.5">
              {nextPatient && (
                <button
                  type="button"
                  onClick={() => onSelectPatient(nextPatient)}
                  className="min-h-[46px] px-4 rounded-xl bg-white/[0.09] hover:bg-white/[0.15] border border-white/[0.14] text-white text-[13px] font-medium inline-flex items-center justify-center gap-2 clinical-transition active:scale-[0.985]"
                >
                  <Eye className="w-4 h-4 text-blue-200" />
                  <span>Open Chart</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => onStartConsultation(undefined, false)}
                className="min-h-[46px] px-4 rounded-xl bg-white/[0.09] hover:bg-white/[0.15] border border-white/[0.14] text-white text-[13px] font-medium inline-flex items-center justify-center gap-2 clinical-transition active:scale-[0.985]"
              >
                <Plus className="w-4 h-4 text-blue-200" />
                <span>Walk-in Exam</span>
              </button>
            </div>
          </div>
        </div>
      </motion.section>

      {/* SMALLER SUPPORTING STATS: Icons, Sparklines, Color-Coded States, Whole Numbers Only */}
      <section
        aria-label="Clinic summary metrics"
        className="grid grid-cols-2 lg:grid-cols-4 gap-4"
      >
        {stats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, delay: idx * 0.04, ease: [0.16, 1, 0.3, 1] }}
              className={`rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3 clinical-transition ${
                stat.alertSurface
                  ? 'bg-gradient-to-br from-amber-50 to-orange-50/60 border border-amber-300/80 shadow-sm'
                  : 'card-surface card-surface-hover'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12.5px] font-semibold text-slate-600 truncate">
                  {stat.label}
                </span>
                <span
                  className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${stat.iconBg}`}
                >
                  <Icon className="w-4 h-4" />
                </span>
              </div>

              <div className="flex items-end justify-between gap-2">
                <div>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-[28px] leading-none font-bold text-clinic-950 font-mono tabular-nums tracking-tight">
                      {stat.value}
                    </span>
                    <span className="text-[11.5px] text-slate-400">{stat.unit}</span>
                  </div>
                  <div className={`text-[12px] font-semibold mt-1.5 ${stat.stateColor}`}>
                    {stat.stateText}
                  </div>
                </div>

                <Sparkline
                  data={stat.data}
                  strokeColor={stat.stroke}
                  fillId={stat.fillId}
                />
              </div>
            </motion.div>
          );
        })}
      </section>

      {/* ASYMMETRIC LOWER WORKSPACE: 8-col Clinical Feed + 4-col Tinted Compact Queue */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Recent Consultations with OD/OS Color Coding & High-IOP Alert Tinting */}
        <div className="lg:col-span-8 card-surface rounded-2xl overflow-hidden">
          <div className="px-5 sm:px-6 py-4 border-b border-slate-200/75 flex items-center justify-between gap-4">
            <div>
              <h3 className="text-[16px] font-semibold text-clinic-950">Recent Consultations</h3>
              <p className="text-[12.5px] text-slate-500 mt-0.5">
                OD (Right · Blue) / OS (Left · Teal) snapshots · High IOP highlighted automatically
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('patients')}
              className="min-h-[40px] px-3 rounded-xl text-[13px] font-semibold text-clinic-700 hover:bg-clinic-50 flex items-center gap-1 whitespace-nowrap shrink-0 clinical-transition"
            >
              <span>All Patients</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {recentConsultations.length === 0 ? (
            <div className="p-10 text-center">
              <FileText className="w-8 h-8 text-slate-300 mx-auto mb-3" />
              <p className="text-sm font-medium text-slate-700">No consultations recorded yet</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentConsultations.map(({ patient, record, vitals }) => {
                const odTone = getIopClinicalTone(vitals.iopOD);
                const osTone = getIopClinicalTone(vitals.iopOS);
                const isHighIop =
                  odTone.level === 'critical' ||
                  odTone.level === 'elevated' ||
                  osTone.level === 'critical' ||
                  osTone.level === 'elevated';

                return (
                  <button
                    key={record.id}
                    type="button"
                    onClick={() => onSelectPatient(patient)}
                    className="w-full text-left px-5 sm:px-6 py-4 hover:bg-[#F5F8FD] flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 clinical-transition group"
                  >
                    <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-clinic-50 to-clinic-100 border border-clinic-200/70 text-clinic-900 font-semibold text-xs flex items-center justify-center shrink-0">
                        {patient.initials}
                      </div>
                      <div className="min-w-0">
                        <div className="text-[14.5px] font-semibold text-clinic-950 truncate group-hover:text-clinic-700">
                          {patient.placeholderLabel}
                        </div>
                        <div className="text-[13px] text-slate-600 truncate mt-0.5">
                          {record.summary}
                        </div>
                        <div className="text-[11.5px] text-slate-400 mt-1 flex flex-wrap items-center gap-1.5">
                          <span className="font-mono tabular-nums">{patient.code}</span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {patient.age}y {patient.sex}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{record.format}</span>
                        </div>
                      </div>
                    </div>

                    {/* Right: Compact OD/OS & IOP Clinical Strip */}
                    <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pl-13 sm:pl-0">
                      <div className="flex items-center gap-2 font-mono tabular-nums text-[12px]">
                        <div className="px-2.5 py-1.5 rounded-lg bg-od-50 border border-od-100 text-od-700">
                          <span className="font-semibold">OD</span> {vitals.vaOD}
                        </div>
                        <div className="px-2.5 py-1.5 rounded-lg bg-os-50 border border-os-100 text-os-700">
                          <span className="font-semibold">OS</span> {vitals.vaOS}
                        </div>
                        <div
                          className={`px-2.5 py-1.5 rounded-lg border font-semibold ${
                            isHighIop
                              ? 'bg-rose-50 border-rose-200 text-rose-700'
                              : 'bg-slate-50 border-slate-200/80 text-slate-700'
                          }`}
                        >
                          IOP {vitals.iopOD}/{vitals.iopOS}
                          {isHighIop ? ' !' : ''}
                        </div>
                      </div>

                      <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-clinic-700 group-hover:translate-x-0.5 transition-all hidden sm:block" />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Compact Tinted Queue Panel (Distinct cool-slate tone, not another white card) */}
        <aside className="lg:col-span-4 card-tinted rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200/75 flex items-center justify-between gap-2">
            <div>
              <h3 className="text-[15px] font-semibold text-clinic-950">Clinic Queue</h3>
              <p className="text-[12px] text-slate-500 mt-0.5">{branchInfo.name}</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('appointments')}
              className="min-h-[38px] px-2.5 rounded-xl text-xs font-semibold text-clinic-700 hover:bg-white inline-flex items-center gap-1 clinical-transition"
            >
              <span>Calendar</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {branchAppointments.length === 0 ? (
            <div className="p-7 text-center">
              <CalendarDays className="w-7 h-7 text-slate-300 mx-auto mb-2.5" />
              <p className="text-sm font-medium text-slate-700">Queue is clear</p>
              <button
                type="button"
                onClick={() => onNavigate('appointments')}
                className="mt-3 min-h-[40px] px-4 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Schedule Visit
              </button>
            </div>
          ) : (
            <div className="p-3 space-y-2.5">
              {branchAppointments.map((apt) => (
                <div
                  key={apt.id}
                  className="bg-white/90 hover:bg-white rounded-xl border border-slate-200/80 p-3.5 space-y-2 clinical-transition shadow-2xs"
                >
                  <div className="flex items-center justify-between gap-2 text-[12px]">
                    <span className="font-mono tabular-nums font-semibold text-clinic-800">
                      {apt.time}
                    </span>
                    <span
                      className={`font-medium ${
                        apt.status === 'Checked In' ? 'text-emerald-700' : 'text-slate-400'
                      }`}
                    >
                      {apt.status}
                    </span>
                  </div>
                  <div className="text-[13.5px] font-semibold text-clinic-950 truncate">
                    {apt.patientLabel}
                  </div>
                  <div className="text-[12px] text-slate-500 line-clamp-1">{apt.notes}</div>
                  <div className="pt-1 flex items-center justify-between">
                    <span className="text-[11.5px] text-slate-400">{apt.type}</span>
                    <button
                      type="button"
                      onClick={() => onStartConsultation(apt.patientId, false)}
                      className="min-h-[34px] px-3 rounded-lg bg-clinic-50 hover:bg-clinic-100 text-clinic-800 text-xs font-semibold inline-flex items-center gap-1 clinical-transition active:scale-[0.98]"
                    >
                      <span>Consult</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </aside>
      </section>
    </div>
  );
};
