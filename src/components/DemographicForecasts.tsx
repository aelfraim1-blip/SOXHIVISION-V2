import React, { useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { Users, UserCheck, Share2, ArrowRight } from 'lucide-react';
import { DemographicBreakdownItem, TransmissionMatrixCell } from '../types';

interface DemographicForecastsProps {
  genderBreakdown: DemographicBreakdownItem[];
  ageBreakdown: DemographicBreakdownItem[];
  transmissionBreakdown: DemographicBreakdownItem[];
  transmissionMatrix?: TransmissionMatrixCell[];
  isDark?: boolean;
}

const COLORS = ['#F43F5E', '#3B82F6', '#14B8A6', '#F59E0B', '#A855F7', '#EC4899'];

export const DemographicForecasts: React.FC<DemographicForecastsProps> = ({
  genderBreakdown,
  ageBreakdown,
  transmissionBreakdown,
  transmissionMatrix = [],
  isDark = false,
}) => {
  const [activeTab, setActiveTab] = useState<'transmission' | 'age' | 'gender'>('transmission');

  const topTransmission = [...transmissionBreakdown].sort((a, b) => b.forecasted - a.forecasted)[0];
  const topAge = [...ageBreakdown].sort((a, b) => b.forecasted - a.forecasted)[0];
  const topGender = [...genderBreakdown].sort((a, b) => b.forecasted - a.forecasted)[0];

  const gridColor = isDark ? '#1E293B' : '#E2E8F0';
  const axisStroke = isDark ? '#334155' : '#CBD5E1';
  const tickMuted = isDark ? '#94A3B8' : '#64748B';
  const tickPrimary = isDark ? '#E2E8F0' : '#0F172A';
  const tooltipStyle = {
    backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
    borderRadius: '12px',
    border: isDark ? '1px solid #334155' : '1px solid #CBD5E1',
    color: isDark ? '#F8FAFC' : '#0F172A',
    fontSize: '12px',
    fontFamily: 'JetBrains Mono',
  };

  return (
    <div className="space-y-5">
      {/* 3-Pillar Executive Summary Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => setActiveTab('transmission')}
          className={`studio-card studio-card-interactive p-5 text-left transition ${
            activeTab === 'transmission'
              ? 'ring-2 ring-rose-600/80 dark:ring-rose-500/80 border-rose-300 dark:border-rose-700'
              : ''
          }`}
        >
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider mb-1.5">
            <span>01 · Primary Exposure Vector</span>
            <Share2 className="w-4 h-4 text-rose-600 dark:text-rose-400" />
          </div>
          <p className="text-lg font-extrabold text-slate-900 dark:text-white truncate">
            {topTransmission?.name || 'Male to Male (MSM)'}
          </p>
          <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-mono tabular-nums">
            <span className="text-rose-600 dark:text-rose-400 font-bold">
              {topTransmission?.forecasted.toLocaleString() || 0} projected
            </span>
            <span className="text-slate-500 dark:text-slate-400">
              {topTransmission?.percentageChange && topTransmission.percentageChange >= 0 ? '+' : ''}
              {topTransmission?.percentageChange || 0}% trajectory
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('age')}
          className={`studio-card studio-card-interactive p-5 text-left transition ${
            activeTab === 'age'
              ? 'ring-2 ring-blue-600/80 dark:ring-blue-500/80 border-blue-300 dark:border-blue-700'
              : ''
          }`}
        >
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider mb-1.5">
            <span>02 · Highest Incidence Age Cohort</span>
            <UserCheck className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          </div>
          <p className="text-lg font-extrabold text-slate-900 dark:text-white truncate">
            Age {topAge?.name || '25-34'} Bracket
          </p>
          <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-mono tabular-nums">
            <span className="text-blue-600 dark:text-blue-400 font-bold">
              {topAge?.forecasted.toLocaleString() || 0} projected
            </span>
            <span className="text-slate-500 dark:text-slate-400">
              Base: {topAge?.historical.toLocaleString() || 0} cases
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('gender')}
          className={`studio-card studio-card-interactive p-5 text-left transition ${
            activeTab === 'gender'
              ? 'ring-2 ring-teal-600/80 dark:ring-teal-500/80 border-teal-300 dark:border-teal-700'
              : ''
          }`}
        >
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider mb-1.5">
            <span>03 · Dominant Gender Cohort</span>
            <Users className="w-4 h-4 text-teal-600 dark:text-teal-400" />
          </div>
          <p className="text-lg font-extrabold text-slate-900 dark:text-white truncate">
            {topGender?.name || 'Male'} Cohort
          </p>
          <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-mono tabular-nums">
            <span className="text-teal-700 dark:text-teal-400 font-bold">
              {topGender?.forecasted.toLocaleString() || 0} projected
            </span>
            <span className="text-slate-500 dark:text-slate-400">
              {topGender?.percentageChange && topGender.percentageChange >= 0 ? '+' : ''}
              {topGender?.percentageChange || 0}% trajectory
            </span>
          </div>
        </button>
      </div>

      {/* Detailed Interactive Cohort & Transmission Workbench */}
      <div className="studio-card p-5 sm:p-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800 mb-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
              <span className="font-bold text-purple-700 dark:text-purple-400">
                Demographic &amp; Exposure Analytics
              </span>
              <span aria-hidden="true">·</span>
              <span>Stratified Cohort Projections</span>
            </div>
            <h3 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Cohort Vulnerability &amp; Transmission Mode Forecasts
            </h3>
          </div>

          <div className="flex items-center bg-[#F4F3EE] dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setActiveTab('transmission')}
              className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'transmission'
                  ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Transmission Vectors</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('age')}
              className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'age'
                  ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>Age Brackets</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('gender')}
              className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'gender'
                  ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Gender Share</span>
            </button>
          </div>
        </div>

        {/* TAB 1: TRANSMISSION VECTORS */}
        {activeTab === 'transmission' && (
          <div className="space-y-6 animate-fade-slide">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-7 h-[330px] studio-panel p-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={transmissionBreakdown}
                    layout="vertical"
                    margin={{ top: 10, right: 25, left: 30, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke={gridColor} horizontal={false} />
                    <XAxis
                      type="number"
                      tick={{ fontSize: 11, fill: tickMuted, fontFamily: 'JetBrains Mono' }}
                      stroke={axisStroke}
                    />
                    <YAxis
                      dataKey="name"
                      type="category"
                      tick={{ fontSize: 11, fill: tickPrimary, fontWeight: 600 }}
                      width={130}
                      stroke={axisStroke}
                    />
                    <Tooltip
                      contentStyle={tooltipStyle}
                      itemStyle={{ color: isDark ? '#F8FAFC' : '#0F172A' }}
                    />
                    <Legend
                      wrapperStyle={{ fontSize: '12px', color: isDark ? '#CBD5E1' : '#334155' }}
                    />
                    <Bar
                      dataKey="historical"
                      name="Historical Baseline"
                      fill={isDark ? '#64748B' : '#94A3B8'}
                      radius={[0, 4, 4, 0]}
                    />
                    <Bar
                      dataKey="forecasted"
                      name="Hybrid Forecast Horizon"
                      fill="#F43F5E"
                      radius={[0, 4, 4, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="lg:col-span-5 space-y-2.5">
                <h4 className="font-extrabold text-slate-900 dark:text-white text-sm mb-2">
                  Transmission Vector Projections
                </h4>
                {transmissionBreakdown.map((item, idx) => (
                  <div
                    key={item.name}
                    className="p-3.5 studio-panel flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className="w-3 h-3 rounded-full shrink-0"
                        style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                      />
                      <div>
                        <p className="text-xs font-bold text-slate-900 dark:text-white">
                          {item.name}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                          Baseline: {item.historical.toLocaleString()} cases
                        </p>
                      </div>
                    </div>
                    <div className="text-right font-mono tabular-nums">
                      <span className="text-sm font-extrabold text-slate-900 dark:text-white block">
                        {item.forecasted.toLocaleString()} proj.
                      </span>
                      <span
                        className={`text-[11px] font-bold ${
                          item.percentageChange > 0
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-teal-700 dark:text-teal-400'
                        }`}
                      >
                        {item.percentageChange >= 0 ? '+' : ''}
                        {item.percentageChange}% vs avg
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Cross-Cohort Transmission Matrix */}
            {transmissionMatrix.length > 0 && (
              <div className="pt-5 border-t border-slate-200 dark:border-slate-800">
                <div className="mb-3">
                  <h4 className="font-extrabold text-slate-900 dark:text-white text-sm">
                    Cross-Cohort Transmission Pathway Matrix
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Source-to-target exposure pathways with historical and forecasted volume share
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {transmissionMatrix.map((cell, idx) => (
                    <div
                      key={`${cell.mode}_${idx}`}
                      className="p-3.5 studio-panel flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between text-[11px] font-bold text-rose-600 dark:text-rose-400 mb-1">
                          <span>{cell.mode}</span>
                          <span className="font-mono tabular-nums">{cell.percentageOfTotal}%</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-900 dark:text-white">
                          <span>{cell.sourceGender}</span>
                          <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                          <span>{cell.targetGender}</span>
                        </div>
                      </div>
                      <div className="mt-3 pt-2 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-600 dark:text-slate-400">
                        <span>Base: {cell.historicalCases.toLocaleString()}</span>
                        <strong className="text-slate-900 dark:text-white">
                          Proj: {cell.forecastedCases.toLocaleString()}
                        </strong>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: AGE BRACKET DISTRIBUTION */}
        {activeTab === 'age' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center animate-fade-slide">
            <div className="lg:col-span-7 h-[330px] studio-panel p-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ageBreakdown} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 12, fill: tickPrimary, fontWeight: 600 }}
                    stroke={axisStroke}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: tickMuted, fontFamily: 'JetBrains Mono' }}
                    stroke={axisStroke}
                  />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    itemStyle={{ color: isDark ? '#F8FAFC' : '#0F172A' }}
                  />
                  <Legend
                    wrapperStyle={{ fontSize: '12px', color: isDark ? '#CBD5E1' : '#334155' }}
                  />
                  <Bar
                    dataKey="historical"
                    name="Historical Cases"
                    fill={isDark ? '#64748B' : '#94A3B8'}
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="forecasted"
                    name="Forecasted Horizon"
                    fill="#3B82F6"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="lg:col-span-5 space-y-2.5">
              <h4 className="font-extrabold text-slate-900 dark:text-white text-sm mb-2">
                Age Cohort Vulnerability Matrix
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
                {ageBreakdown.map((item) => (
                  <div
                    key={item.name}
                    className="p-3.5 studio-panel flex items-center justify-between"
                  >
                    <div>
                      <span className="text-xs font-bold text-slate-900 dark:text-white">
                        Age {item.name} Years
                      </span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 block font-mono tabular-nums">
                        Historical: {item.historical.toLocaleString()}
                      </span>
                    </div>
                    <div className="text-right font-mono tabular-nums">
                      <span className="text-sm font-extrabold text-blue-700 dark:text-blue-400 block">
                        {item.forecasted.toLocaleString()} proj.
                      </span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        {item.percentageChange >= 0 ? '+' : ''}
                        {item.percentageChange}% shift
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: GENDER DISTRIBUTION */}
        {activeTab === 'gender' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center animate-fade-slide">
            <div className="lg:col-span-6 h-[330px] studio-panel p-4">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={genderBreakdown}
                    dataKey="forecasted"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={65}
                    outerRadius={105}
                    paddingAngle={4}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  >
                    {genderBreakdown.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={tooltipStyle}
                    itemStyle={{ color: isDark ? '#F8FAFC' : '#0F172A' }}
                  />
                  <Legend
                    wrapperStyle={{ fontSize: '12px', color: isDark ? '#CBD5E1' : '#334155' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="lg:col-span-6 space-y-3">
              <h4 className="font-extrabold text-slate-900 dark:text-white text-sm mb-2">
                Gender-Specific Forecast Breakdown
              </h4>
              {genderBreakdown.map((item, idx) => (
                <div
                  key={item.name}
                  className="p-4 studio-panel flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-3.5 h-3.5 rounded-full"
                      style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                    />
                    <div>
                      <p className="text-sm font-bold text-slate-900 dark:text-white">
                        {item.name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                        Historical Baseline: {item.historical.toLocaleString()} cases
                      </p>
                    </div>
                  </div>
                  <div className="text-right font-mono tabular-nums">
                    <p className="text-base font-extrabold text-slate-900 dark:text-white">
                      {item.forecasted.toLocaleString()} cases
                    </p>
                    <p
                      className={`text-xs font-bold ${
                        item.percentageChange >= 0
                          ? 'text-amber-600 dark:text-amber-400'
                          : 'text-teal-700 dark:text-teal-400'
                      }`}
                    >
                      {item.percentageChange >= 0 ? '+' : ''}
                      {item.percentageChange}% trajectory
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
