import React, { useState } from 'react';
import {
  BranchId,
  ClinicAppointment,
  ConsultationFormState,
  ConsultationMode,
  MedicalRecordEntry,
  NavRoute,
  Patient,
} from './types';
import { INITIAL_APPOINTMENTS, INITIAL_PATIENTS } from './data/mockClinicData';
import { AppShell } from './components/AppShell';
import { LoginView } from './components/LoginView';
import { DashboardView } from './components/DashboardView';
import { PatientsView } from './components/PatientsView';
import { PatientRecordDrawer } from './components/PatientRecordDrawer';
import { ConsultationView } from './components/ConsultationView';
import { PrescriptionsView } from './components/PrescriptionsView';
import { AppointmentsView } from './components/AppointmentsView';
import {
  AIAssistantView,
  AccountSettingsView,
  BranchManagementView,
  UserManagementView,
} from './components/SecondaryViews';
import { BeforeAfterView } from './components/BeforeAfterView';

export default function App() {
  const [showLogin, setShowLogin] = useState(false);
  const [activeRoute, setActiveRoute] = useState<NavRoute>('dashboard');
  const [activeBranch, setActiveBranch] = useState<BranchId>('valenzuela');

  const [patients, setPatients] = useState<Patient[]>(INITIAL_PATIENTS);
  const [appointments, setAppointments] = useState<ClinicAppointment[]>(INITIAL_APPOINTMENTS);

  // Selected patient for the slide-over record drawer
  const [drawerPatientId, setDrawerPatientId] = useState<string | null>(null);

  // Consultation navigation context
  const [consultPatientId, setConsultPatientId] = useState<string | undefined>(undefined);
  const [consultMode, setConsultMode] = useState<ConsultationMode>('soap');
  const [consultAutoRecord, setConsultAutoRecord] = useState<boolean>(false);
  const [isRecordingActive, setIsRecordingActive] = useState<boolean>(false);

  const drawerPatient = patients.find((p) => p.id === drawerPatientId) || null;

  const handleStartConsultation = (
    patientId?: string,
    autoRecord = false,
    mode: ConsultationMode = 'soap'
  ) => {
    setConsultPatientId(patientId);
    setConsultMode(mode);
    setConsultAutoRecord(autoRecord);
    setActiveRoute('consultation');
  };

  const handleAddPatient = (newPatient: Patient) => {
    setPatients((prev) => [newPatient, ...prev]);
  };

  const handleDeletePatient = (patientId: string) => {
    setPatients((prev) => prev.filter((p) => p.id !== patientId));
    if (drawerPatientId === patientId) setDrawerPatientId(null);
  };

  const handleUpdatePatient = (updated: Patient) => {
    setPatients((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
  };

  const handleAddAddendum = (patientId: string, entry: MedicalRecordEntry) => {
    setPatients((prev) =>
      prev.map((p) =>
        p.id === patientId
          ? {
              ...p,
              lastVisit: `${entry.date} · ${entry.time}`,
              records: [entry, ...p.records],
            }
          : p
      )
    );
  };

  const handleSaveConsultation = (
    patientId: string | null,
    form: ConsultationFormState,
    mode: ConsultationMode
  ) => {
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const summaryText =
      mode === 'soap'
        ? form.assessment || form.subjective || 'SOAP Consultation Note'
        : form.diagnosis || form.chiefComplaint || 'Baseline Eye Examination';

    const newRecord: MedicalRecordEntry = {
      id: `rec-${Date.now()}`,
      date: 'Dec 11, 2026',
      time: nowTime,
      type: 'Consultation',
      format: mode === 'soap' ? 'SOAP' : 'Baseline',
      doctor: 'Maria Carmela San Diego',
      branch: activeBranch,
      summary: summaryText.slice(0, 80),
      isNew: true,
      ...(mode === 'soap'
        ? {
            soap: {
              subjective: form.subjective || '—',
              objective:
                form.objective ||
                `VA OD ${form.vaUnaidedOD || '—'} / OS ${form.vaUnaidedOS || '—'} · IOP OD ${form.iopOD || '—'} / OS ${form.iopOS || '—'} mmHg`,
              assessment: form.assessment || '—',
              plan: form.management || undefined,
              followUp: form.followUp || undefined,
            },
          }
        : {
            baseline: {
              chiefComplaint: form.chiefComplaint || '—',
              vaUnaidedOD: form.vaUnaidedOD || '—',
              vaUnaidedOS: form.vaUnaidedOS || '—',
              vaPinholeOD: form.vaPinholeOD || '—',
              vaPinholeOS: form.vaPinholeOS || '—',
              iopTime: form.iopTime || nowTime,
              iopOD: form.iopOD || '—',
              iopOS: form.iopOS || '—',
              slitLamp: {
                lidsLashes: form.lidsLashes || 'Quiet',
                conjunctiva: form.conjunctiva || 'Quiet',
                cornea: form.cornea || 'Clear',
                anteriorChamber: form.anteriorChamber || 'Deep and quiet',
                lens: form.lens || '—',
              },
              refractionOD: form.refractionOD || '—',
              refractionOS: form.refractionOS || '—',
              posteriorSegment: {
                opticDisc: form.opticDisc || '—',
                macula: form.macula || '—',
                cdRatio: form.cdRatio || '—',
                vessels: form.vessels || '—',
                periphery: form.periphery || '—',
              },
              diagnosis: form.diagnosis || '—',
              management: form.management || '—',
              followUp: form.followUp || '—',
            },
          }),
    };

    if (patientId) {
      setPatients((prev) =>
        prev.map((p) =>
          p.id === patientId
            ? {
                ...p,
                lastVisit: `Dec 11, 2026 · ${nowTime}`,
                records: [newRecord, ...p.records.map((r) => ({ ...r, isNew: false }))],
              }
            : p
        )
      );
    } else {
      const nextNum = 48 + patients.length;
      const createdPatient: Patient = {
        id: `pt-${Date.now()}`,
        code: `PT-2026-0${nextNum}`,
        placeholderLabel: form.patientName.trim() || `Patient Record ${nextNum} (Redacted)`,
        initials: `P${String.fromCharCode(65 + (patients.length % 26))}`,
        age: Number(form.age) || 45,
        sex: form.sex || 'Female',
        dateOfBirth: form.dateOfBirth || '1981-01-01',
        contactPlaceholder: form.contactNo || '[Contact Redacted]',
        occupationPlaceholder: form.occupation || '[Occupation Placeholder]',
        addressPlaceholder: form.address || '[Address Redacted]',
        branch: activeBranch,
        dateRegistered: '2026-12-11',
        lastVisit: `Dec 11, 2026 · ${nowTime}`,
        status: 'Active',
        conditions: form.conditions.length > 0 ? form.conditions : ['None'],
        medications: form.medications || 'None',
        allergies: form.allergies || 'None reported',
        eyeHistory: form.eyeHistory || 'Initial visit.',
        records: [newRecord],
      };
      setPatients((prev) => [createdPatient, ...prev]);
    }
  };

  const handleAddAppointment = (apt: ClinicAppointment) => {
    setAppointments((prev) => [...prev, apt]);
  };

  const handleJumpFromComparison = (
    route: NavRoute,
    options?: {
      consultationMode?: ConsultationMode;
      openSamplePatient?: boolean;
      openLoginPreview?: boolean;
    }
  ) => {
    if (options?.openLoginPreview) {
      setShowLogin(true);
      return;
    }
    if (route === 'consultation' && options?.consultationMode) {
      setConsultMode(options.consultationMode);
      setConsultAutoRecord(false);
    }
    setActiveRoute(route);
    if (options?.openSamplePatient) {
      const firstBranchPatient =
        patients.find((p) => p.branch === activeBranch) || patients[0];
      if (firstBranchPatient) setDrawerPatientId(firstBranchPatient.id);
    }
  };

  if (showLogin) {
    return (
      <LoginView
        selectedBranch={activeBranch}
        onLogin={(branch) => {
          setActiveBranch(branch);
          setShowLogin(false);
          setActiveRoute('dashboard');
        }}
      />
    );
  }

  return (
    <>
      <AppShell
        activeRoute={activeRoute}
        onNavigate={(route) => {
          setConsultAutoRecord(false);
          setActiveRoute(route);
        }}
        activeBranch={activeBranch}
        onBranchChange={setActiveBranch}
        onOpenLogin={() => setShowLogin(true)}
        isRecordingActive={isRecordingActive}
      >
        {activeRoute === 'dashboard' && (
          <DashboardView
            activeBranch={activeBranch}
            patients={patients}
            appointments={appointments}
            onNavigate={setActiveRoute}
            onStartConsultation={(patientId, autoRecord) =>
              handleStartConsultation(patientId, autoRecord, 'soap')
            }
            onSelectPatient={(p) => setDrawerPatientId(p.id)}
          />
        )}

        {activeRoute === 'consultation' && (
          <ConsultationView
            activeBranch={activeBranch}
            patients={patients}
            initialPatientId={consultPatientId}
            initialMode={consultMode}
            autoStartRecording={consultAutoRecord}
            onRecordingStateChange={setIsRecordingActive}
            onSaveConsultation={handleSaveConsultation}
            onOpenPatientDrawer={(p) => setDrawerPatientId(p.id)}
            onNavigateToAI={() => setActiveRoute('ai-assistant')}
          />
        )}

        {activeRoute === 'patients' && (
          <PatientsView
            activeBranch={activeBranch}
            patients={patients}
            onSelectPatient={(p) => setDrawerPatientId(p.id)}
            onStartConsultation={(patientId) => handleStartConsultation(patientId, false, 'soap')}
            onAddPatient={handleAddPatient}
            onDeletePatient={handleDeletePatient}
          />
        )}

        {activeRoute === 'prescriptions' && (
          <PrescriptionsView activeBranch={activeBranch} patients={patients} />
        )}

        {activeRoute === 'appointments' && (
          <AppointmentsView
            activeBranch={activeBranch}
            patients={patients}
            appointments={appointments}
            onAddAppointment={handleAddAppointment}
            onStartConsultation={(patientId) => handleStartConsultation(patientId, false, 'soap')}
          />
        )}

        {activeRoute === 'ai-assistant' && <AIAssistantView />}

        {activeRoute === 'account-settings' && <AccountSettingsView />}

        {activeRoute === 'branch-management' && (
          <BranchManagementView
            activeBranch={activeBranch}
            onBranchChange={setActiveBranch}
          />
        )}

        {activeRoute === 'user-management' && <UserManagementView />}

        {activeRoute === 'before-after' && (
          <BeforeAfterView onJumpToScreen={handleJumpFromComparison} />
        )}
      </AppShell>

      <PatientRecordDrawer
        patient={drawerPatient}
        onClose={() => setDrawerPatientId(null)}
        onStartConsultation={(patientId, autoRecord) =>
          handleStartConsultation(patientId, autoRecord, 'soap')
        }
        onAddAddendum={handleAddAddendum}
        onUpdatePatient={handleUpdatePatient}
      />
    </>
  );
}
