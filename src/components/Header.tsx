import React, { useState } from 'react';
import {
  Sliders,
  Sparkles,
  RefreshCw,
  FileSpreadsheet,
  Filter,
  ChevronDown,
  ChevronUp,
  X,
  Compass,
  TrendingUp,
  Share2,
  Building2,
  BookOpen,
  ShieldCheck,
  MapPin,
  Sun,
  Moon,
  Home,
} from 'lucide-react';
import { DashboardFilterState, DriveSourceInfo } from '../types';
import { MUNICIPALITIES, GENDERS, AGE_GROUPS, TRANSMISSION_MODES } from '../services/dataEngine';
import { RedRibbonLogo } from './RedRibbonLogo';

export type StudioWorkspaceMode =
  | 'home'
  | 'spatial'
  | 'forecast'
  | 'cohorts'
  | 'centers'
  | 'protocols';

interface HeaderProps {
  activeMode: StudioWorkspaceMode;
  onSelectMode: (mode: StudioWorkspaceMode) => void;
  colorMode: 'dark' | 'light';
  onToggleColorMode: () => void;
  filters: DashboardFilterState;
  setFilters: React.Dispatch<React.SetStateAction<DashboardFilterState>>;
  driveInfo: DriveSourceInfo;
  onOpenDriveModal: () => void;
  onOpenModelWorkbench: () => void;
  onOpenAIReport: () => void;
  onOpenOverviewModal: () => void;
  onResetFilters: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeMode,
  onSelectMode,
  colorMode,
  onToggleColorMode,
  filters,
  setFilters,
  driveInfo,
  onOpenDriveModal,
  onOpenModelWorkbench,
  onOpenAIReport,
  onOpenOverviewModal,
  onResetFilters,
}) => {
  const [showCohortFilters, setShowCohortFilters] = useState(false);

  const activeFilterChips: { label: string; onClear: () => void }[] = [];
  if (filters.municipality !== 'all') {
    activeFilterChips.push({
      label: filters.municipality,
      onClear: () => setFilters({ ...filters, municipality: 'all' }),
    });
  }
  if (filters.gender !== 'all') {
    activeFilterChips.push({
      label: filters.gender,
      onClear: () => setFilters({ ...filters, gender: 'all' }),
    });
  }
  if (filters.ageGroup !== 'all') {
    activeFilterChips.push({
      label: `Age ${filters.ageGroup}`,
      onClear: () => setFilters({ ...filters, ageGroup: 'all' }),
    });
  }
  if (filters.transmissionMode !== 'all') {
    activeFilterChips.push({
      label: filters.transmissionMode,
      onClear: () => setFilters({ ...filters, transmissionMode: 'all' }),
    });
  }

  const hasActiveFilter = activeFilterChips.length > 0 || filters.forecastHorizon !== 12;

  const navItems: {
    id: StudioWorkspaceMode;
    label: string;
    shortLabel: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'home', label: 'Home', shortLabel: 'Home', icon: Home },
    { id: 'spatial', label: 'Risk Map', shortLabel: 'Risk Map', icon: Compass },
    { id: 'forecast', label: 'Forecasts', shortLabel: 'Forecasts', icon: TrendingUp },
    { id: 'cohorts', label: 'Cohorts', shortLabel: 'Cohorts', icon: Share2 },
    { id: 'centers', label: 'Testing (33)', shortLabel: 'Centers', icon: Building2 },
    { id: 'protocols', label: 'Clinical Guide', shortLabel: 'Guide', icon: BookOpen },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-[#0D1320]/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 shadow-[0_1px_2px_rgba(15,23,42,0.03)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.4)] transition-colors">
      {/* Primary Architectural Top Bar */}
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Left: Brand Identity */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onSelectMode('home')}
            className="flex items-center gap-2.5 text-left group"
          >
            <div className="w-9 h-9 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200/80 dark:border-rose-800/70 flex items-center justify-center group-hover:bg-rose-100 dark:group-hover:bg-rose-900/60 transition-colors">
              <RedRibbonLogo size={22} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-slate-900 dark:text-white tracking-tight text-base leading-none whitespace-nowrap">
                  HIVisionary
                </span>
                <span className="hidden sm:inline-block text-[10px] font-mono font-semibold uppercase tracking-wider text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800/70 px-1.5 py-0.5 rounded">
                  Region XII
                </span>
              </div>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium block mt-0.5 whitespace-nowrap">
                Spatial Risk &amp; Epidemiological Studio
              </span>
            </div>
          </button>
        </div>

        {/* Center: Primary 5-Mode Workspace Dock (Desktop) */}
        <nav className="hidden lg:flex items-center bg-[#F4F3EE] dark:bg-slate-900/90 p-1 rounded-xl border border-slate-200/90 dark:border-slate-800">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeMode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectMode(item.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-slate-800/70'
                }`}
              >
                <Icon
                  className={`w-3.5 h-3.5 ${
                    isActive
                      ? 'text-rose-400 dark:text-rose-600'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right: Platform Utilities, Theme Toggle & Briefing Trigger */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleColorMode}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-xl bg-slate-100 dark:bg-slate-800/90 hover:bg-slate-200/80 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition whitespace-nowrap shrink-0"
            aria-label={colorMode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={colorMode === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {colorMode === 'dark' ? (
              <>
                <Sun className="w-3.5 h-3.5 text-amber-400" />
                <span className="hidden xl:inline">Light</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-slate-700" />
                <span className="hidden xl:inline">Dark</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenOverviewModal}
            className="hidden 2xl:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200/80 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition whitespace-nowrap shrink-0"
            title="Platform Methodology & RA 11166 Compliance"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
            <span>Methodology</span>
          </button>

          <button
            type="button"
            onClick={onOpenDriveModal}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition whitespace-nowrap shrink-0"
            title="Manage Google Drive Folder Link & CSV Data"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
            <span className="hidden sm:inline text-slate-500 dark:text-slate-400">Data:</span>
            <span className="font-bold text-slate-900 dark:text-white">
              {driveInfo.status === 'drive_connected'
                ? 'Drive Synced'
                : driveInfo.status === 'custom_csv'
                ? 'Custom CSV'
                : 'Default'}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenModelWorkbench}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition whitespace-nowrap shrink-0"
          >
            <Sliders className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            <span className="hidden sm:inline">Model Tuning</span>
          </button>

          <button
            type="button"
            onClick={onOpenAIReport}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold rounded-xl bg-rose-600 hover:bg-rose-700 text-white shadow-sm transition whitespace-nowrap shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Situation Briefing</span>
          </button>
        </div>
      </div>

      {/* Secondary Scenario & Cohort Control Strip (shown on analytical workspaces) */}
      {activeMode !== 'home' && (
      <div className="bg-[#FAF9F5] dark:bg-[#0B101B] border-t border-slate-200/80 dark:border-slate-800/90 transition-colors">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-2.5">
          {/* Left: Area Selector & Horizon Switcher */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Municipality Focus Control */}
            <div className="inline-flex items-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1 shadow-[0_1px_2px_rgba(15,23,42,0.02)]">
              <MapPin className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400 mr-1.5 shrink-0" />
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mr-1.5">
                Focus Area:
              </span>
              <select
                value={filters.municipality}
                onChange={(e) => setFilters({ ...filters, municipality: e.target.value })}
                className="bg-transparent text-xs font-bold text-slate-900 dark:text-slate-100 focus:outline-none cursor-pointer max-w-[190px] truncate [&>option]:bg-white dark:[&>option]:bg-slate-900 [&>option]:text-slate-900 dark:[&>option]:text-slate-100"
              >
                <option value="all">All 46 Municipalities (Region XII)</option>
                {MUNICIPALITIES.map((m) => (
                  <option key={m.id} value={m.name}>
                    {m.name} ({m.province})
                  </option>
                ))}
              </select>
            </div>

            {/* Horizon Segmented Selector */}
            <div className="inline-flex items-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-0.5">
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 px-2">
                Horizon:
              </span>
              {([6, 12, 18, 24] as const).map((months) => (
                <button
                  key={months}
                  type="button"
                  onClick={() => setFilters({ ...filters, forecastHorizon: months })}
                  className={`px-2 py-0.5 text-[11px] font-mono font-bold rounded-md transition ${
                    filters.forecastHorizon === months
                      ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {months}M
                </button>
              ))}
            </div>

            {/* Active Cohort Filter Chips */}
            {activeFilterChips.map((chip) => (
              <button
                key={chip.label}
                type="button"
                onClick={chip.onClear}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800/70 hover:bg-rose-100 dark:hover:bg-rose-900/60 transition"
              >
                <span>{chip.label}</span>
                <X className="w-3 h-3" />
              </button>
            ))}
          </div>

          {/* Right: Cohort Filters Drawer Toggle & Reset */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowCohortFilters(!showCohortFilters)}
              className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-lg border transition whitespace-nowrap ${
                showCohortFilters
                  ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950 border-slate-900 dark:border-slate-100'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <Filter className="w-3.5 h-3.5" />
              <span>Demographic &amp; Vector Filters</span>
              {showCohortFilters ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>

            {hasActiveFilter && (
              <button
                type="button"
                onClick={onResetFilters}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Expandable Demographic & Transmission Vector Filter Drawer */}
        {showCohortFilters && (
          <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-3 border-t border-slate-200/80 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-3 animate-fade-slide bg-white dark:bg-[#0D1320]">
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                Gender Cohort
              </label>
              <select
                value={filters.gender}
                onChange={(e) => setFilters({ ...filters, gender: e.target.value })}
                className="w-full text-xs bg-[#F8FAFC] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-slate-100 font-semibold focus:outline-none focus:border-slate-400 dark:focus:border-slate-500"
              >
                <option value="all">All Genders</option>
                {GENDERS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                Age Bracket
              </label>
              <select
                value={filters.ageGroup}
                onChange={(e) => setFilters({ ...filters, ageGroup: e.target.value })}
                className="w-full text-xs bg-[#F8FAFC] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-slate-100 font-semibold focus:outline-none focus:border-slate-400 dark:focus:border-slate-500"
              >
                <option value="all">All Age Brackets</option>
                {AGE_GROUPS.map((a) => (
                  <option key={a} value={a}>
                    Age {a}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                Transmission Vector
              </label>
              <select
                value={filters.transmissionMode}
                onChange={(e) => setFilters({ ...filters, transmissionMode: e.target.value })}
                className="w-full text-xs bg-[#F8FAFC] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-slate-100 font-semibold focus:outline-none focus:border-slate-400 dark:focus:border-slate-500"
              >
                <option value="all">All Transmission Modes</option>
                {TRANSMISSION_MODES.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
      </div>
      )}
    </header>
  );
};
