import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Columns2, Eye } from 'lucide-react';
import { BeforeAfterItem, ConsultationMode, NavRoute } from '../types';
import { BEFORE_AFTER_ITEMS } from '../data/mockClinicData';

interface BeforeAfterViewProps {
  onJumpToScreen: (
    route: NavRoute,
    options?: {
      consultationMode?: ConsultationMode;
      openSamplePatient?: boolean;
      openLoginPreview?: boolean;
    }
  ) => void;
}

export const BeforeAfterView: React.FC<BeforeAfterViewProps> = ({ onJumpToScreen }) => {
  const [selectedId, setSelectedId] = useState<string>(BEFORE_AFTER_ITEMS[4].id); // Default to Consultation SOAP

  const activeItem: BeforeAfterItem =
    BEFORE_AFTER_ITEMS.find((item) => item.id === selectedId) || BEFORE_AFTER_ITEMS[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-clinic-700 mb-1">
            <Columns2 className="w-4 h-4" />
            <span>Redesign Audit &amp; Comparison</span>
          </div>
          <h2 className="text-2xl font-semibold text-clinic-950 tracking-tight">
            Before vs. After Against Current Screenshots
          </h2>
          <p className="text-sm text-slate-500 mt-1 max-w-2xl">
            Compare each original screen screenshot with the redesigned tablet-first workflow, then jump directly into the live redesigned screen.
          </p>
        </div>
      </div>

      {/* Screen Selector Strip */}
      <div className="flex flex-wrap gap-2">
        {BEFORE_AFTER_ITEMS.map((item) => {
          const active = item.id === activeItem.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedId(item.id)}
              className={`min-h-[42px] px-3.5 rounded-xl border text-xs font-semibold clinical-transition whitespace-nowrap ${
                active
                  ? 'bg-clinic-800 text-white border-clinic-800'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-clinic-300 hover:bg-clinic-50/40'
              }`}
            >
              {item.screenName}
            </button>
          );
        })}
      </div>

      {/* Active Comparison Card */}
      <section className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left: Original Screenshot ("Before") */}
        <div className="lg:col-span-7 bg-slate-100/80 p-5 sm:p-6 border-b lg:border-b-0 lg:border-r border-slate-200/80 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700">Before · Current Screenshot</span>
            <span className="text-slate-500">{activeItem.screenName}</span>
          </div>

          <div className="rounded-xl overflow-hidden border border-slate-300/80 bg-white shadow-sm">
            <img
              src={activeItem.screenshotPath}
              alt={`Original screenshot for ${activeItem.screenName}`}
              referrerPolicy="no-referrer"
              className="w-full max-h-[520px] object-contain object-top bg-slate-50"
            />
          </div>
        </div>

        {/* Right: Audit & Redesign Summary ("After") */}
        <div className="lg:col-span-5 p-6 sm:p-7 flex flex-col justify-between gap-6">
          <div className="space-y-5">
            <div>
              <div className="text-xs font-semibold text-slate-400">What We Saw (Issues)</div>
              <p className="text-[14.5px] text-slate-700 leading-relaxed mt-2">
                {activeItem.whatWeSaw}
              </p>
            </div>

            <div className="pt-4 border-t border-slate-100">
              <div className="text-xs font-semibold text-clinic-700 mb-3">
                After · Key Redesign Improvements
              </div>
              <ul className="space-y-3">
                {activeItem.whatWeChanged.map((point, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-[14px] text-slate-800 leading-relaxed">
                    <CheckCircle2 className="w-4 h-4 text-clinic-700 shrink-0 mt-1" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() =>
                onJumpToScreen(activeItem.targetRoute, {
                  consultationMode: activeItem.targetConsultationMode,
                  openSamplePatient: activeItem.openSamplePatient,
                  openLoginPreview: activeItem.openLoginPreview,
                })
              }
              className="w-full min-h-[52px] px-5 rounded-xl bg-clinic-700 hover:bg-clinic-800 text-white text-[14.5px] font-semibold inline-flex items-center justify-center gap-2 shadow-sm shadow-clinic-900/15 clinical-transition"
            >
              <Eye className="w-4 h-4" />
              <span>Open Live Redesigned Screen</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Complete Overview Grid of All Screens */}
      <section className="space-y-3">
        <h3 className="text-base font-semibold text-clinic-950">All Audited Screens</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {BEFORE_AFTER_ITEMS.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl border border-slate-200/80 p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-sm font-semibold text-clinic-950">{item.screenName}</h4>
                  <button
                    type="button"
                    onClick={() => setSelectedId(item.id)}
                    className="text-xs font-medium text-clinic-700 hover:underline"
                  >
                    Inspect
                  </button>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  <span className="font-semibold text-slate-700">Before:</span> {item.whatWeSaw}
                </p>
                <p className="text-xs text-slate-700 leading-relaxed">
                  <span className="font-semibold text-clinic-800">After:</span>{' '}
                  {item.whatWeChanged[0]}
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  onJumpToScreen(item.targetRoute, {
                    consultationMode: item.targetConsultationMode,
                    openSamplePatient: item.openSamplePatient,
                    openLoginPreview: item.openLoginPreview,
                  })
                }
                className="min-h-[40px] px-3.5 rounded-xl bg-slate-50 hover:bg-clinic-50 text-clinic-800 text-xs font-semibold inline-flex items-center justify-between clinical-transition"
              >
                <span>Try Redesigned Screen</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
