import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Eye,
  FileCheck2,
  ImagePlus,
  Lock,
  MessageSquare,
  Mic,
  Pause,
  Play,
  Printer,
  RefreshCw,
  Save,
  Search,
  ShieldCheck,
  Sparkles,
  Square,
  User,
  UserPlus,
  X,
} from 'lucide-react';
import {
  BranchId,
  ConsultationFieldKey,
  ConsultationFormState,
  ConsultationMode,
  HistoryMode,
  Patient,
  VoiceSuggestionItem,
} from '../types';
import {
  CLINIC_BRANCHES,
  EMPTY_CONSULTATION_FORM,
  VOICE_SCENARIOS,
} from '../data/mockClinicData';
import { IrisTextureOverlay, getIopClinicalTone } from './OpticalMotifs';

interface ConsultationViewProps {
  activeBranch: BranchId;
  patients: Patient[];
  initialPatientId?: string;
  initialMode?: ConsultationMode;
  autoStartRecording?: boolean;
  onRecordingStateChange?: (recording: boolean) => void;
  onSaveConsultation: (
    patientId: string | null,
    form: ConsultationFormState,
    mode: ConsultationMode
  ) => void;
  onOpenPatientDrawer: (patient: Patient) => void;
  onNavigateToAI: () => void;
}

const MEDICAL_CONDITIONS = ['Diabetes', 'Hypertension', 'Asthma', 'Heart Disease', 'None'];

export const ConsultationView: React.FC<ConsultationViewProps> = ({
  activeBranch,
  patients,
  initialPatientId,
  initialMode = 'soap',
  autoStartRecording = false,
  onRecordingStateChange,
  onSaveConsultation,
  onOpenPatientDrawer,
  onNavigateToAI,
}) => {
  const [selectedPatientId, setSelectedPatientId] = useState<string>(initialPatientId || '');
  const [showDemographics, setShowDemographics] = useState<boolean>(false);
  const [mode, setMode] = useState<ConsultationMode>(initialMode);
  const [historyMode, setHistoryMode] = useState<HistoryMode>('structured');
  const [form, setForm] = useState<ConsultationFormState>(EMPTY_CONSULTATION_FORM);
  const [manualFields, setManualFields] = useState<Set<ConsultationFieldKey>>(new Set());
  const [includeImagesInPrint, setIncludeImagesInPrint] = useState(false);
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);

  // Voice Consultation State
  const [scenarioId, setScenarioId] = useState<string>(VOICE_SCENARIOS[0].id);
  const [recordingStatus, setRecordingStatus] = useState<
    'idle' | 'recording' | 'paused' | 'processing' | 'review'
  >('idle');
  const [elapsedSec, setElapsedSec] = useState(0);
  const [transcriptLines, setTranscriptLines] = useState<string[]>([]);
  const [suggestions, setSuggestions] = useState<VoiceSuggestionItem[]>([]);
  const [showReviewPanel, setShowReviewPanel] = useState(false);
  const [editingSuggestionId, setEditingSuggestionId] = useState<string | null>(null);

  // Subtle AI Diagnosis Assistant & Modals
  const [aiSummaryOutput, setAiSummaryOutput] = useState<string | null>(null);
  const [aiGenerating, setAiGenerating] = useState(false);
  const [saveToast, setSaveToast] = useState<string | null>(null);
  const [showPrintPreview, setShowPrintPreview] = useState(false);
  const [showQuickChat, setShowQuickChat] = useState(false);
  const [quickChatInput, setQuickChatInput] = useState('');
  const [quickChatMessages, setQuickChatMessages] = useState<
    { role: 'assistant' | 'user'; text: string }[]
  >([
    {
      role: 'assistant',
      text: 'Quick clinical reference ready. Ask about drop schedules, IOP escalation, or follow-up intervals.',
    },
  ]);

  // Consultation Logs filters
  const [logSearch, setLogSearch] = useState('');
  const [logDate, setLogDate] = useState('');

  const timerRef = useRef<number | null>(null);
  const transcriptTimerRef = useRef<number | null>(null);

  const branchName =
    CLINIC_BRANCHES.find((b) => b.id === activeBranch)?.name || 'Valenzuela Clinic';

  const branchPatients = useMemo(
    () => patients.filter((p) => p.branch === activeBranch),
    [patients, activeBranch]
  );

  const selectedPatient = useMemo(
    () => patients.find((p) => p.id === selectedPatientId) || null,
    [patients, selectedPatientId]
  );

  const activeScenario = useMemo(
    () => VOICE_SCENARIOS.find((s) => s.id === scenarioId) || VOICE_SCENARIOS[0],
    [scenarioId]
  );

  const iopOdTone = getIopClinicalTone(form.iopOD);
  const iopOsTone = getIopClinicalTone(form.iopOS);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    if (initialPatientId) {
      handleSelectPatient(initialPatientId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialPatientId]);

  useEffect(() => {
    if (autoStartRecording && recordingStatus === 'idle') {
      startRecording();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStartRecording]);

  useEffect(() => {
    onRecordingStateChange?.(recordingStatus === 'recording' || recordingStatus === 'paused');
  }, [recordingStatus, onRecordingStateChange]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (transcriptTimerRef.current) window.clearInterval(transcriptTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (recordingStatus === 'recording') {
      timerRef.current = window.setInterval(() => {
        setElapsedSec((prev) => prev + 1);
      }, 1000);

      transcriptTimerRef.current = window.setInterval(() => {
        setTranscriptLines((prev) => {
          const nextIdx = prev.length;
          if (nextIdx < activeScenario.transcriptSegments.length) {
            return [...prev, activeScenario.transcriptSegments[nextIdx]];
          }
          return prev;
        });
      }, 1800);
    } else {
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (transcriptTimerRef.current) window.clearInterval(transcriptTimerRef.current);
    }

    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (transcriptTimerRef.current) window.clearInterval(transcriptTimerRef.current);
    };
  }, [recordingStatus, activeScenario]);

  const handleSelectPatient = (id: string) => {
    setSelectedPatientId(id);
    const found = patients.find((p) => p.id === id);
    if (found) {
      setShowDemographics(false);
      setForm((prev) => ({
        ...prev,
        patientName: found.placeholderLabel,
        dateOfBirth: found.dateOfBirth,
        age: String(found.age),
        sex: found.sex,
        contactNo: found.contactPlaceholder,
        occupation: found.occupationPlaceholder,
        address: found.addressPlaceholder,
        conditions: found.conditions,
        medications: found.medications,
        allergies: found.allergies,
        eyeHistory: found.eyeHistory,
      }));
    }
  };

  const handleManualFieldChange = (key: ConsultationFieldKey, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setManualFields((prev) => {
      const next = new Set(prev);
      if (value.trim().length > 0) {
        next.add(key);
      } else {
        next.delete(key);
      }
      return next;
    });
  };

  const toggleCondition = (cond: string) => {
    setForm((prev) => {
      if (cond === 'None') {
        return { ...prev, conditions: prev.conditions.includes('None') ? [] : ['None'] };
      }
      const withoutNone = prev.conditions.filter((c) => c !== 'None');
      const exists = withoutNone.includes(cond);
      return {
        ...prev,
        conditions: exists
          ? withoutNone.filter((c) => c !== cond)
          : [...withoutNone, cond],
      };
    });
  };

  const startRecording = () => {
    setElapsedSec(0);
    setTranscriptLines([activeScenario.transcriptSegments[0]]);
    setSuggestions([]);
    setRecordingStatus('recording');
  };

  const pauseOrResumeRecording = () => {
    setRecordingStatus((s) => (s === 'recording' ? 'paused' : 'recording'));
  };

  const stopAndProcessRecording = () => {
    setRecordingStatus('processing');
    setTranscriptLines(activeScenario.transcriptSegments);

    window.setTimeout(() => {
      const generated: VoiceSuggestionItem[] = activeScenario.suggestions.map((s) => ({
        ...s,
        status: 'pending',
      }));
      setSuggestions(generated);
      setRecordingStatus('review');
      setShowReviewPanel(true);
    }, 650);
  };

  const resetVoiceSession = () => {
    setRecordingStatus('idle');
    setElapsedSec(0);
    setTranscriptLines([]);
    setSuggestions([]);
    setShowReviewPanel(false);
  };

  const isFieldProtected = (fieldKey: ConsultationFieldKey) => {
    const currentValue = String(form[fieldKey] || '').trim();
    return manualFields.has(fieldKey) && currentValue.length > 0;
  };

  const applySuggestion = (item: VoiceSuggestionItem, strategy: 'apply' | 'append') => {
    const existing = String(form[item.fieldKey] || '').trim();
    if (strategy === 'apply' && isFieldProtected(item.fieldKey)) return;

    const nextValue =
      strategy === 'append' && existing
        ? `${existing}\n${item.suggestedValue}`
        : item.suggestedValue;

    setForm((prev) => ({
      ...prev,
      [item.fieldKey]: nextValue,
    }));

    setSuggestions((prev) =>
      prev.map((s) =>
        s.id === item.id
          ? { ...s, status: strategy === 'append' ? 'appended' : 'applied' }
          : s
      )
    );
  };

  const dismissSuggestion = (id: string) => {
    setSuggestions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status: 'dismissed' } : s))
    );
  };

  const updateSuggestionText = (id: string, newText: string) => {
    setSuggestions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, suggestedValue: newText } : s))
    );
  };

  const applyAllSafeFields = () => {
    const updatedForm = { ...form };
    const nextSuggestions = suggestions.map((item) => {
      if (item.status !== 'pending') return item;
      if (isFieldProtected(item.fieldKey)) return item;
      (updatedForm[item.fieldKey] as string) = item.suggestedValue;
      return { ...item, status: 'applied' as const };
    });
    setForm(updatedForm);
    setSuggestions(nextSuggestions);
  };

  const pendingCount = suggestions.filter((s) => s.status === 'pending').length;
  const safePendingCount = suggestions.filter(
    (s) => s.status === 'pending' && !isFieldProtected(s.fieldKey)
  ).length;
  const protectedPendingCount = suggestions.filter(
    (s) => s.status === 'pending' && isFieldProtected(s.fieldKey)
  ).length;

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60)
      .toString()
      .padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const handleQuietAIDiagnosis = () => {
    setAiGenerating(true);
    window.setTimeout(() => {
      const pieces = [
        form.subjective || form.chiefComplaint
          ? `Symptoms: ${form.subjective || form.chiefComplaint}`
          : null,
        form.vaUnaidedOD || form.vaUnaidedOS
          ? `Visual Acuity: OD ${form.vaUnaidedOD || '—'} / OS ${form.vaUnaidedOS || '—'}`
          : null,
        form.iopOD || form.iopOS
          ? `IOP: OD ${form.iopOD || '—'} mmHg / OS ${form.iopOS || '—'} mmHg`
          : null,
        form.assessment || form.diagnosis
          ? `Clinical Impression: ${form.assessment || form.diagnosis}`
          : null,
      ].filter(Boolean);

      setAiSummaryOutput(
        pieces.length > 0
          ? `Formatted Summary (from entered values only):\n• ${pieces.join('\n• ')}`
          : 'Enter clinical findings or record a consultation first. AI only formats provided data and never invents values.'
      );
      setAiGenerating(false);
    }, 450);
  };

  const handleSave = () => {
    onSaveConsultation(selectedPatientId || null, form, mode);
    setSaveToast(
      `Consultation saved to ${
        selectedPatient ? selectedPatient.placeholderLabel : form.patientName || 'new patient chart'
      }.`
    );
    window.setTimeout(() => setSaveToast(null), 4000);
  };

  const handleSendQuickChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickChatInput.trim()) return;
    const q = quickChatInput.trim();
    setQuickChatInput('');
    setQuickChatMessages((prev) => [
      ...prev,
      { role: 'user', text: q },
      {
        role: 'assistant',
        text: 'Clinical reference note: For IOP > 30 mmHg, verify with Goldmann applanation, check angle depth via gonioscopy, and schedule a 1-week pressure recheck after starting topical hypotensives.',
      },
    ]);
  };

  const logRows = useMemo(() => {
    const q = logSearch.trim().toLowerCase();
    return branchPatients
      .filter((p) => p.records.length > 0)
      .filter((p) =>
        q ? p.placeholderLabel.toLowerCase().includes(q) || p.code.toLowerCase().includes(q) : true
      )
      .filter((p) => (logDate ? p.lastVisit.includes(logDate) : true));
  }, [branchPatients, logSearch, logDate]);

  const inputClass =
    'w-full min-h-[46px] px-3.5 rounded-xl border border-slate-200/90 bg-white text-[14.5px] text-clinic-950 placeholder:text-slate-400 focus:border-clinic-600 focus:ring-2 focus:ring-clinic-600/15 focus:outline-none clinical-transition';

  const textareaClass =
    'w-full p-3.5 rounded-xl border border-slate-200/90 bg-white text-[14.5px] text-clinic-950 placeholder:text-slate-400 focus:border-clinic-600 focus:ring-2 focus:ring-clinic-600/15 focus:outline-none clinical-transition leading-relaxed';

  const renderFieldLabel = (label: string, fieldKey?: ConsultationFieldKey) => {
    const protectedField = fieldKey ? isFieldProtected(fieldKey) : false;
    return (
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <label className="text-[13px] font-semibold text-slate-700">{label}</label>
        {protectedField && (recordingStatus === 'recording' || recordingStatus === 'review') && (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-clinic-700">
            <Lock className="w-3 h-3" />
            Typed · Protected
          </span>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Save Toast */}
      {saveToast && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm font-medium flex items-center justify-between gap-3 shadow-sm"
        >
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>{saveToast}</span>
          </div>
          <button
            type="button"
            onClick={() => setSaveToast(null)}
            className="text-emerald-700 hover:text-emerald-900 text-xs font-semibold px-2 py-1"
          >
            Dismiss
          </button>
        </motion.div>
      )}

      {/* CENTERPIECE VOICE RECORDING HERO — The Main Thing on the Consultation Screen */}
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        aria-label="Voice Consultation Recorder"
        className="relative overflow-hidden rounded-[28px] hero-sapphire text-white p-6 sm:p-8"
      >
        <IrisTextureOverlay
          className="absolute -right-20 -bottom-28 w-[380px] h-[380px]"
          opacity={0.18}
        />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          {/* Left Copy & Live Recording Status */}
          <div className="space-y-2.5 max-w-2xl min-w-0">
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              {recordingStatus === 'recording' ? (
                <span className="inline-flex items-center gap-2 font-semibold text-rose-300">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" />
                  Recording Live Consultation
                </span>
              ) : recordingStatus === 'paused' ? (
                <span className="font-semibold text-amber-300">Recording Paused</span>
              ) : recordingStatus === 'processing' ? (
                <span className="font-semibold text-sky-200">
                  Sorting spoken findings into VA, IOP, SOAP &amp; Plan...
                </span>
              ) : recordingStatus === 'review' ? (
                <span className="font-semibold text-emerald-300">
                  Ready for Check · {pendingCount} field{pendingCount === 1 ? '' : 's'} awaiting review
                </span>
              ) : (
                <span className="font-semibold text-sky-200">
                  Hands-Free Consultation Recording · {branchName}
                </span>
              )}

              {(recordingStatus === 'recording' || recordingStatus === 'paused') && (
                <span className="font-mono tabular-nums text-xs px-2.5 py-0.5 rounded-lg bg-white/12 text-white border border-white/15">
                  {formatTimer(elapsedSec)}
                </span>
              )}
            </div>

            <h2 className="text-[26px] sm:text-[32px] font-semibold tracking-tight text-white leading-[1.15]">
              {recordingStatus === 'idle' && 'Record the full consultation with one tap'}
              {recordingStatus === 'recording' && 'Listening — all fields below stay editable'}
              {recordingStatus === 'paused' && 'Recording paused — resume or sort fields'}
              {recordingStatus === 'processing' && 'Organizing optical findings...'}
              {recordingStatus === 'review' && 'Review AI-sorted VA, IOP & SOAP before saving'}
            </h2>

            <p className="text-[13.5px] text-blue-100/80 leading-relaxed">
              {recordingStatus === 'recording'
                ? 'Keep typing VA, IOP, or notes freely at any time. Anything you type manually is locked and will never be overwritten by AI.'
                : 'Built for tablet use over mobile data. Spoken findings are sorted into a review panel so Dra. Kaye checks every value before saving.'}
            </p>

            {/* Demo Audio Selector (subtle dark-glass control so evaluators can test both modes instantly) */}
            {recordingStatus === 'idle' && (
              <div className="pt-1 flex flex-wrap items-center gap-2.5">
                <span className="text-[11.5px] text-blue-200/70">Simulated case audio:</span>
                <select
                  aria-label="Simulated voice consultation case"
                  value={scenarioId}
                  onChange={(e) => {
                    const nextId = e.target.value;
                    setScenarioId(nextId);
                    const sc = VOICE_SCENARIOS.find((v) => v.id === nextId);
                    if (sc) setMode(sc.recommendedMode);
                  }}
                  className="min-h-[38px] px-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-medium text-white focus:outline-none cursor-pointer"
                >
                  {VOICE_SCENARIOS.map((sc) => (
                    <option key={sc.id} value={sc.id} className="text-slate-900">
                      {sc.title}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* RIGHT: DOMINANT BIG RECORD BUTTON */}
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {recordingStatus === 'idle' && (
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={startRecording}
                className="w-full sm:w-auto min-h-[76px] pl-4 pr-8 rounded-2xl bg-white hover:bg-blue-50 text-clinic-950 shadow-2xl shadow-[#040B1A]/45 flex items-center gap-4 clinical-transition group"
              >
                <span className="relative w-12 h-12 rounded-full bg-rose-600 group-hover:bg-rose-500 text-white flex items-center justify-center shrink-0 shadow-lg shadow-rose-600/35 transition-colors">
                  <Mic className="w-6 h-6" />
                </span>
                <div className="text-left">
                  <div className="text-[18px] font-bold tracking-tight leading-tight text-clinic-950">
                    Record Consultation
                  </div>
                  <div className="text-[12px] text-slate-500 mt-0.5">
                    Tap once · Speak naturally
                  </div>
                </div>
              </motion.button>
            )}

            {(recordingStatus === 'recording' || recordingStatus === 'paused') && (
              <div className="flex flex-wrap items-center gap-3">
                {recordingStatus === 'recording' && (
                  <div className="hidden sm:flex items-center gap-1.5 h-12 px-4 rounded-2xl bg-white/10 border border-white/15">
                    {[0, 110, 220, 70, 180, 290, 130, 240].map((delay, i) => (
                      <span
                        key={i}
                        className="w-1 h-6 rounded-full bg-sky-300 voice-bar"
                        style={{ animationDelay: `${delay}ms` }}
                      />
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  onClick={pauseOrResumeRecording}
                  className="min-h-[60px] px-5 rounded-2xl bg-white/12 hover:bg-white/20 border border-white/20 text-white text-[14.5px] font-semibold inline-flex items-center gap-2 clinical-transition active:scale-[0.98]"
                >
                  {recordingStatus === 'recording' ? (
                    <>
                      <Pause className="w-4 h-4" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4" />
                      <span>Resume</span>
                    </>
                  )}
                </button>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={stopAndProcessRecording}
                  className="relative min-h-[60px] px-6 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white text-[15px] font-bold inline-flex items-center gap-2.5 shadow-xl shadow-rose-950/40 clinical-transition"
                >
                  {recordingStatus === 'recording' && (
                    <span className="absolute -inset-1 rounded-2xl border-2 border-rose-400/60 iris-pulse pointer-events-none" />
                  )}
                  <Square className="w-4 h-4 fill-current" />
                  <span>Stop &amp; Review Fields</span>
                </motion.button>
              </div>
            )}

            {recordingStatus === 'processing' && (
              <div className="min-h-[60px] px-6 rounded-2xl bg-white/15 border border-white/20 text-white text-sm font-semibold inline-flex items-center gap-2.5">
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Sorting optical notes...</span>
              </div>
            )}

            {recordingStatus === 'review' && (
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowReviewPanel((v) => !v)}
                  className="min-h-[56px] px-6 rounded-2xl bg-white hover:bg-blue-50 text-clinic-950 text-[15px] font-bold inline-flex items-center gap-2 shadow-lg clinical-transition active:scale-[0.98]"
                >
                  <FileCheck2 className="w-5 h-5 text-clinic-700" />
                  <span>
                    {showReviewPanel ? 'Hide Review Panel' : `Review AI Fields (${pendingCount})`}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={resetVoiceSession}
                  className="min-h-[56px] px-4 rounded-2xl bg-white/10 hover:bg-white/18 border border-white/20 text-white text-sm font-medium clinical-transition"
                >
                  Record Again
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Live Streaming Transcript Strip */}
        {(recordingStatus === 'recording' || recordingStatus === 'paused') &&
          transcriptLines.length > 0 && (
            <div className="relative z-10 mt-5 pt-4 border-t border-white/15">
              <div className="text-[11px] font-mono tracking-wider text-sky-200/80 mb-1">
                Live Transcript
              </div>
              <p className="text-[13.5px] text-blue-50/95 leading-relaxed">
                {transcriptLines.join(' ')}
              </p>
            </div>
          )}
      </motion.section>

      {/* COMPACT TINTED CONTEXT BAR: Existing Patient Picker + SOAP / Baseline Switch */}
      <section className="card-tinted rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex-1 min-w-0">
            <label
              htmlFor="existing-patient-picker"
              className="block text-[12px] font-semibold text-slate-500 mb-1.5"
            >
              Select Existing Patient (Optional)
            </label>
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
              <div className="relative flex-1 min-w-[220px]">
                <User className="w-4 h-4 text-clinic-700 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  id="existing-patient-picker"
                  value={selectedPatientId}
                  onChange={(e) => handleSelectPatient(e.target.value)}
                  className="w-full min-h-[46px] pl-10 pr-4 rounded-xl border border-slate-300/70 bg-white text-[14px] font-semibold text-clinic-950 focus:border-clinic-600 focus:outline-none shadow-2xs"
                >
                  <option value="">Walk-in / New Patient (Optional)</option>
                  {branchPatients.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.placeholderLabel} · {p.code} ({p.age}y {p.sex})
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={() => setShowDemographics((v) => !v)}
                className="min-h-[46px] px-4 rounded-xl border border-slate-300/70 bg-white hover:bg-slate-50 text-[13px] font-semibold text-slate-700 inline-flex items-center gap-2 whitespace-nowrap shrink-0 clinical-transition"
              >
                <UserPlus className="w-4 h-4 text-slate-500" />
                <span>{showDemographics ? 'Hide Details' : 'Patient Details'}</span>
                {showDemographics ? (
                  <ChevronUp className="w-4 h-4 text-slate-400" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-400" />
                )}
              </button>
            </div>
          </div>

          {/* SOAP Mode / Baseline Examination Switch */}
          <div className="lg:w-[390px] shrink-0">
            <div className="text-[12px] font-semibold text-slate-500 mb-1.5">
              Consultation Mode
            </div>
            <div className="grid grid-cols-2 p-1 bg-slate-200/75 rounded-xl gap-1">
              <button
                type="button"
                onClick={() => setMode('soap')}
                className={`min-h-[44px] px-3 rounded-lg text-left clinical-transition flex flex-col justify-center ${
                  mode === 'soap'
                    ? 'bg-white text-clinic-950 shadow-sm font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span className="text-[13px] font-semibold leading-tight">SOAP Mode</span>
                <span className="text-[11px] text-slate-500 leading-tight mt-0.5 truncate">
                  Subjective, Objective, Assessment
                </span>
              </button>
              <button
                type="button"
                onClick={() => setMode('baseline')}
                className={`min-h-[44px] px-3 rounded-lg text-left clinical-transition flex flex-col justify-center ${
                  mode === 'baseline'
                    ? 'bg-white text-clinic-950 shadow-sm font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span className="text-[13px] font-semibold leading-tight">
                  Baseline Examination
                </span>
                <span className="text-[11px] text-slate-500 leading-tight mt-0.5 truncate">
                  Complete eye exam form
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Selected Patient Quick Ribbon */}
        {selectedPatient && !showDemographics && (
          <div className="pt-3 border-t border-slate-200/70 flex flex-wrap items-center justify-between gap-2 text-[13px] text-slate-600">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold text-clinic-950">
                {selectedPatient.placeholderLabel}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{selectedPatient.code}</span>
              <span aria-hidden="true">·</span>
              <span>
                {selectedPatient.age}y {selectedPatient.sex}
              </span>
              <span aria-hidden="true">·</span>
              <span>Allergies: {selectedPatient.allergies}</span>
            </div>
            <button
              type="button"
              onClick={() => onOpenPatientDrawer(selectedPatient)}
              className="text-clinic-700 hover:text-clinic-900 font-semibold inline-flex items-center gap-1"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Past Records ({selectedPatient.records.length})</span>
            </button>
          </div>
        )}

        {/* Collapsible Patient Demographics */}
        {showDemographics && (
          <div className="pt-4 border-t border-slate-200/70 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              {renderFieldLabel('Full Name / Placeholder *', 'patientName')}
              <input
                type="text"
                value={form.patientName}
                onChange={(e) => handleManualFieldChange('patientName', e.target.value)}
                placeholder="e.g., Patient Record H (Redacted)"
                className={inputClass}
              />
            </div>
            <div>
              {renderFieldLabel('Date of Birth', 'dateOfBirth')}
              <input
                type="date"
                value={form.dateOfBirth}
                onChange={(e) => handleManualFieldChange('dateOfBirth', e.target.value)}
                className={inputClass}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                {renderFieldLabel('Age *', 'age')}
                <input
                  type="number"
                  value={form.age}
                  onChange={(e) => handleManualFieldChange('age', e.target.value)}
                  placeholder="Age"
                  className={inputClass}
                />
              </div>
              <div>
                {renderFieldLabel('Sex *', 'sex')}
                <select
                  value={form.sex}
                  onChange={(e) =>
                    handleManualFieldChange('sex', e.target.value as '' | 'Female' | 'Male')
                  }
                  className={inputClass}
                >
                  <option value="">Select</option>
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                </select>
              </div>
            </div>
            <div>
              {renderFieldLabel('Contact No.', 'contactNo')}
              <input
                type="text"
                value={form.contactNo}
                onChange={(e) => handleManualFieldChange('contactNo', e.target.value)}
                placeholder="[Contact Placeholder]"
                className={inputClass}
              />
            </div>
            <div>
              {renderFieldLabel('Occupation', 'occupation')}
              <input
                type="text"
                value={form.occupation}
                onChange={(e) => handleManualFieldChange('occupation', e.target.value)}
                placeholder="Occupation"
                className={inputClass}
              />
            </div>
            <div>
              {renderFieldLabel('Address', 'address')}
              <input
                type="text"
                value={form.address}
                onChange={(e) => handleManualFieldChange('address', e.target.value)}
                placeholder="City / Barangay [Placeholder]"
                className={inputClass}
              />
            </div>
          </div>
        )}
      </section>

      {/* MAIN WORKSPACE SPLIT: Editable Clinical Form + Sticky Voice AI Review Panel */}
      <div
        className={`grid grid-cols-1 gap-6 items-start ${
          showReviewPanel && suggestions.length > 0 ? 'xl:grid-cols-12' : ''
        }`}
      >
        <div
          className={`space-y-6 ${
            showReviewPanel && suggestions.length > 0 ? 'xl:col-span-7' : ''
          }`}
        >
          {/* OD / OS Quick Optical Vitals Bar (Visible in SOAP; full suite in Baseline) */}
          {mode === 'soap' && (
            <section className="card-surface rounded-2xl p-5 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 border-b border-slate-100">
                <div>
                  <h3 className="text-[16px] font-semibold text-clinic-950">
                    Optical Vitals &amp; SOAP Note
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    OD (Right · Blue) &amp; OS (Left · Teal) · IOP automatically highlights above 21 mmHg
                  </p>
                </div>
                <input
                  type="date"
                  aria-label="Date of Consultation"
                  value={form.consultationDate}
                  onChange={(e) => handleManualFieldChange('consultationDate', e.target.value)}
                  className="min-h-[40px] px-3 rounded-xl border border-slate-200 text-xs font-mono tabular-nums text-slate-700"
                />
              </div>

              {/* Color-Coded OD (Sapphire) & OS (Teal) Panels */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* OD Right Eye Panel */}
                <div className="rounded-2xl bg-od-50/75 border border-od-100 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-od-700 font-mono tracking-wide">
                      OD · Right Eye
                    </span>
                    {iopOdTone.level !== 'empty' && (
                      <span
                        className={`text-[11.5px] font-semibold inline-flex items-center gap-1 ${iopOdTone.textClass}`}
                      >
                        {(iopOdTone.level === 'critical' || iopOdTone.level === 'elevated') && (
                          <AlertTriangle className="w-3.5 h-3.5" />
                        )}
                        {iopOdTone.label}
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      {renderFieldLabel('VA (OD)', 'vaUnaidedOD')}
                      <input
                        type="text"
                        value={form.vaUnaidedOD}
                        onChange={(e) => handleManualFieldChange('vaUnaidedOD', e.target.value)}
                        placeholder="20/40"
                        className={`${inputClass} font-mono tabular-nums`}
                      />
                    </div>
                    <div>
                      {renderFieldLabel('IOP (mmHg)', 'iopOD')}
                      <input
                        type="text"
                        value={form.iopOD}
                        onChange={(e) => handleManualFieldChange('iopOD', e.target.value)}
                        placeholder="e.g. 16"
                        className={`w-full min-h-[46px] px-3.5 rounded-xl border font-mono tabular-nums text-[14.5px] font-semibold focus:outline-none clinical-transition ${iopOdTone.surfaceClass} ${iopOdTone.borderClass} ${iopOdTone.textClass}`}
                      />
                    </div>
                  </div>
                </div>

                {/* OS Left Eye Panel */}
                <div className="rounded-2xl bg-os-50/75 border border-os-100 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-os-700 font-mono tracking-wide">
                      OS · Left Eye
                    </span>
                    {iopOsTone.level !== 'empty' && (
                      <span
                        className={`text-[11.5px] font-semibold inline-flex items-center gap-1 ${iopOsTone.textClass}`}
                      >
                        {(iopOsTone.level === 'critical' || iopOsTone.level === 'elevated') && (
                          <AlertTriangle className="w-3.5 h-3.5" />
                        )}
                        {iopOsTone.label}
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      {renderFieldLabel('VA (OS)', 'vaUnaidedOS')}
                      <input
                        type="text"
                        value={form.vaUnaidedOS}
                        onChange={(e) => handleManualFieldChange('vaUnaidedOS', e.target.value)}
                        placeholder="20/30"
                        className={`${inputClass} font-mono tabular-nums`}
                      />
                    </div>
                    <div>
                      {renderFieldLabel('IOP (mmHg)', 'iopOS')}
                      <input
                        type="text"
                        value={form.iopOS}
                        onChange={(e) => handleManualFieldChange('iopOS', e.target.value)}
                        placeholder="e.g. 15"
                        className={`w-full min-h-[46px] px-3.5 rounded-xl border font-mono tabular-nums text-[14.5px] font-semibold focus:outline-none clinical-transition ${iopOsTone.surfaceClass} ${iopOsTone.borderClass} ${iopOsTone.textClass}`}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* SOAP Fields */}
              <div className="space-y-4 pt-1">
                <div>
                  {renderFieldLabel('Subjective (Chief Complaint)', 'subjective')}
                  <textarea
                    rows={3}
                    value={form.subjective}
                    onChange={(e) => handleManualFieldChange('subjective', e.target.value)}
                    placeholder="Patient-reported symptoms, onset, duration, context..."
                    className={textareaClass}
                  />
                </div>

                <div>
                  {renderFieldLabel('Objective (Findings)', 'objective')}
                  <textarea
                    rows={3}
                    value={form.objective}
                    onChange={(e) => handleManualFieldChange('objective', e.target.value)}
                    placeholder="Examination findings, slit lamp, fundus, measurements, tests..."
                    className={`${textareaClass} font-mono text-[13.5px]`}
                  />
                </div>

                <div>
                  {renderFieldLabel('Assessment (Diagnosis)', 'assessment')}
                  <textarea
                    rows={2}
                    value={form.assessment}
                    onChange={(e) => handleManualFieldChange('assessment', e.target.value)}
                    placeholder="Clinical impression, differential diagnosis..."
                    className={textareaClass}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    {renderFieldLabel('Management / Plan', 'management')}
                    <textarea
                      rows={3}
                      value={form.management}
                      onChange={(e) => handleManualFieldChange('management', e.target.value)}
                      placeholder="Medications, diagnostic requests, procedures..."
                      className={textareaClass}
                    />
                  </div>
                  <div>
                    {renderFieldLabel('Follow-up', 'followUp')}
                    <textarea
                      rows={3}
                      value={form.followUp}
                      onChange={(e) => handleManualFieldChange('followUp', e.target.value)}
                      placeholder="Return interval, repeat IOP timing, precautions..."
                      className={textareaClass}
                    />
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* BASELINE EXAMINATION MODE */}
          {mode === 'baseline' && (
            <div className="space-y-6">
              <section className="card-surface rounded-2xl p-5 sm:p-6">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-[16px] font-semibold text-clinic-950">Chief Complaint</h3>
                  <input
                    type="date"
                    aria-label="Date of Consultation"
                    value={form.consultationDate}
                    onChange={(e) => handleManualFieldChange('consultationDate', e.target.value)}
                    className="min-h-[40px] px-3 rounded-xl border border-slate-200 text-xs font-mono tabular-nums text-slate-700"
                  />
                </div>
                {renderFieldLabel("Patient's Main Complaint", 'chiefComplaint')}
                <textarea
                  rows={2}
                  value={form.chiefComplaint}
                  onChange={(e) => handleManualFieldChange('chiefComplaint', e.target.value)}
                  placeholder="Patient's main complaint..."
                  className={textareaClass}
                />
              </section>

              {/* Baseline Visual Acuity & IOP with OD (Blue) / OS (Teal) Color Coding */}
              <section className="card-surface rounded-2xl p-5 sm:p-6 space-y-6">
                <div className="pb-3.5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-[16px] font-semibold text-clinic-950">
                      Baseline Examinations
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Color-coded OD (Right · Blue) &amp; OS (Left · Teal) measurements with high-IOP flagging
                    </p>
                  </div>
                  <div className="w-40">
                    <input
                      type="text"
                      value={form.iopTime}
                      onChange={(e) => handleManualFieldChange('iopTime', e.target.value)}
                      placeholder="IOP Time (2:15 PM)"
                      className="w-full min-h-[38px] px-3 rounded-xl border border-slate-200 text-xs font-mono tabular-nums"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* OD Right Eye Complete Block */}
                  <div className="rounded-2xl bg-od-50/70 border border-od-100 p-4 sm:p-5 space-y-3.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-od-700 font-mono tracking-wide">
                        OD · Right Eye
                      </span>
                      {iopOdTone.level !== 'empty' && (
                        <span className={`text-xs font-semibold ${iopOdTone.textClass}`}>
                          {iopOdTone.label}
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        {renderFieldLabel('Unaided VA', 'vaUnaidedOD')}
                        <input
                          type="text"
                          value={form.vaUnaidedOD}
                          onChange={(e) => handleManualFieldChange('vaUnaidedOD', e.target.value)}
                          placeholder="20/100"
                          className={`${inputClass} font-mono tabular-nums`}
                        />
                      </div>
                      <div>
                        {renderFieldLabel('Pinhole VA', 'vaPinholeOD')}
                        <input
                          type="text"
                          value={form.vaPinholeOD}
                          onChange={(e) => handleManualFieldChange('vaPinholeOD', e.target.value)}
                          placeholder="20/40"
                          className={`${inputClass} font-mono tabular-nums`}
                        />
                      </div>
                      <div>
                        {renderFieldLabel('IOP (mmHg)', 'iopOD')}
                        <input
                          type="text"
                          value={form.iopOD}
                          onChange={(e) => handleManualFieldChange('iopOD', e.target.value)}
                          placeholder="15"
                          className={`w-full min-h-[46px] px-3.5 rounded-xl border font-mono tabular-nums text-[14.5px] font-semibold focus:outline-none clinical-transition ${iopOdTone.surfaceClass} ${iopOdTone.borderClass} ${iopOdTone.textClass}`}
                        />
                      </div>
                      <div>
                        {renderFieldLabel('Refraction (20/)', 'refractionOD')}
                        <input
                          type="text"
                          value={form.refractionOD}
                          onChange={(e) => handleManualFieldChange('refractionOD', e.target.value)}
                          placeholder="-1.50 -0.75 x 90"
                          className={`${inputClass} font-mono`}
                        />
                      </div>
                    </div>
                  </div>

                  {/* OS Left Eye Complete Block */}
                  <div className="rounded-2xl bg-os-50/70 border border-os-100 p-4 sm:p-5 space-y-3.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-os-700 font-mono tracking-wide">
                        OS · Left Eye
                      </span>
                      {iopOsTone.level !== 'empty' && (
                        <span className={`text-xs font-semibold ${iopOsTone.textClass}`}>
                          {iopOsTone.label}
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        {renderFieldLabel('Unaided VA', 'vaUnaidedOS')}
                        <input
                          type="text"
                          value={form.vaUnaidedOS}
                          onChange={(e) => handleManualFieldChange('vaUnaidedOS', e.target.value)}
                          placeholder="20/50"
                          className={`${inputClass} font-mono tabular-nums`}
                        />
                      </div>
                      <div>
                        {renderFieldLabel('Pinhole VA', 'vaPinholeOS')}
                        <input
                          type="text"
                          value={form.vaPinholeOS}
                          onChange={(e) => handleManualFieldChange('vaPinholeOS', e.target.value)}
                          placeholder="20/30"
                          className={`${inputClass} font-mono tabular-nums`}
                        />
                      </div>
                      <div>
                        {renderFieldLabel('IOP (mmHg)', 'iopOS')}
                        <input
                          type="text"
                          value={form.iopOS}
                          onChange={(e) => handleManualFieldChange('iopOS', e.target.value)}
                          placeholder="14"
                          className={`w-full min-h-[46px] px-3.5 rounded-xl border font-mono tabular-nums text-[14.5px] font-semibold focus:outline-none clinical-transition ${iopOsTone.surfaceClass} ${iopOsTone.borderClass} ${iopOsTone.textClass}`}
                        />
                      </div>
                      <div>
                        {renderFieldLabel('Refraction (20/)', 'refractionOS')}
                        <input
                          type="text"
                          value={form.refractionOS}
                          onChange={(e) => handleManualFieldChange('refractionOS', e.target.value)}
                          placeholder="-0.75 -0.50 x 85"
                          className={`${inputClass} font-mono`}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Slit Lamp & Posterior Segment */}
                <div className="pt-5 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <h4 className="text-sm font-semibold text-clinic-950">Slit Lamp</h4>
                    <div>
                      {renderFieldLabel('Lids / Lashes', 'lidsLashes')}
                      <input
                        type="text"
                        value={form.lidsLashes}
                        onChange={(e) => handleManualFieldChange('lidsLashes', e.target.value)}
                        placeholder="Quiet, normal position..."
                        className={inputClass}
                      />
                    </div>
                    <div>
                      {renderFieldLabel('Conjunctiva', 'conjunctiva')}
                      <input
                        type="text"
                        value={form.conjunctiva}
                        onChange={(e) => handleManualFieldChange('conjunctiva', e.target.value)}
                        placeholder="White and quiet..."
                        className={inputClass}
                      />
                    </div>
                    <div>
                      {renderFieldLabel('Cornea', 'cornea')}
                      <input
                        type="text"
                        value={form.cornea}
                        onChange={(e) => handleManualFieldChange('cornea', e.target.value)}
                        placeholder="Clear, no epithelial defect..."
                        className={inputClass}
                      />
                    </div>
                    <div>
                      {renderFieldLabel('Anterior Chamber', 'anteriorChamber')}
                      <input
                        type="text"
                        value={form.anteriorChamber}
                        onChange={(e) =>
                          handleManualFieldChange('anteriorChamber', e.target.value)
                        }
                        placeholder="Deep and quiet..."
                        className={inputClass}
                      />
                    </div>
                    <div>
                      {renderFieldLabel('Lens', 'lens')}
                      <input
                        type="text"
                        value={form.lens}
                        onChange={(e) => handleManualFieldChange('lens', e.target.value)}
                        placeholder="Clear / NS grade / PCIOL..."
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h4 className="text-sm font-semibold text-clinic-950">
                      Posterior Segment / Fundus
                    </h4>
                    <div>
                      {renderFieldLabel('Optic Disc', 'opticDisc')}
                      <input
                        type="text"
                        value={form.opticDisc}
                        onChange={(e) => handleManualFieldChange('opticDisc', e.target.value)}
                        placeholder="Pink, distinct margins..."
                        className={inputClass}
                      />
                    </div>
                    <div>
                      {renderFieldLabel('Macula', 'macula')}
                      <input
                        type="text"
                        value={form.macula}
                        onChange={(e) => handleManualFieldChange('macula', e.target.value)}
                        placeholder="Flat, good foveal reflex..."
                        className={inputClass}
                      />
                    </div>
                    <div>
                      {renderFieldLabel('C/D Ratio', 'cdRatio')}
                      <input
                        type="text"
                        value={form.cdRatio}
                        onChange={(e) => handleManualFieldChange('cdRatio', e.target.value)}
                        placeholder="0.3 OD / 0.3 OS"
                        className={`${inputClass} font-mono tabular-nums`}
                      />
                    </div>
                    <div>
                      {renderFieldLabel('Vessels', 'vessels')}
                      <input
                        type="text"
                        value={form.vessels}
                        onChange={(e) => handleManualFieldChange('vessels', e.target.value)}
                        placeholder="Normal A/V ratio..."
                        className={inputClass}
                      />
                    </div>
                    <div>
                      {renderFieldLabel('Periphery', 'periphery')}
                      <input
                        type="text"
                        value={form.periphery}
                        onChange={(e) => handleManualFieldChange('periphery', e.target.value)}
                        placeholder="Attached 360°..."
                        className={inputClass}
                      />
                    </div>
                  </div>
                </div>
              </section>

              <section className="card-surface rounded-2xl p-5 sm:p-6 space-y-4">
                <h3 className="text-[16px] font-semibold text-clinic-950">
                  Diagnosis, Management &amp; Follow-up
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    {renderFieldLabel('Final Diagnosis', 'diagnosis')}
                    <textarea
                      rows={3}
                      value={form.diagnosis}
                      onChange={(e) => handleManualFieldChange('diagnosis', e.target.value)}
                      placeholder="Final clinical diagnosis..."
                      className={textareaClass}
                    />
                  </div>
                  <div>
                    {renderFieldLabel('Management', 'management')}
                    <textarea
                      rows={3}
                      value={form.management}
                      onChange={(e) => handleManualFieldChange('management', e.target.value)}
                      placeholder="Treatment plan, medications, surgical workup..."
                      className={textareaClass}
                    />
                  </div>
                </div>
                <div>
                  {renderFieldLabel('Follow-up', 'followUp')}
                  <input
                    type="text"
                    value={form.followUp}
                    onChange={(e) => handleManualFieldChange('followUp', e.target.value)}
                    placeholder="e.g., Return in 2 weeks with biometry and medical clearance"
                    className={inputClass}
                  />
                </div>
              </section>
            </div>
          )}

          {/* Medical & Eye History Card (Tinted recessed surface for visual variety) */}
          <section className="card-tinted rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-slate-200/70">
              <div>
                <h3 className="text-[15.5px] font-semibold text-clinic-950">
                  Relevant Medical &amp; Eye History
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  One-tap systemic checkboxes — zero typing for standard intake
                </p>
              </div>
              <div className="flex items-center p-1 bg-slate-200/75 rounded-xl">
                <button
                  type="button"
                  onClick={() => setHistoryMode('structured')}
                  className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold clinical-transition ${
                    historyMode === 'structured'
                      ? 'bg-white text-clinic-950 shadow-2xs'
                      : 'text-slate-600'
                  }`}
                >
                  Structured
                </button>
                <button
                  type="button"
                  onClick={() => setHistoryMode('simple')}
                  className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold clinical-transition ${
                    historyMode === 'simple'
                      ? 'bg-white text-clinic-950 shadow-2xs'
                      : 'text-slate-600'
                  }`}
                >
                  Simple
                </button>
              </div>
            </div>

            {historyMode === 'structured' ? (
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  {MEDICAL_CONDITIONS.map((cond) => {
                    const active = form.conditions.includes(cond);
                    return (
                      <button
                        key={cond}
                        type="button"
                        onClick={() => toggleCondition(cond)}
                        className={`min-h-[44px] px-4 rounded-xl border text-[13.5px] font-medium inline-flex items-center gap-2 clinical-transition active:scale-[0.98] ${
                          active
                            ? 'border-clinic-700 bg-clinic-700 text-white shadow-xs'
                            : 'border-slate-300/70 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {active && <Check className="w-3.5 h-3.5" />}
                        <span>{cond}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    {renderFieldLabel('Medications', 'medications')}
                    <textarea
                      rows={2}
                      value={form.medications}
                      onChange={(e) => handleManualFieldChange('medications', e.target.value)}
                      placeholder="Current systemic or eye medications..."
                      className={textareaClass}
                    />
                  </div>
                  <div>
                    {renderFieldLabel('Allergies', 'allergies')}
                    <textarea
                      rows={2}
                      value={form.allergies}
                      onChange={(e) => handleManualFieldChange('allergies', e.target.value)}
                      placeholder="Drug or environmental allergies..."
                      className={textareaClass}
                    />
                  </div>
                </div>

                <div>
                  {renderFieldLabel('Previous Eye History / Surgery / Trauma', 'eyeHistory')}
                  <textarea
                    rows={2}
                    value={form.eyeHistory}
                    onChange={(e) => handleManualFieldChange('eyeHistory', e.target.value)}
                    placeholder="Prior cataract surgery, laser, trauma, glasses wear..."
                    className={textareaClass}
                  />
                </div>
              </div>
            ) : (
              <div>
                {renderFieldLabel('Relevant Medical & Eye History (Free Note)', 'simpleHistory')}
                <textarea
                  rows={3}
                  value={form.simpleHistory}
                  onChange={(e) => handleManualFieldChange('simpleHistory', e.target.value)}
                  placeholder="Enter concise systemic history, medications, allergies, and prior eye history..."
                  className={textareaClass}
                />
              </div>
            )}
          </section>

          {/* Fundus & Consultation Images */}
          <section className="card-surface rounded-2xl p-5 sm:p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-clinic-50 text-clinic-700 flex items-center justify-center shrink-0">
                  <Camera className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-[15px] font-semibold text-clinic-950">Fundus Imaging</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {selectedPatient
                      ? `Ready to attach fundus scans for ${selectedPatient.placeholderLabel} (DR / AMD screening).`
                      : 'Select or register a patient above to enable fundus upload and DR/AMD screening.'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={!selectedPatient}
                onClick={() =>
                  setUploadedImages((prev) => [...prev, `Fundus_OD_${prev.length + 1}.jpg`])
                }
                className="min-h-[44px] px-4 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-45 whitespace-nowrap shrink-0"
              >
                Attach Fundus Scan
              </button>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-800">Consultation Images</span>
                <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer min-h-[36px]">
                  <input
                    type="checkbox"
                    checked={includeImagesInPrint}
                    onChange={(e) => setIncludeImagesInPrint(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300 text-clinic-700"
                  />
                  <span>Include in print</span>
                </label>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setUploadedImages((prev) => [
                      ...prev,
                      `SlitLamp_Capture_${prev.length + 1}.jpg`,
                    ])
                  }
                  className="w-28 h-24 rounded-xl border border-dashed border-slate-300 hover:border-clinic-600 hover:bg-clinic-50/40 flex flex-col items-center justify-center gap-1.5 text-slate-500 hover:text-clinic-700 clinical-transition"
                >
                  <ImagePlus className="w-5 h-5" />
                  <span className="text-xs font-medium">Upload</span>
                </button>

                {uploadedImages.map((img, i) => (
                  <div
                    key={`${img}-${i}`}
                    className="h-24 px-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col justify-between py-2.5 min-w-[140px]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-mono text-clinic-700">Attached</span>
                      <button
                        type="button"
                        onClick={() =>
                          setUploadedImages((prev) => prev.filter((_, idx) => idx !== i))
                        }
                        aria-label="Remove image"
                        className="text-slate-400 hover:text-slate-700"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="text-xs font-medium text-slate-800 truncate">{img}</div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* SUBDUED AI Diagnosis Assistant (Kept, intentionally secondary) */}
          <section className="card-tinted rounded-2xl p-4 sm:p-5 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                <div>
                  <div className="text-[13.5px] font-semibold text-slate-700">
                    AI Diagnosis Assistant (Optional)
                  </div>
                  <p className="text-xs text-slate-500">
                    Organizes only the values you entered. Never invents symptoms or measurements.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleQuietAIDiagnosis}
                disabled={aiGenerating}
                className="min-h-[42px] px-4 rounded-xl border border-slate-300/80 bg-white hover:bg-slate-50 text-slate-700 text-[13px] font-semibold whitespace-nowrap shrink-0 clinical-transition"
              >
                {aiGenerating ? 'Formatting...' : 'Generate AI Summary'}
              </button>
            </div>

            {aiSummaryOutput && (
              <div className="p-3.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-700 whitespace-pre-line leading-relaxed flex items-start justify-between gap-3">
                <span>{aiSummaryOutput}</span>
                <button
                  type="button"
                  onClick={() => setAiSummaryOutput(null)}
                  className="text-slate-400 hover:text-slate-700 shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
          </section>

          {/* Save & Print Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <motion.button
                type="button"
                whileTap={{ scale: 0.98 }}
                onClick={handleSave}
                className="min-h-[54px] px-7 rounded-2xl bg-clinic-700 hover:bg-clinic-800 text-white text-[15px] font-semibold inline-flex items-center gap-2.5 shadow-md shadow-clinic-900/20 clinical-transition"
              >
                <Save className="w-4 h-4" />
                <span>Save Consultation</span>
              </motion.button>

              <button
                type="button"
                onClick={() => setShowPrintPreview(true)}
                className="min-h-[54px] px-5 rounded-2xl bg-white border border-slate-300/80 hover:bg-slate-50 text-clinic-950 text-[14.5px] font-semibold inline-flex items-center gap-2 shadow-2xs clinical-transition"
              >
                <Printer className="w-4 h-4 text-slate-500" />
                <span>Print Consultation</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowQuickChat(true)}
              className="min-h-[48px] px-4 rounded-xl text-slate-600 hover:text-clinic-800 hover:bg-white/80 text-[13.5px] font-medium inline-flex items-center gap-2 clinical-transition"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Quick Reference</span>
            </button>
          </div>
        </div>

        {/* STICKY AI VOICE REVIEW PANEL (Animated entry, Non-Overwriting Protection) */}
        {showReviewPanel && suggestions.length > 0 && (
          <motion.aside
            initial={{ opacity: 0, x: 14 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            aria-label="AI Voice Review Panel"
            className="xl:col-span-5 xl:sticky xl:top-[84px] card-surface rounded-2xl border-clinic-200 overflow-hidden flex flex-col max-h-[calc(100vh-106px)]"
          >
            <div className="px-5 py-4 bg-gradient-to-r from-[#0B2147] to-[#133A7C] text-white flex items-start justify-between gap-3 shrink-0">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-sky-200">
                  <ShieldCheck className="w-4 h-4 text-sky-300" />
                  <span>Voice Review Panel · Check Before Saving</span>
                </div>
                <p className="text-xs text-blue-100/85 mt-1">
                  {safePendingCount} safe field{safePendingCount === 1 ? '' : 's'} ready ·{' '}
                  {protectedPendingCount} protected (your typed text is locked)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowReviewPanel(false)}
                aria-label="Collapse review panel"
                className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-xl text-blue-200 hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {safePendingCount > 0 && (
              <div className="px-5 py-3 border-b border-slate-200/75 bg-[#F4F7FC] flex items-center justify-between gap-3 shrink-0">
                <span className="text-xs text-slate-600">
                  Applies to empty fields only — skips typed text
                </span>
                <button
                  type="button"
                  onClick={applyAllSafeFields}
                  className="min-h-[42px] px-4 rounded-xl bg-clinic-700 hover:bg-clinic-800 text-white text-xs font-semibold whitespace-nowrap shrink-0 shadow-xs active:scale-[0.98]"
                >
                  Apply {safePendingCount} Safe Field{safePendingCount === 1 ? '' : 's'}
                </button>
              </div>
            )}

            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#F8FAFD]">
              {suggestions.map((item) => {
                const isProtected = isFieldProtected(item.fieldKey);
                const existingTyped = String(form[item.fieldKey] || '').trim();
                const isEditing = editingSuggestionId === item.id;
                const iopTone =
                  item.category === 'IOP' ? getIopClinicalTone(item.suggestedValue) : null;

                return (
                  <div
                    key={item.id}
                    className={`rounded-xl border p-4 space-y-2.5 clinical-transition ${
                      item.status === 'applied' || item.status === 'appended'
                        ? 'bg-emerald-50/70 border-emerald-200'
                        : item.status === 'dismissed'
                        ? 'bg-slate-100/70 border-slate-200/70 opacity-60'
                        : isProtected
                        ? 'bg-amber-50/80 border-amber-300'
                        : 'bg-white border-slate-200/90 shadow-2xs'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-xs font-semibold text-clinic-950 flex items-center gap-1.5">
                        <span className="text-clinic-700 font-mono">{item.category}</span>
                        <span className="text-slate-300" aria-hidden="true">
                          ·
                        </span>
                        <span>{item.label}</span>
                      </div>

                      {item.status === 'applied' && (
                        <span className="text-[11.5px] font-semibold text-emerald-700 inline-flex items-center gap-1">
                          <Check className="w-3.5 h-3.5" /> Applied
                        </span>
                      )}
                      {item.status === 'appended' && (
                        <span className="text-[11.5px] font-semibold text-emerald-700 inline-flex items-center gap-1">
                          <Check className="w-3.5 h-3.5" /> Appended
                        </span>
                      )}
                      {item.status === 'dismissed' && (
                        <span className="text-[11.5px] text-slate-500">Dismissed</span>
                      )}
                      {item.status === 'pending' && isProtected && (
                        <span className="text-[11.5px] font-semibold text-amber-800 inline-flex items-center gap-1">
                          <Lock className="w-3 h-3" /> Typed Protected
                        </span>
                      )}
                      {item.status === 'pending' &&
                        !isProtected &&
                        iopTone &&
                        (iopTone.level === 'critical' || iopTone.level === 'elevated') && (
                          <span className={`text-[11.5px] font-semibold ${iopTone.textClass}`}>
                            {iopTone.label}
                          </span>
                        )}
                    </div>

                    {item.status === 'pending' && isProtected && (
                      <div className="p-2.5 rounded-lg bg-white border border-amber-200 text-xs">
                        <div className="text-[11px] font-semibold text-slate-500 mb-0.5">
                          Your typed note (kept safe):
                        </div>
                        <div className="text-clinic-950 font-medium">{existingTyped}</div>
                      </div>
                    )}

                    {isEditing ? (
                      <div className="space-y-2">
                        <textarea
                          rows={2}
                          value={item.suggestedValue}
                          onChange={(e) => updateSuggestionText(item.id, e.target.value)}
                          className="w-full p-2.5 rounded-lg border border-clinic-300 text-xs text-slate-900 bg-white focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setEditingSuggestionId(null)}
                          className="min-h-[34px] px-3 rounded-lg bg-clinic-700 text-white text-xs font-semibold"
                        >
                          Done Editing
                        </button>
                      </div>
                    ) : (
                      <p
                        className={`text-[13px] leading-relaxed ${
                          item.category === 'VA' || item.category === 'IOP'
                            ? 'font-mono tabular-nums font-semibold text-clinic-950'
                            : 'text-slate-800'
                        }`}
                      >
                        {item.suggestedValue}
                        {item.category === 'IOP' ? ' mmHg' : ''}
                      </p>
                    )}

                    {item.status === 'pending' && !isEditing && (
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        {isProtected ? (
                          <>
                            <button
                              type="button"
                              onClick={() => dismissSuggestion(item.id)}
                              className="min-h-[38px] px-3 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-800"
                            >
                              Keep My Text
                            </button>
                            <button
                              type="button"
                              onClick={() => applySuggestion(item, 'append')}
                              className="min-h-[38px] px-3 rounded-lg bg-clinic-700 hover:bg-clinic-800 text-white text-xs font-semibold"
                            >
                              Append Below
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => applySuggestion(item, 'apply')}
                              className="min-h-[38px] px-3.5 rounded-lg bg-clinic-700 hover:bg-clinic-800 text-white text-xs font-semibold inline-flex items-center gap-1"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Apply</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingSuggestionId(item.id)}
                              className="min-h-[38px] px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => dismissSuggestion(item.id)}
                              className="min-h-[38px] px-2.5 rounded-lg text-xs text-slate-500 hover:text-slate-800"
                            >
                              Dismiss
                            </button>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </motion.aside>
        )}
      </div>

      {/* CONSULTATION LOGS */}
      <section className="card-surface rounded-2xl overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200/75 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-[16px] font-semibold text-clinic-950">Consultation Logs</h3>
            <p className="text-xs text-slate-500 mt-0.5">Recent encounters at {branchName}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={logSearch}
                onChange={(e) => setLogSearch(e.target.value)}
                placeholder="Search record ID..."
                className="min-h-[42px] pl-9 pr-3 rounded-xl border border-slate-200 text-sm w-48 focus:border-clinic-600 focus:outline-none"
              />
            </div>
            <input
              type="date"
              value={logDate}
              onChange={(e) => setLogDate(e.target.value)}
              aria-label="Filter consultation logs by date"
              className="min-h-[42px] px-3 rounded-xl border border-slate-200 text-sm font-mono tabular-nums"
            />
            <button
              type="button"
              onClick={() => {
                setLogSearch('');
                setLogDate('');
              }}
              className="min-h-[42px] px-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F5F8FD] border-b border-slate-200/75 text-[12px] font-semibold text-slate-500">
                <th className="py-3 pl-6 pr-4">Patient Record</th>
                <th className="py-3 px-4">Age / Sex</th>
                <th className="py-3 px-4">Total Visits</th>
                <th className="py-3 px-4">Latest Visit</th>
                <th className="py-3 px-4 hidden md:table-cell">Latest Doctor</th>
                <th className="py-3 pl-4 pr-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {logRows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-500 text-sm">
                    No consultation logs match your filter.
                  </td>
                </tr>
              ) : (
                logRows.map((p) => (
                  <tr key={p.id} className="hover:bg-[#F5F8FD]">
                    <td className="py-3.5 pl-6 pr-4">
                      <div className="font-semibold text-clinic-950">{p.placeholderLabel}</div>
                      <div className="text-xs font-mono text-slate-400">{p.code}</div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 tabular-nums">
                      {p.age} / {p.sex}
                    </td>
                    <td className="py-3.5 px-4 font-mono tabular-nums text-clinic-800 font-semibold">
                      {p.records.length}
                    </td>
                    <td className="py-3.5 px-4 font-mono tabular-nums text-slate-600 text-[13px]">
                      {p.lastVisit}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 hidden md:table-cell">
                      Maria Carmela San Diego
                    </td>
                    <td className="py-3.5 pl-4 pr-6 text-right">
                      <button
                        type="button"
                        onClick={() => onOpenPatientDrawer(p)}
                        className="min-h-[40px] px-3.5 rounded-xl border border-slate-200 hover:bg-clinic-50 hover:text-clinic-800 text-xs font-semibold text-slate-700 whitespace-nowrap clinical-transition"
                      >
                        View All ({p.records.length})
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Print Consultation Preview Modal */}
      {showPrintPreview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#061226]/50 backdrop-blur-[3px]">
          <div className="w-full max-w-2xl bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-base font-semibold text-clinic-950">
                Print Consultation Summary
              </h3>
              <button
                type="button"
                onClick={() => setShowPrintPreview(false)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4 text-sm max-h-[70vh] overflow-y-auto">
              <div className="border-b border-slate-200 pb-3 flex justify-between">
                <div>
                  <div className="font-bold text-clinic-950">
                    Raymundo San Diego Eye &amp; Medical Clinic
                  </div>
                  <div className="text-xs text-slate-500">{branchName}</div>
                </div>
                <div className="text-right font-mono text-xs text-slate-500">
                  {form.consultationDate}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-slate-500">Patient:</span>{' '}
                  <span className="font-semibold text-slate-900">
                    {selectedPatient?.placeholderLabel ||
                      form.patientName ||
                      '[Patient Placeholder]'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500">Format:</span>{' '}
                  <span className="font-semibold text-slate-900">
                    {mode === 'soap' ? 'SOAP Note' : 'Baseline Eye Exam'}
                  </span>
                </div>
              </div>
              <div className="space-y-2.5 pt-2">
                {(form.subjective || form.chiefComplaint) && (
                  <div>
                    <div className="text-xs font-semibold text-clinic-800">Chief Complaint / S</div>
                    <p className="text-slate-800">{form.subjective || form.chiefComplaint}</p>
                  </div>
                )}
                {(form.objective || form.vaUnaidedOD || form.iopOD) && (
                  <div>
                    <div className="text-xs font-semibold text-clinic-800">Objective / Exam</div>
                    <p className="font-mono text-xs text-slate-800 whitespace-pre-line">
                      {form.objective ||
                        `VA OD ${form.vaUnaidedOD || '—'} / OS ${form.vaUnaidedOS || '—'} · IOP OD ${form.iopOD || '—'} / OS ${form.iopOS || '—'} mmHg`}
                    </p>
                  </div>
                )}
                {(form.assessment || form.diagnosis) && (
                  <div>
                    <div className="text-xs font-semibold text-clinic-800">Diagnosis</div>
                    <p className="text-slate-800">{form.assessment || form.diagnosis}</p>
                  </div>
                )}
                {form.management && (
                  <div>
                    <div className="text-xs font-semibold text-clinic-800">Management</div>
                    <p className="text-slate-800">{form.management}</p>
                  </div>
                )}
                {form.followUp && (
                  <div>
                    <div className="text-xs font-semibold text-clinic-800">Follow-up</div>
                    <p className="text-slate-800">{form.followUp}</p>
                  </div>
                )}
              </div>
            </div>
            <div className="px-6 py-4 border-t border-slate-200 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowPrintPreview(false)}
                className="min-h-[44px] px-4 rounded-xl border border-slate-200 text-sm font-medium text-slate-700"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  window.print();
                  setShowPrintPreview(false);
                }}
                className="min-h-[44px] px-5 rounded-xl bg-clinic-700 text-white text-sm font-semibold inline-flex items-center gap-2"
              >
                <Printer className="w-4 h-4" />
                <span>Print Record</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Quiet Quick Reference Slide-over */}
      {showQuickChat && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-[#061226]/40 backdrop-blur-[2px]"
            onClick={() => setShowQuickChat(false)}
          />
          <div className="relative z-10 w-full max-w-md bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold text-clinic-950">
                  Quick Clinical Reference
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setShowQuickChat(false);
                    onNavigateToAI();
                  }}
                  className="text-xs text-clinic-700 hover:underline mt-0.5"
                >
                  Open full AI Assistant view
                </button>
              </div>
              <button
                type="button"
                onClick={() => setShowQuickChat(false)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {quickChatMessages.map((m, idx) => (
                <div
                  key={idx}
                  className={`p-3.5 rounded-2xl text-sm leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-clinic-700 text-white ml-8'
                      : 'bg-slate-100 text-slate-800 mr-6'
                  }`}
                >
                  {m.text}
                </div>
              ))}
            </div>
            <form
              onSubmit={handleSendQuickChat}
              className="p-4 border-t border-slate-200 flex items-center gap-2"
            >
              <input
                type="text"
                value={quickChatInput}
                onChange={(e) => setQuickChatInput(e.target.value)}
                placeholder="Ask dosing or follow-up question..."
                className="flex-1 min-h-[44px] px-3.5 rounded-xl border border-slate-200 text-sm focus:border-clinic-600 focus:outline-none"
              />
              <button
                type="submit"
                className="min-h-[44px] px-4 rounded-xl bg-clinic-700 text-white text-sm font-semibold"
              >
                Send
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
