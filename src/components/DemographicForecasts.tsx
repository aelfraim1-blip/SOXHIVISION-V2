import React, { useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  Cell,
  PieChart,
  Pie,
} from 'recharts';
import {
  Users,
  ShieldAlert,
  ArrowRight,
  TrendingUp,
  Layers,
  HeartHandshake,
} from 'lucide-react';
import {
  DemographicBreakdownItem,
  TransmissionMatrixCell,
} from '../types';

interface DemographicForecastsProps {
  genderBreakdown: DemographicBreakdownItem[];
  ageBreakdown: DemographicBreakdownItem[];
  transmissionBreakdown: DemographicBreakdownItem[];
  transmissionMatrix: TransmissionMatrixCell[];
}

export const DemographicForecasts: React.FC<DemographicForecastsProps> = ({
  genderBreakdown,
  ageBreakdown,
  transmissionBreakdown,
  transmissionMatrix,
}) => {
  const [activeTab, setActiveTab] = useState<'gender' | 'age' | 'transmission'>('transmission');

  // Custom Recharts Tooltip
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#0B0E14] border border-slate-700 p-3 rounded-lg shadow-xl text-xs text-white">
          <p className="font-bold border-b border-slate-800 pb-1 mb-1.5">{label}</p>
          {payload.map((entry: any, index: number) => (
            <div key={`item-${index}`} className="flex items-center justify-between gap-4 py-0.5">
              <span className="flex items-center gap-1.5" style={{ color: entry.color }}>
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
                <span>{entry.name}:</span>
              </span>
              <strong className="font-semibold">{entry.value.toLocaleString()} cases</strong>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-[#1E293B] border border-slate-700 rounded-xl p-5 shadow-xl mb-6">
      {/* Header & Tabs */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-5 pb-3 border-b border-slate-800">
        <div>
          <div className="flex items-center space-x-2">
            <Users className="w-5 h-5 text-indigo-400" />
            <h2 className="text-lg font-bold text-white">
              Demographic & Transmission Matrix Analysis
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Breakdown across Genders, Age Brackets, and Gender-Specific Modes of Transmission
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex bg-[#0B0E14] p-1 rounded-lg border border-slate-800">
          <button
            onClick={() => setActiveTab('transmission')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition flex items-center gap-1.5 ${
              activeTab === 'transmission'
                ? 'bg-purple-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Mode of Transmission</span>
          </button>

          <button
            onClick={() => setActiveTab('gender')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition flex items-center gap-1.5 ${
              activeTab === 'gender'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Gender Breakdown</span>
          </button>

          <button
            onClick={() => setActiveTab('age')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition flex items-center gap-1.5 ${
              activeTab === 'age'
                ? 'bg-teal-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Age Distribution</span>
          </button>
        </div>
      </div>

      {/* TAB 1: MODE OF TRANSMISSION BETWEEN GENDERS */}
      {activeTab === 'transmission' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Transmission Bar Chart */}
            <div className="lg:col-span-7 bg-[#0B0E14] p-4 rounded-xl border border-slate-800">
              <h3 className="text-sm font-bold text-slate-200 mb-3 flex items-center justify-between">
                <span>Transmission Mode: Historical vs Forecast</span>
                <span className="text-xs text-slate-400 font-normal">Next 12 Months Projection</span>
              </h3>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={transmissionBreakdown} margin={{ top: 10, right: 10, left: 0, bottom: 25 }}>
                    <XAxis
                      dataKey="name"
                      stroke="#64748b"
                      fontSize={11}
                      tickLine={false}
                      interval={0}
                      angle={-15}
                      textAnchor="end"
                    />
                    <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                    <Bar dataKey="historical" name="Historical Cases" fill="#475569" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="forecasted" name="Hybrid Forecasted Cases" fill="#a855f7" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Transmission Matrix & Gender Flow */}
            <div className="lg:col-span-5 bg-[#0B0E14] p-4 rounded-xl border border-slate-800 flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-200 mb-1 flex items-center gap-1.5">
                  <HeartHandshake className="w-4 h-4 text-purple-400" />
                  <span>Gender-to-Gender Transmission Vectors</span>
                </h3>
                <p className="text-xs text-slate-400 mb-3">
                  Inter-gender exposure dynamics and forecasted case proportions
                </p>

                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  {transmissionMatrix.map((cell, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded-lg bg-[#1E293B] border border-slate-700 hover:border-slate-600 transition flex items-center justify-between"
                    >
                      <div>
                        <div className="flex items-center space-x-1.5 text-xs font-semibold text-slate-200">
                          <span className="text-blue-400 font-bold">{cell.sourceGender}</span>
                          <ArrowRight className="w-3 h-3 text-slate-500" />
                          <span className="text-purple-400 font-bold">{cell.targetGender}</span>
                        </div>
                        <span className="text-[11px] text-slate-400 block mt-0.5">{cell.mode}</span>
                      </div>

                      <div className="text-right">
                        <span className="text-xs font-bold text-purple-300 block">
                          {cell.forecastedCases.toLocaleString()} cases
                        </span>
                        <span className="text-[10px] text-teal-400 font-semibold">
                          {cell.percentageOfTotal}% of Total
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-3 pt-3 border-t border-slate-800 text-[11px] text-slate-400">
                💡 <strong className="text-slate-300">Epidemiological Note:</strong> Male-to-Male (MSM)
                and Heterosexual (Male to Female / Female to Male) transmission represent over 85% of active forecast vectors.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: GENDER BREAKDOWN */}
      {activeTab === 'gender' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-[#0B0E14] p-4 rounded-xl border border-slate-800">
            <h3 className="text-sm font-bold text-slate-200 mb-3">
              Gender Distribution: Historical vs Hybrid Forecast
            </h3>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={genderBreakdown} margin={{ top: 10, right: 10, left: 0, bottom: 10 }}>
                  <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} />
                  <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                  <Bar dataKey="historical" name="Historical Cases" fill="#475569" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="forecasted" name="Forecasted Cases" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#0B0E14] p-4 rounded-xl border border-slate-800">
            <h3 className="text-sm font-bold text-slate-200 mb-3">
              Forecasted Gender Share (%)
            </h3>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={genderBreakdown}
                    dataKey="forecasted"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    innerRadius={45}
                    paddingAngle={3}
                    label={({ name, percent }: any) => `${name}: ${((percent || 0) * 100).toFixed(1)}%`}
                  >
                    {genderBreakdown.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color || '#3b82f6'} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-2 mt-2">
              {genderBreakdown.map((item) => (
                <div key={item.name} className="flex justify-between items-center text-xs text-slate-300">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                    <span>{item.name}</span>
                  </div>
                  <div className="font-semibold">
                    <span>{item.forecasted.toLocaleString()}</span>
                    <span
                      className={`ml-2 text-[11px] ${
                        item.percentageChange >= 0 ? 'text-amber-400' : 'text-emerald-400'
                      }`}
                    >
                      ({item.percentageChange >= 0 ? '+' : ''}
                      {item.percentageChange}%)
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: AGE DISTRIBUTION */}
      {activeTab === 'age' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 bg-[#0B0E14] p-4 rounded-xl border border-slate-800">
            <h3 className="text-sm font-bold text-slate-200 mb-3">
              Age Group Cohort Growth & Forecast
            </h3>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ageBreakdown} margin={{ top: 10, right: 10, left: 0, bottom: 10 }}>
                  <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} />
                  <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                  <Bar dataKey="historical" name="Historical Baseline" fill="#475569" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="forecasted" name="Hybrid Model Projection" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-4 bg-[#0B0E14] p-4 rounded-xl border border-slate-800 flex flex-col justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-200 mb-3">
                Age Bracket Vulnerability Index
              </h3>
              <div className="space-y-2.5">
                {ageBreakdown.map((item) => (
                  <div key={item.name} className="p-2.5 bg-[#1E293B] rounded-lg border border-slate-700">
                    <div className="flex justify-between items-center text-xs font-semibold text-slate-200">
                      <span>Age Bracket {item.name}</span>
                      <span className="text-teal-400">{item.forecasted.toLocaleString()} cases</span>
                    </div>
                    <div className="w-full bg-slate-800 h-1.5 rounded-full mt-1.5 overflow-hidden">
                      <div
                        className="h-full bg-teal-500 rounded-full"
                        style={{
                          width: `${Math.min(
                            100,
                            (item.forecasted /
                              (Math.max(...ageBreakdown.map((a) => a.forecasted)) || 1)) *
                              100
                          )}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-3 pt-3 border-t border-slate-800 text-[11px] text-slate-400">
              📌 The 15-24 and 25-34 age demographics account for ~73% of projected new cases.
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
