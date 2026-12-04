import React from 'react';
import {
  Activity,
  TrendingUp,
  ShieldAlert,
  Building2,
  BrainCircuit,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import {
  TimePointForecast,
  ModelMetrics,
  DemographicBreakdownItem,
  MunicipalityRiskProfile,
} from '../types';
import { useAnimatedNumber } from '../services/useAnimatedNumber';
import { SpatialMapLens } from './GeospatialMap';
import { StudioWorkspaceMode } from './Header';

interface KPIOverviewProps {
  timeSeries: TimePointForecast[];
  metrics: ModelMetrics;
  topHotspotProfile?: MunicipalityRiskProfile;
  topNetRiskProfile?: MunicipalityRiskProfile;
  mitigatedHighCaseCount?: number;
  underservedCount?: number;
  jenksGvf?: number;
  dominantTransmission: DemographicBreakdownItem | undefined;
  genderBreakdown: DemographicBreakdownItem[];
  activeLens?: SpatialMapLens;
  onSelectLens?: (lens: SpatialMapLens, muniName?: string) => void;
  onSelectMode?: (mode: StudioWorkspaceMode) => void;
}

export const KPIOverview: React.FC<KPIOverviewProps> = ({
  timeSeries,
  metrics,
  topHotspotProfile,
  topNetRiskProfile,
  mitigatedHighCaseCount = 0,
  underservedCount = 0,
  jenksGvf = 0.94,
  activeLens,
  onSelectLens,
  onSelectMode,
}) => {
  const historicalPoints = timeSeries.filter((t) => !t.isForecast);
  const forecastPoints = timeSeries.filter((t) => t.isForecast);

  const totalHistorical = historicalPoints.reduce((acc, curr) => acc + (curr.historical || 0), 0);
  const totalForecasted = forecastPoints.reduce((acc, curr) => acc + curr.hybrid, 0);

  const earliestYear =
    historicalPoints.length > 0 && historicalPoints[0]?.date
      ? String(historicalPoints[0].date).substring(0, 4)
      : '1998';
  const latestHistYear =
    historicalPoints.length > 0 && historicalPoints[historicalPoints.length - 1]?.date
      ? String(historicalPoints[historicalPoints.length - 1].date).substring(0, 4)
      : '2025';

  const last12HistSum = historicalPoints
    .slice(-12)
    .reduce((acc, curr) => acc + (curr.historical || 0), 0);
  const growthRate =
    last12HistSum > 0 ? ((totalForecasted - last12HistSum) / last12HistSum) * 100 : 0;
  const isGrowthPositive = growthRate >= 0;

  // Smooth hardware-efficient animated numbers
  const animHistorical = Math.round(useAnimatedNumber(totalHistorical));
  const animForecasted = Math.round(useAnimatedNumber(totalForecasted));
  const animHotspotCases = Math.round(useAnimatedNumber(topHotspotProfile?.activeCases || 0));
  const animTopRiskScore = Math.round(useAnimatedNumber(topNetRiskProfile?.netRiskScore || 0));
  const animAccuracy = useAnimatedNumber(100 - metrics.mape);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
      {/* 1. Jenks Natural Breaks Hotspot Lead */}
      <button
        type="button"
        onClick={() => onSelectLens?.('hotspot', topHotspotProfile?.name)}
        className={`studio-card studio-card-interactive p-4 text-left flex flex-col justify-between relative overflow-hidden ${
          activeLens === 'hotspot'
            ? 'ring-2 ring-rose-600/80 dark:ring-rose-500/80 border-rose-300 dark:border-rose-700'
            : ''
        }`}
      >
        <div>
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400 mb-1.5">
            <span>01 · Jenks Case Hotspot</span>
            <Activity className="w-4 h-4 text-rose-600 dark:text-rose-400" />
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-lg font-extrabold text-slate-900 dark:text-white tracking-tight truncate">
              {topHotspotProfile?.name || 'General Santos'}
            </p>
            <span className="text-sm font-mono font-bold text-rose-600 dark:text-rose-400 tabular-nums shrink-0">
              {animHotspotCases.toLocaleString()}
            </span>
          </div>
        </div>
        <div className="mt-3 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
          <span>GVF Fit: {(jenksGvf * 100).toFixed(1)}%</span>
          <span>Net Risk: {topHotspotProfile?.netRiskScore || 52}/100</span>
        </div>
      </button>

      {/* 2. Highest Multi-Factor Net Risk */}
      <button
        type="button"
        onClick={() => onSelectLens?.('risk', topNetRiskProfile?.name)}
        className={`studio-card studio-card-interactive p-4 text-left flex flex-col justify-between relative overflow-hidden ${
          activeLens === 'risk'
            ? 'ring-2 ring-amber-500 border-amber-300 dark:border-amber-600'
            : ''
        }`}
      >
        <div>
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 mb-1.5">
            <span>02 · Highest Actual Risk</span>
            <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-lg font-extrabold text-slate-900 dark:text-white tracking-tight truncate">
              {topNetRiskProfile?.name || 'Polomolok'}
            </p>
            <span className="text-sm font-mono font-bold text-amber-600 dark:text-amber-400 tabular-nums shrink-0">
              {animTopRiskScore}/100
            </span>
          </div>
        </div>
        <div className="mt-3 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
          <span>Mitigation: {topNetRiskProfile?.mitigationScore || 38}/100</span>
          <span className="font-mono text-amber-700 dark:text-amber-400 font-semibold tabular-nums">
            {topNetRiskProfile?.testingCoverage.nearestHubDistanceKm || 0} km to Hub
          </span>
        </div>
      </button>

      {/* 3. As-Is Testing Center Coverage & Service Gaps */}
      <button
        type="button"
        onClick={() => onSelectLens?.('coverage')}
        className={`studio-card studio-card-interactive p-4 text-left flex flex-col justify-between relative overflow-hidden ${
          activeLens === 'coverage'
            ? 'ring-2 ring-teal-600 dark:ring-teal-500 border-teal-300 dark:border-teal-700'
            : ''
        }`}
      >
        <div>
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400 mb-1.5">
            <span>03 · As-Is Testing Network</span>
            <Building2 className="w-4 h-4 text-teal-600 dark:text-teal-400" />
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-lg font-extrabold text-slate-900 dark:text-white font-mono tabular-nums tracking-tight">
              {underservedCount}{' '}
              <span className="text-xs font-sans font-bold text-rose-600 dark:text-rose-400">
                Underserved Munis
              </span>
            </p>
          </div>
        </div>
        <div className="mt-3 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
          <span className="text-teal-700 dark:text-teal-400 font-semibold">
            {mitigatedHighCaseCount} Hub-Mitigated Cities
          </span>
          <span className="font-mono">33 Centers</span>
        </div>
      </button>

      {/* 4. Projected Case Trajectory */}
      <button
        type="button"
        onClick={() => onSelectMode?.('forecast')}
        className="studio-card studio-card-interactive p-4 text-left flex flex-col justify-between"
      >
        <div>
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 mb-1.5">
            <span>04 · Projected Horizon</span>
            <TrendingUp className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-xl font-extrabold text-slate-900 dark:text-white font-mono tabular-nums tracking-tight">
              {animForecasted.toLocaleString()}
            </p>
            <span
              className={`text-xs font-mono font-bold flex items-center tabular-nums ${
                isGrowthPositive
                  ? 'text-amber-600 dark:text-amber-400'
                  : 'text-teal-600 dark:text-teal-400'
              }`}
            >
              {isGrowthPositive ? (
                <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" />
              ) : (
                <ArrowDownRight className="w-3.5 h-3.5 mr-0.5" />
              )}
              {isGrowthPositive ? '+' : ''}
              {growthRate.toFixed(1)}%
            </span>
          </div>
        </div>
        <div className="mt-3 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
          <span>
            Base ({earliestYear}–{latestHistYear}): {animHistorical.toLocaleString()}
          </span>
          <span className="font-sans text-blue-600 dark:text-blue-400 font-semibold">Lab →</span>
        </div>
      </button>

      {/* 5. Hybrid Ensemble Model Validation */}
      <button
        type="button"
        onClick={() => onSelectMode?.('forecast')}
        className="studio-card studio-card-interactive p-4 text-left flex flex-col justify-between"
      >
        <div>
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
            <span>05 · Ensemble Accuracy</span>
            <BrainCircuit className="w-4 h-4 text-teal-600 dark:text-teal-400" />
          </div>
          <p className="text-xl font-extrabold text-teal-700 dark:text-teal-400 font-mono tabular-nums tracking-tight">
            {animAccuracy.toFixed(1)}%
          </p>
        </div>
        <div className="mt-3 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
          <span>MAPE: {metrics.mape}%</span>
          <span>R²: {metrics.r2}</span>
        </div>
      </button>
    </div>
  );
};
