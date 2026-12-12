import React, { useState } from 'react';
import {
  Building2,
  CalendarDays,
  ChevronDown,
  ChevronRight,
  Columns2,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Pill,
  Settings,
  Sparkles,
  Stethoscope,
  Users,
  UserCog,
  X,
} from 'lucide-react';
import { BranchId, NavRoute } from '../types';
import { CLINIC_BRANCHES } from '../data/mockClinicData';
import { BrandLogo } from './BrandLogo';
import { IrisTextureOverlay } from './OpticalMotifs';

interface AppShellProps {
  activeRoute: NavRoute;
  onNavigate: (route: NavRoute) => void;
  activeBranch: BranchId;
  onBranchChange: (branch: BranchId) => void;
  onOpenLogin: () => void;
  isRecordingActive?: boolean;
  children: React.ReactNode;
}

const ROUTE_TITLES: Record<NavRoute, { section?: string; title: string; subtitle: string }> = {
  dashboard: { title: 'Dashboard', subtitle: 'Daily clinic overview & patient queue' },
  consultation: { title: 'Consultation', subtitle: 'Voice-assisted charting & eye examination' },
  patients: { title: 'Patients', subtitle: 'Registered charts & longitudinal history' },
  prescriptions: { title: 'Prescriptions', subtitle: 'Ophthalmic regimens & templates' },
  appointments: { title: 'Appointments', subtitle: 'Branch schedule & follow-up visits' },
  'ai-assistant': {
    section: 'Clinical Utility',
    title: 'AI Assistant',
    subtitle: 'Secondary reference tool',
  },
  'account-settings': { title: 'Account Settings', subtitle: 'Physician profile & preferences' },
  'branch-management': {
    section: 'Admin Tools',
    title: 'Branch Management',
    subtitle: 'Valenzuela Clinic & Meycauayan',
  },
  'user-management': {
    section: 'Admin Tools',
    title: 'User Management',
    subtitle: 'Role permissions',
  },
  'before-after': {
    section: 'Design Audit',
    title: 'Before & After',
    subtitle: 'Original screenshots vs. redesign',
  },
};

export const AppShell: React.FC<AppShellProps> = ({
  activeRoute,
  onNavigate,
  activeBranch,
  onBranchChange,
  onOpenLogin,
  isRecordingActive = false,
  children,
}) => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [adminExpanded, setAdminExpanded] = useState(true);
  const [branchMenuOpen, setBranchMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const currentBranch = CLINIC_BRANCHES.find((b) => b.id === activeBranch) || CLINIC_BRANCHES[0];
  const currentMeta = ROUTE_TITLES[activeRoute];

  const primaryNav: { id: NavRoute; label: string; icon: React.ElementType }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'consultation', label: 'Consultation', icon: Stethoscope },
    { id: 'patients', label: 'Patients', icon: Users },
    { id: 'prescriptions', label: 'Prescriptions', icon: Pill },
    { id: 'appointments', label: 'Appointments', icon: CalendarDays },
  ];

  const secondaryNav: { id: NavRoute; label: string; icon: React.ElementType; muted?: boolean }[] = [
    { id: 'ai-assistant', label: 'AI Assistant', icon: Sparkles, muted: true },
    { id: 'account-settings', label: 'Account Settings', icon: Settings },
  ];

  const adminNav: { id: NavRoute; label: string; icon: React.ElementType }[] = [
    { id: 'branch-management', label: 'Branch Management', icon: Building2 },
    { id: 'user-management', label: 'User Management', icon: UserCog },
  ];

  const handleNavClick = (route: NavRoute) => {
    onNavigate(route);
    setMobileDrawerOpen(false);
  };

  const renderNavItem = (
    item: { id: NavRoute; label: string; icon: React.ElementType; muted?: boolean },
    collapsed: boolean
  ) => {
    const Icon = item.icon;
    const isActive = activeRoute === item.id;

    return (
      <button
        key={item.id}
        type="button"
        onClick={() => handleNavClick(item.id)}
        title={collapsed ? item.label : undefined}
        className={`group relative w-full flex items-center gap-3 min-h-[42px] rounded-xl clinical-transition whitespace-nowrap shrink-0 active:scale-[0.985] ${
          collapsed ? 'justify-center px-2' : 'px-3.5'
        } ${
          isActive
            ? 'bg-gradient-to-r from-[#1E5EE2] to-[#1A4FC4] text-white font-semibold shadow-md shadow-[#050E1F]/40 ring-1 ring-white/15'
            : item.muted
            ? 'text-blue-200/55 hover:text-white hover:bg-white/[0.06]'
            : 'text-blue-100/80 hover:text-white hover:bg-white/[0.07]'
        }`}
      >
        <Icon
          className={`w-[18px] h-[18px] shrink-0 transition-colors ${
            isActive
              ? 'text-white'
              : item.muted
              ? 'text-blue-300/45 group-hover:text-blue-200'
              : 'text-blue-300/75 group-hover:text-white'
          }`}
          strokeWidth={isActive ? 2.15 : 1.8}
        />
        {!collapsed && <span className="text-[13.5px] truncate">{item.label}</span>}
      </button>
    );
  };

  const renderSidebarContent = (collapsed: boolean, isMobile = false) => (
    <div className="relative flex flex-col h-full navy-sidebar text-white border-r border-white/[0.08] select-none overflow-hidden">
      {/* Subtle Optical Iris / Lens Refraction Background Texture */}
      <IrisTextureOverlay
        className="absolute -bottom-24 -left-24 w-[320px] h-[320px]"
        opacity={0.11}
      />
      <IrisTextureOverlay
        className="absolute -top-28 -right-28 w-[240px] h-[240px]"
        opacity={0.07}
      />

      {/* Brand Header */}
      <div
        className={`relative z-10 flex items-center border-b border-white/[0.08] min-h-[68px] ${
          collapsed ? 'justify-center px-2' : 'justify-between px-4'
        }`}
      >
        <button
          type="button"
          onClick={() => handleNavClick('dashboard')}
          className="text-left focus:outline-none min-w-0"
        >
          <BrandLogo size="sm" showText={!collapsed} compact inverted />
        </button>

        {isMobile && (
          <button
            type="button"
            onClick={() => setMobileDrawerOpen(false)}
            aria-label="Close navigation"
            className="min-h-[42px] min-w-[42px] flex items-center justify-center rounded-xl text-blue-200/80 hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Main Nav Links — Tightened cleanly so all items fit with no clunky OS scrollbar */}
      <div className="relative z-10 flex-1 overflow-y-auto sidebar-scroll px-3 py-3.5 space-y-4">
        <div className="space-y-0.5">
          {!collapsed && (
            <div className="px-3.5 pb-1 text-[11px] font-medium tracking-wide text-blue-200/45">
              Clinical Workspace
            </div>
          )}
          {primaryNav.map((item) => renderNavItem(item, collapsed))}
        </div>

        <div className="space-y-0.5 pt-2.5 border-t border-white/[0.08]">
          {!collapsed && (
            <div className="px-3.5 pb-1 text-[11px] font-medium tracking-wide text-blue-200/45">
              Utilities
            </div>
          )}
          {secondaryNav.map((item) => renderNavItem(item, collapsed))}
        </div>

        <div className="space-y-0.5 pt-2.5 border-t border-white/[0.08]">
          {!collapsed ? (
            <button
              type="button"
              onClick={() => setAdminExpanded((prev) => !prev)}
              className="w-full flex items-center justify-between px-3.5 py-1.5 text-[11px] font-medium tracking-wide text-blue-200/45 hover:text-blue-100/80 rounded-lg"
            >
              <span>Admin Tools</span>
              {adminExpanded ? (
                <ChevronDown className="w-3.5 h-3.5" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5" />
              )}
            </button>
          ) : null}

          {(collapsed || adminExpanded) && adminNav.map((item) => renderNavItem(item, collapsed))}
        </div>
      </div>

      {/* Bottom Before/After Audit & Collapse Action */}
      <div className="relative z-10 p-3 border-t border-white/[0.08] space-y-1 bg-[#061226]/55 backdrop-blur-sm">
        <button
          type="button"
          onClick={() => handleNavClick('before-after')}
          title={collapsed ? 'Before & After Comparison' : undefined}
          className={`w-full flex items-center gap-3 min-h-[42px] rounded-xl clinical-transition whitespace-nowrap shrink-0 active:scale-[0.985] ${
            collapsed ? 'justify-center px-2' : 'px-3.5'
          } ${
            activeRoute === 'before-after'
              ? 'bg-white text-clinic-950 font-semibold shadow-sm'
              : 'bg-white/[0.07] text-blue-100 hover:bg-white/[0.13] border border-white/[0.08]'
          }`}
        >
          <Columns2 className="w-[17px] h-[17px] shrink-0" />
          {!collapsed && <span className="text-[13px] font-medium">Before &amp; After</span>}
        </button>

        {!isMobile && (
          <button
            type="button"
            onClick={() => setSidebarCollapsed((c) => !c)}
            className={`w-full flex items-center gap-3 min-h-[38px] rounded-xl text-blue-200/60 hover:text-white hover:bg-white/[0.06] clinical-transition ${
              collapsed ? 'justify-center px-2' : 'px-3.5'
            }`}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? (
              <PanelLeftOpen className="w-[17px] h-[17px]" />
            ) : (
              <>
                <PanelLeftClose className="w-[17px] h-[17px]" />
                <span className="text-[12.5px]">Collapse Sidebar</span>
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#ECF1F7] text-[#0B172A]">
      {/* Desktop / Tablet Landscape Deep Navy Sidebar */}
      <aside
        className={`hidden md:block shrink-0 sticky top-0 h-screen z-30 transition-[width] duration-200 ease-out ${
          sidebarCollapsed ? 'w-[76px]' : 'w-[252px]'
        }`}
      >
        {renderSidebarContent(sidebarCollapsed)}
      </aside>

      {/* Tablet Portrait / Mobile Slide-over Sidebar */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-[#061226]/55 backdrop-blur-[3px]"
            onClick={() => setMobileDrawerOpen(false)}
          />
          <div className="relative z-10 w-[272px] max-w-[85vw] h-full shadow-2xl">
            {renderSidebarContent(false, true)}
          </div>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Glassy Translucent Single-Row Top Bar (No duplicate New Consultation button!) */}
        <header className="sticky top-0 z-20 h-[68px] bg-[#ECF1F7]/80 backdrop-blur-xl border-b border-[#0B172A]/[0.07] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          {/* Left Zone: Drawer toggle (mobile) + Page Context */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              aria-label="Open navigation menu"
              className="md:hidden min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-xl text-slate-700 hover:bg-white/70"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="min-w-0 flex items-center gap-2.5">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  {currentMeta.section && (
                    <>
                      <span className="hidden sm:inline text-xs font-medium text-slate-400 whitespace-nowrap">
                        {currentMeta.section}
                      </span>
                      <span className="hidden sm:inline text-slate-300">/</span>
                    </>
                  )}
                  <h1 className="text-[19px] sm:text-[21px] font-semibold text-clinic-950 tracking-tight truncate">
                    {currentMeta.title}
                  </h1>
                </div>
              </div>

              {isRecordingActive && activeRoute !== 'consultation' && (
                <button
                  type="button"
                  onClick={() => onNavigate('consultation')}
                  className="ml-2 inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-semibold shadow-sm whitespace-nowrap active:scale-[0.98]"
                >
                  <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                  Recording Live · Return
                </button>
              )}
            </div>
          </div>

          {/* Right Zone: Unified Branch Switcher + Doctor Profile ONLY */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setBranchMenuOpen((o) => !o);
                  setProfileMenuOpen(false);
                }}
                className="min-h-[44px] px-3.5 rounded-xl bg-white/85 hover:bg-white border border-slate-300/60 shadow-xs text-clinic-950 text-[13.5px] font-medium flex items-center gap-2 whitespace-nowrap shrink-0 clinical-transition active:scale-[0.985]"
                aria-expanded={branchMenuOpen}
                aria-haspopup="listbox"
              >
                <Building2 className="w-4 h-4 text-clinic-700 shrink-0" />
                <span className="max-w-[130px] sm:max-w-none truncate">{currentBranch.name}</span>
                <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
              </button>

              {branchMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setBranchMenuOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-white border border-slate-200/90 shadow-xl shadow-navy-950/10 p-1.5 z-20">
                    <div className="px-3 py-2 text-[11.5px] font-medium text-slate-400">
                      Active Clinic Branch
                    </div>
                    {CLINIC_BRANCHES.map((branch) => {
                      const selected = branch.id === activeBranch;
                      return (
                        <button
                          key={branch.id}
                          type="button"
                          onClick={() => {
                            onBranchChange(branch.id);
                            setBranchMenuOpen(false);
                          }}
                          className={`w-full text-left px-3 py-2.5 rounded-xl min-h-[48px] flex flex-col justify-center clinical-transition ${
                            selected
                              ? 'bg-clinic-50 text-clinic-900'
                              : 'hover:bg-slate-50 text-slate-700'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-semibold">{branch.name}</span>
                            {selected && (
                              <span className="text-[11.5px] font-semibold text-clinic-700">
                                Active
                              </span>
                            )}
                          </div>
                          <span className="text-xs text-slate-500 mt-0.5 truncate">
                            {branch.hours}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>

            {/* Doctor Profile Menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileMenuOpen((o) => !o);
                  setBranchMenuOpen(false);
                }}
                className="min-h-[44px] pl-1.5 pr-3 rounded-xl bg-white/85 hover:bg-white border border-slate-300/60 shadow-xs flex items-center gap-2.5 shrink-0 clinical-transition active:scale-[0.985]"
              >
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#0F2C63] to-[#1B56C4] text-white text-xs font-semibold flex items-center justify-center shrink-0 shadow-xs">
                  MC
                </div>
                <div className="hidden lg:block text-left leading-tight">
                  <div className="text-[13px] font-semibold text-clinic-950 whitespace-nowrap">
                    Dra. Kaye
                  </div>
                  <div className="text-[11px] text-slate-500 whitespace-nowrap">
                    Ophthalmologist
                  </div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
              </button>

              {profileMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setProfileMenuOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-60 rounded-2xl bg-white border border-slate-200/90 shadow-xl shadow-navy-950/10 p-1.5 z-20">
                    <div className="px-3 py-2.5 border-b border-slate-100">
                      <div className="text-sm font-semibold text-clinic-950">Dra. Kaye</div>
                      <div className="text-xs text-slate-500">Maria Carmela San Diego · MD</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        onNavigate('account-settings');
                      }}
                      className="w-full flex items-center gap-2.5 px-3 min-h-[44px] rounded-xl text-sm text-slate-700 hover:bg-slate-50"
                    >
                      <Settings className="w-4 h-4 text-slate-400" />
                      <span>Account Settings</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        onNavigate('before-after');
                      }}
                      className="w-full flex items-center gap-2.5 px-3 min-h-[44px] rounded-xl text-sm text-slate-700 hover:bg-slate-50"
                    >
                      <FileText className="w-4 h-4 text-slate-400" />
                      <span>Before &amp; After Audit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        onOpenLogin();
                      }}
                      className="w-full flex items-center gap-2.5 px-3 min-h-[44px] rounded-xl text-sm text-slate-700 hover:bg-slate-50 border-t border-slate-100 mt-1 pt-1"
                    >
                      <LogOut className="w-4 h-4 text-slate-400" />
                      <span>Preview Login Screen</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Scrollable Workspace Body */}
        <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-7">
          {children}
        </main>
      </div>
    </div>
  );
};
