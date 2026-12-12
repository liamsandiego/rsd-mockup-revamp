import React, { useState } from 'react';
import { ArrowRight, Building2, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { BranchId } from '../types';
import { CLINIC_BRANCHES } from '../data/mockClinicData';
import { BrandLogo } from './BrandLogo';

interface LoginViewProps {
  selectedBranch: BranchId;
  onLogin: (branch: BranchId) => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ selectedBranch, onLogin }) => {
  const [email, setEmail] = useState('dra.kaye@rsdeyemd.clinic');
  const [password, setPassword] = useState('••••••••••••');
  const [branch, setBranch] = useState<BranchId>(selectedBranch);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin(branch);
  };

  return (
    <div className="min-h-screen bg-[#F5F8FC] flex flex-col justify-between p-4 sm:p-8">
      {/* Subtle Top Bar */}
      <div className="max-w-5xl w-full mx-auto flex items-center justify-between">
        <BrandLogo size="sm" />
        <span className="text-xs text-slate-500">Clinical Portal · Valenzuela &amp; Meycauayan</span>
      </div>

      {/* Main Split Card */}
      <div className="max-w-4xl w-full mx-auto my-8 grid grid-cols-1 md:grid-cols-12 bg-white rounded-3xl border border-slate-200/80 shadow-xl shadow-clinic-950/[0.04] overflow-hidden">
        {/* Left Calm Clinical Brand Column */}
        <div className="md:col-span-5 bg-clinic-900 text-white p-8 sm:p-10 flex flex-col justify-between">
          <div>
            <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center mb-7">
              <svg
                width="28"
                height="28"
                viewBox="0 0 36 36"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M3.5 18C6.6 11.4 11.9 7.8 18 7.8C24.1 7.8 29.4 11.4 32.5 18C29.4 24.6 24.1 28.2 18 28.2C11.9 28.2 6.6 24.6 3.5 18Z"
                  stroke="#FFFFFF"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="18" cy="18" r="6.2" fill="#60A5FA" fillOpacity="0.35" stroke="#BFDBFE" strokeWidth="1.4" />
                <circle cx="18" cy="18" r="2.8" fill="#FFFFFF" />
              </svg>
            </div>
            <h1 className="text-2xl sm:text-[26px] font-semibold tracking-tight leading-snug">
              Raymundo San Diego
            </h1>
            <p className="text-blue-200 text-sm mt-1">Eye &amp; Medical Clinic</p>
            <p className="text-blue-100/80 text-sm leading-relaxed mt-6">
              Tablet-ready patient charts, voice-assisted consultation notes, and unified records across both clinic branches.
            </p>
          </div>

          <div className="mt-10 pt-6 border-t border-white/15 text-xs text-blue-200/80 space-y-1.5">
            <div>Valenzuela Clinic · Mon – Sat</div>
            <div>Meycauayan Branch · Tue, Thu, Sat</div>
          </div>
        </div>

        {/* Right Sign-in Form */}
        <div className="md:col-span-7 p-8 sm:p-10">
          <h2 className="text-xl font-semibold text-clinic-950 tracking-tight">
            Sign in to clinic records
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Enter your credentials and select your active clinic branch.
          </p>

          <form onSubmit={handleSubmit} className="mt-7 space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Clinic Branch
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                {CLINIC_BRANCHES.map((b) => {
                  const active = branch === b.id;
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setBranch(b.id)}
                      className={`min-h-[48px] px-3.5 rounded-xl border text-left flex items-center gap-2.5 clinical-transition ${
                        active
                          ? 'border-clinic-700 bg-clinic-50 text-clinic-900 font-semibold'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      <Building2
                        className={`w-4 h-4 shrink-0 ${
                          active ? 'text-clinic-700' : 'text-slate-400'
                        }`}
                      />
                      <span className="text-sm truncate">{b.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label htmlFor="login-email" className="block text-sm font-medium text-slate-700 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@clinic.com"
                  className="w-full min-h-[48px] pl-10 pr-4 rounded-xl border border-slate-200 bg-white text-[15px] text-slate-900 focus:border-clinic-700 focus:ring-2 focus:ring-clinic-700/15 focus:outline-none"
                  required
                />
              </div>
            </div>

            <div>
              <label htmlFor="login-password" className="block text-sm font-medium text-slate-700 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full min-h-[48px] pl-10 pr-12 rounded-xl border border-slate-200 bg-white text-[15px] text-slate-900 focus:border-clinic-700 focus:ring-2 focus:ring-clinic-700/15 focus:outline-none"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full min-h-[52px] rounded-xl bg-clinic-700 hover:bg-clinic-800 active:scale-[0.99] text-white text-[15px] font-semibold flex items-center justify-center gap-2 shadow-sm shadow-clinic-900/15 clinical-transition"
            >
              <span>Sign In as Dra. Kaye</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>

      {/* Quiet Footer Note */}
      <div className="max-w-5xl w-full mx-auto text-center text-xs text-slate-400">
        Raymundo San Diego Eye &amp; Medical Clinic · Authorized Clinical Staff Only
      </div>
    </div>
  );
};
