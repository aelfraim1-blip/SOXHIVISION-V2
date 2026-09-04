import React from 'react';
import {
  Activity,
  Database,
  Brain,
  Sliders,
  Sparkles,
  Calendar,
  MapPin,
  RefreshCw,
  FileSpreadsheet,
  Menu,
} from 'lucide-react';
import { DashboardFilterState, DriveSourceInfo } from '../types';
import { MUNICIPALITIES, GENDERS, AGE_GROUPS, TRANSMISSION_MODES } from '../services/dataEngine';
import { RedRibbonLogo } from './RedRibbonLogo';

interface HeaderProps {
  filters: DashboardFilterState;
  setFilters: React.Dispatch<React.SetStateAction<DashboardFilterState>>;
  driveInfo: DriveSourceInfo;
  onOpenDriveModal: () => void;
  onOpenModelWorkbench: () => void;
  onOpenAIReport: () => void;
  onResetFilters: () => void;
  onToggleMobileSidebar?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  filters,
  setFilters,
  driveInfo,
  onOpenDriveModal,
  onOpenModelWorkbench,
  onOpenAIReport,
  onResetFilters,
  onToggleMobileSidebar,
}) => {
  return (
    <header className="bg-[#111827] border-b border-slate-800 text-slate-100 sticky top-0 z-40 shadow-xl">
      {/* Top Bar */}
      <div className="px-4 sm:px-6 lg:px-8 py-3.5">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          {/* Mobile Menu Toggle & Title */}
          <div className="flex items-center space-x-3 w-full md:w-auto justify-between md:justify-start">
            <div className="flex items-center space-x-3">
              {onToggleMobileSidebar && (
                <button
                  onClick={onToggleMobileSidebar}
                  className="md:hidden p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
                >
                  <Menu className="w-5 h-5" />
                </button>
              )}
              <RedRibbonLogo size={32} />
              <div>
                <p className="text-[10px] text-rose-400 font-bold uppercase tracking-widest">
                  Surveillance Baseline 1998-2025 & Forecasts
                </p>
                <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white leading-tight">
                  HIV Surveillance Dashboard
                </h2>
              </div>
            </div>

            {/* Live Data Feed Badge */}
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-[#1E293B] rounded-lg border border-slate-700 text-xs text-slate-300 font-medium shadow-inner">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Live Data Feed Connected</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto justify-end">
            {/* Drive / CSV Status Button */}
            <button
              onClick={onOpenDriveModal}
              className="inline-flex items-center px-3.5 py-2 text-xs font-semibold rounded-lg bg-[#1E293B] hover:bg-slate-700 text-slate-200 border border-slate-700 transition shadow-sm hover:border-slate-600"
              title="Manage Google Drive Folder Link & CSV Data"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 mr-2 text-teal-400" />
              <span className="hidden sm:inline">Drive Source:</span>
              <span className="font-bold text-teal-300 ml-1">
                {driveInfo.status === 'drive_connected'
                  ? 'Drive Connected'
                  : driveInfo.status === 'custom_csv'
                  ? 'Custom CSV'
                  : 'Default Spreadsheets'}
              </span>
            </button>

            {/* Model Workbench Trigger */}
            <button
              onClick={onOpenModelWorkbench}
              className="inline-flex items-center px-3.5 py-2 text-xs font-semibold rounded-lg bg-[#1E293B] hover:bg-slate-700 text-indigo-300 border border-indigo-500/30 transition shadow-sm hover:border-indigo-500/50"
            >
              <Sliders className="w-3.5 h-3.5 mr-2 text-indigo-400" />
              <span>Model Tuning</span>
            </button>

            {/* AI Report Trigger */}
            <button
              onClick={onOpenAIReport}
              className="inline-flex items-center px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/30 transition transform active:scale-95"
            >
              <Sparkles className="w-3.5 h-3.5 mr-2 text-amber-300 animate-spin" style={{ animationDuration: '4s' }} />
              <span>Export AI Briefing</span>
            </button>
          </div>
        </div>

        {/* Global Controls & Filters Bar */}
        <div className="mt-3.5 pt-3 border-t border-slate-800/80 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
          {/* Municipality Selector */}
          <div>
            <label className="block text-[10px] uppercase tracking-wider font-bold text-slate-400 mb-1">
              Municipality
            </label>
            <select
              value={filters.municipality}
              onChange={(e) => setFilters({ ...filters, municipality: e.target.value })}
              className="w-full text-xs bg-[#0B0E14] border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-200 focus:outline-none focus:border-indigo-500 font-medium"
            >
              <option value="all">All Municipalities ({MUNICIPALITIES.length})</option>
              {MUNICIPALITIES.map((m) => (
                <option key={m.id} value={m.name}>
                  {m.name} ({m.region})
                </option>
              ))}
            </select>
          </div>

          {/* Gender Selector */}
          <div>
            <label className="block text-[10px] uppercase tracking-wider font-bold text-slate-400 mb-1">
              Gender
            </label>
            <select
              value={filters.gender}
              onChange={(e) => setFilters({ ...filters, gender: e.target.value })}
              className="w-full text-xs bg-[#0B0E14] border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-200 focus:outline-none focus:border-indigo-500 font-medium"
            >
              <option value="all">All Genders</option>
              {GENDERS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>

          {/* Age Group Selector */}
          <div>
            <label className="block text-[10px] uppercase tracking-wider font-bold text-slate-400 mb-1">
              Age Group
            </label>
            <select
              value={filters.ageGroup}
              onChange={(e) => setFilters({ ...filters, ageGroup: e.target.value })}
              className="w-full text-xs bg-[#0B0E14] border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-200 focus:outline-none focus:border-indigo-500 font-medium"
            >
              <option value="all">All Age Groups</option>
              {AGE_GROUPS.map((a) => (
                <option key={a} value={a}>
                  Age {a}
                </option>
              ))}
            </select>
          </div>

          {/* Transmission Mode Selector */}
          <div>
            <label className="block text-[10px] uppercase tracking-wider font-bold text-slate-400 mb-1">
              Transmission Mode
            </label>
            <select
              value={filters.transmissionMode}
              onChange={(e) => setFilters({ ...filters, transmissionMode: e.target.value })}
              className="w-full text-xs bg-[#0B0E14] border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-200 focus:outline-none focus:border-indigo-500 font-medium"
            >
              <option value="all">All Transmission Modes</option>
              {TRANSMISSION_MODES.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          {/* Forecast Horizon Selector */}
          <div>
            <label className="block text-[10px] uppercase tracking-wider font-bold text-slate-400 mb-1">
              Forecast Horizon
            </label>
            <select
              value={filters.forecastHorizon}
              onChange={(e) =>
                setFilters({ ...filters, forecastHorizon: parseInt(e.target.value, 10) })
              }
              className="w-full text-xs bg-[#0B0E14] border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-200 focus:outline-none focus:border-indigo-500 font-medium"
            >
              <option value={6}>6 Months Ahead</option>
              <option value={12}>12 Months Ahead (1 Year)</option>
              <option value={18}>18 Months Ahead</option>
              <option value={24}>24 Months Ahead (2 Years)</option>
            </select>
          </div>

          {/* Reset Filters */}
          <div className="flex items-end">
            <button
              onClick={onResetFilters}
              className="w-full text-xs bg-[#1E293B] hover:bg-slate-700 text-slate-300 py-1.5 px-3 rounded-lg transition flex items-center justify-center gap-1.5 border border-slate-700 font-semibold"
            >
              <RefreshCw className="w-3.5 h-3.5 text-slate-400" />
              <span>Reset Filters</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
