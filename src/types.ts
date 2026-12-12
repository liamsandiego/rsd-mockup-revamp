export type BranchId = 'valenzuela' | 'meycauayan';

export type NavRoute =
  | 'dashboard'
  | 'consultation'
  | 'patients'
  | 'prescriptions'
  | 'appointments'
  | 'ai-assistant'
  | 'account-settings'
  | 'branch-management'
  | 'user-management'
  | 'before-after';

export type ConsultationMode = 'soap' | 'baseline';
export type HistoryMode = 'structured' | 'simple';

export interface MedicalRecordEntry {
  id: string;
  date: string;
  time: string;
  type: 'Consultation' | 'Addendum';
  format: 'SOAP' | 'Baseline';
  doctor: string;
  branch: BranchId;
  summary: string;
  isNew?: boolean;
  soap?: {
    subjective: string;
    objective: string;
    assessment: string;
    plan?: string;
    followUp?: string;
  };
  baseline?: {
    chiefComplaint: string;
    vaUnaidedOD: string;
    vaUnaidedOS: string;
    vaPinholeOD: string;
    vaPinholeOS: string;
    iopTime: string;
    iopOD: string;
    iopOS: string;
    slitLamp: {
      lidsLashes: string;
      conjunctiva: string;
      cornea: string;
      anteriorChamber: string;
      lens: string;
    };
    refractionOD: string;
    refractionOS: string;
    posteriorSegment: {
      opticDisc: string;
      macula: string;
      cdRatio: string;
      vessels: string;
      periphery: string;
    };
    diagnosis: string;
    management: string;
    followUp: string;
  };
}

export interface Patient {
  id: string;
  code: string;
  placeholderLabel: string;
  initials: string;
  age: number;
  sex: 'Female' | 'Male';
  dateOfBirth: string;
  contactPlaceholder: string;
  occupationPlaceholder: string;
  addressPlaceholder: string;
  branch: BranchId;
  dateRegistered: string;
  lastVisit: string;
  status: 'Active' | 'Follow-up Due' | 'Inactive';
  conditions: string[];
  medications: string;
  allergies: string;
  eyeHistory: string;
  records: MedicalRecordEntry[];
}

export interface ConsultationFormState {
  // Patient info (if new or overridden)
  patientName: string;
  dateOfBirth: string;
  age: string;
  sex: '' | 'Female' | 'Male';
  contactNo: string;
  occupation: string;
  address: string;
  consultationDate: string;

  // History
  conditions: string[];
  otherConditions: string;
  medications: string;
  allergies: string;
  eyeHistory: string;
  simpleHistory: string;

  // SOAP
  subjective: string;
  objective: string;
  assessment: string;
  plan: string;

  // Baseline
  chiefComplaint: string;
  vaUnaidedOD: string;
  vaUnaidedOS: string;
  vaPinholeOD: string;
  vaPinholeOS: string;
  iopTime: string;
  iopOD: string;
  iopOS: string;
  lidsLashes: string;
  conjunctiva: string;
  cornea: string;
  anteriorChamber: string;
  lens: string;
  refractionOD: string;
  refractionOS: string;
  opticDisc: string;
  macula: string;
  cdRatio: string;
  vessels: string;
  periphery: string;
  diagnosis: string;
  management: string;
  followUp: string;
}

export type ConsultationFieldKey = keyof ConsultationFormState;

export interface VoiceSuggestionItem {
  id: string;
  category: 'VA' | 'IOP' | 'SOAP' | 'Exam' | 'Diagnosis' | 'Management' | 'Follow-up';
  label: string;
  fieldKey: ConsultationFieldKey;
  suggestedValue: string;
  confidence: 'High' | 'Review';
  status: 'pending' | 'applied' | 'appended' | 'dismissed';
}

export interface VoiceScenario {
  id: string;
  title: string;
  subtitle: string;
  recommendedMode: ConsultationMode;
  transcriptSegments: string[];
  suggestions: Omit<VoiceSuggestionItem, 'status'>[];
}

export interface PrescriptionTemplate {
  id: string;
  name: string;
  summary: string;
  accent: string;
  medications: {
    medicineName: string;
    sig: string;
    frequency: string;
    duration: string;
    specialInstructions: string;
  }[];
  additionalNotes: string;
}

export interface ClinicAppointment {
  id: string;
  patientId: string;
  patientLabel: string;
  date: string; // YYYY-MM-DD
  time: string;
  type: 'Follow-up' | 'Baseline Eye Exam' | 'IOP Check' | 'Post-Op Check';
  branch: BranchId;
  notes: string;
  status: 'Confirmed' | 'Checked In' | 'Completed';
}

export interface ClinicBranch {
  id: BranchId;
  name: string;
  address: string;
  hours: string;
  contact: string;
  assignedDoctors: string[];
  activePatients: number;
  status: 'Open Today' | 'Scheduled';
}

export interface BeforeAfterItem {
  id: string;
  screenName: string;
  screenshotPath: string;
  targetRoute: NavRoute;
  targetConsultationMode?: ConsultationMode;
  openSamplePatient?: boolean;
  openLoginPreview?: boolean;
  whatWeSaw: string;
  whatWeChanged: string[];
}
