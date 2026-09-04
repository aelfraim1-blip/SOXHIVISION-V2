import React from 'react';
import {
  Users,
  TrendingUp,
  MapPin,
  ShieldAlert,
  BrainCircuit,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import { TimePointForecast, ModelMetrics, DemographicBreakdownItem } from '../types';

interface KPIOverviewProps {
  timeSeries: TimePointForecast[];
  metrics: ModelMetrics;
  topMunicipalityName: string;
  topMunicipalityCases: number;
  dominantTransmission: DemographicBreakdownItem | undefined;
  genderBreakdown: DemographicBreakdownItem[];
}

export const KPIOverview: React.FC<KPIOverviewProps> = ({
  timeSeries,
  metrics,
  topMunicipalityName,
  topMunicipalityCases,
  dominantTransmission,
  genderBreakdown,
}) => {
  // Aggregate Historical vs Forecasted Sums
  const historicalPoints = timeSeries.filter((t) => !t.isForecast);
  const forecastPoints = timeSeries.filter((t) => t.isForecast);

  const totalHistorical = historicalPoints.reduce((acc, curr) => acc + (curr.historical || 0), 0);
  const totalForecasted = forecastPoints.reduce((acc, curr) => acc + curr.hybrid, 0);

  // Dynamic baseline year calculation starting from earliest year
  const earliestYear = historicalPoints.length > 0 && historicalPoints[0]?.date
    ? String(historicalPoints[0].date).substring(0, 4) 
    : '1998';
  const latestHistYear = historicalPoints.length > 0 && historicalPoints[historicalPoints.length - 1]?.date
    ? String(historicalPoints[historicalPoints.length - 1].date).substring(0, 4) 
    : '2025';

  // YoY growth rate comparison (last 12 months historical vs next 12 months forecast)
  const last12HistSum = historicalPoints
    .slice(-12)
    .reduce((acc, curr) => acc + (curr.historical || 0), 0);
  const growthRate = last12HistSum > 0 ? ((totalForecasted - last12HistSum) / last12HistSum) * 100 : 0;
  const isGrowthPositive = growthRate >= 0;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      {/* 1. Historical Cases */}
      <div className="bg-[#1E293B] p-5 rounded-xl border border-slate-700 shadow-xl relative overflow-hidden flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-1">
            <p className="text-slate-400 text-xs font-medium uppercase tracking-wider">
              Surveillance Total
            </p>
            <div className="p-1.5 rounded-md bg-blue-500/10 text-blue-400">
              <Users className="w-3.5 h-3.5" />
            </div>
          </div>
          <p className="text-2xl font-bold text-white tracking-tight">
            {totalHistorical.toLocaleString()}
          </p>
        </div>
        <p className="mt-3 text-xs text-slate-400">
          Baseline {earliestYear} - {latestHistYear}
        </p>
      </div>

      {/* 2. Forecasted Total */}
      <div className="bg-[#1E293B] p-5 rounded-xl border border-slate-700 shadow-xl relative overflow-hidden flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-1">
            <p className="text-slate-400 text-xs font-medium uppercase tracking-wider">
              Forecasted Total (Q4)
            </p>
            <div className="p-1.5 rounded-md bg-indigo-500/10 text-indigo-400">
              <TrendingUp className="w-3.5 h-3.5" />
            </div>
          </div>
          <p className="text-2xl font-bold text-white tracking-tight">
            {totalForecasted.toLocaleString()}
          </p>
        </div>
        <div className="mt-3 flex items-center text-xs text-emerald-400 font-semibold">
          {isGrowthPositive ? (
            <ArrowUpRight className="w-3.5 h-3.5 mr-1 text-amber-400" />
          ) : (
            <ArrowDownRight className="w-3.5 h-3.5 mr-1 text-emerald-400" />
          )}
          <span>{isGrowthPositive ? '+' : ''}{growthRate.toFixed(1)}% YoY Projection</span>
        </div>
      </div>

      {/* 3. Highest Risk Cluster */}
      <div className="bg-[#1E293B] p-5 rounded-xl border border-slate-700 shadow-xl relative overflow-hidden flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-1">
            <p className="text-slate-400 text-xs font-medium uppercase tracking-wider">
              Highest Risk Cluster
            </p>
            <div className="p-1.5 rounded-md bg-rose-500/10 text-rose-400">
              <MapPin className="w-3.5 h-3.5" />
            </div>
          </div>
          <p className="text-2xl font-bold text-white tracking-tight truncate">
            {topMunicipalityName || 'Koronadal'}
          </p>
        </div>
        <p className="mt-3 text-xs text-rose-400 font-medium">
          {topMunicipalityCases.toLocaleString()} Est. Cases (High Burden)
        </p>
      </div>

      {/* 4. Transmission Lead */}
      <div className="bg-[#1E293B] p-5 rounded-xl border border-slate-700 shadow-xl relative overflow-hidden flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-1">
            <p className="text-slate-400 text-xs font-medium uppercase tracking-wider">
              Transmission Lead
            </p>
            <div className="p-1.5 rounded-md bg-purple-500/10 text-purple-400">
              <ShieldAlert className="w-3.5 h-3.5" />
            </div>
          </div>
          <p className="text-xl font-bold text-white tracking-tight truncate">
            {dominantTransmission?.name || 'Male to Male (MSM)'}
          </p>
        </div>
        <p className="mt-3 text-xs text-slate-400">
          {(dominantTransmission?.forecasted || 0).toLocaleString()} Proj. Volume
        </p>
      </div>

      {/* 5. Hybrid Model Error / MAPE */}
      <div className="bg-[#1E293B] p-5 rounded-xl border border-slate-700 shadow-xl relative overflow-hidden flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-1">
            <p className="text-slate-400 text-xs font-medium uppercase tracking-wider">
              Ensemble Model Accuracy
            </p>
            <div className="p-1.5 rounded-md bg-teal-500/10 text-teal-400">
              <BrainCircuit className="w-3.5 h-3.5" />
            </div>
          </div>
          <p className="text-2xl font-bold text-teal-300 tracking-tight">
            {(100 - metrics.mape).toFixed(1)}% <span className="text-xs text-slate-400 font-normal">Acc.</span>
          </p>
        </div>
        <p className="mt-3 text-xs text-slate-400 flex items-center justify-between">
          <span>MAPE: <strong className="text-teal-300">{metrics.mape}%</strong></span>
          <span>RMSE: <strong className="text-indigo-300">{metrics.rmse}</strong></span>
        </p>
      </div>
    </div>
  );
};
