import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Compass,
  TrendingUp,
  Building2,
  Share2,
  BookOpen,
  Sparkles,
  Sliders,
  ShieldCheck,
  MapPin,
} from 'lucide-react';
import region12HeroImg from '../assets/images/region12_cartographic_hero_1796540220104.jpg';
import {
  DemographicBreakdownItem,
  JenksAnalysisResult,
  ModelMetrics,
  MunicipalityRiskProfile,
  TimePointForecast,
} from '../types';
import { StudioWorkspaceMode } from './Header';
import { SpatialMapLens } from './GeospatialMap';

interface HomePageProps {
  profiles: MunicipalityRiskProfile[];
  jenks: JenksAnalysisResult;
  metrics: ModelMetrics;
  timeSeries: TimePointForecast[];
  forecastHorizon: number;
  underservedCount: number;
  mitigatedHighCaseCount: number;
  dominantTransmission?: DemographicBreakdownItem;
  dominantAge?: DemographicBreakdownItem;
  onSelectMode: (mode: StudioWorkspaceMode) => void;
  onSelectSpatialLens: (lens: SpatialMapLens, municipalityName?: string) => void;
  onOpenAIReport: () => void;
  onOpenModelWorkbench: () => void;
  onOpenOverviewModal: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  profiles,
  jenks,
  metrics,
  timeSeries,
  forecastHorizon,
  underservedCount,
  mitigatedHighCaseCount,
  dominantTransmission,
  dominantAge,
  onSelectMode,
  onSelectSpatialLens,
  onOpenAIReport,
  onOpenModelWorkbench,
  onOpenOverviewModal,
}) => {
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const topHotspots = useMemo(
    () => [...profiles].sort((a, b) => b.activeCases - a.activeCases).slice(0, 4),
    [profiles]
  );

  const topNetRisks = useMemo(
    () => [...profiles].sort((a, b) => b.netRiskScore - a.netRiskScore).slice(0, 4),
    [profiles]
  );

  const totalProjectedCases = useMemo(
    () =>
      Math.round(
        timeSeries
          .filter((t) => t.isForecast)
          .reduce((acc, pt) => acc + pt.hybrid, 0)
      ),
    [timeSeries]
  );

  const treatmentHubMunicipalities = useMemo(
    () => profiles.filter((p) => p.testingCoverage.hasTreatmentHub).length,
    [profiles]
  );

  const primaryHotspot = topHotspots[0];
  const primaryNetRisk = topNetRisks[0];
  const forecastAccuracy = (100 - metrics.mape).toFixed(1);
  const jenksGvfPct = (jenks.gvf * 100).toFixed(1);

  return (
    <div className="space-y-8 animate-fade-slide">
      {/* 1. Editorial Hero Section (Balanced 2-Column Split, items-stretch) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Proposition & Primary Action */}
        <div className="lg:col-span-6 studio-card p-7 sm:p-10 flex flex-col justify-between gap-8">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-rose-700 dark:text-rose-400">
                Region XII (SOCCSKSARGEN)
              </span>
              <span aria-hidden="true">·</span>
              <span>Public Health Surveillance &amp; Spatial Risk Studio</span>
            </div>

            <h1 className="text-[clamp(2.1rem,3.4vw,3.25rem)] font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.08] text-balance">
              Distinguish high case counts from genuinely high risk.
            </h1>

            <p className="text-[15px] sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
              HIVisionary pairs 4-tier Fisher-Jenks hotspot analysis with multi-factor mitigation
              mapping, as-is DOH testing center coverage, and hybrid time-series forecasting across
              all 46 municipalities of Region XII.
            </p>
          </div>

          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onSelectSpatialLens('risk')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-bold shadow-sm transition-colors whitespace-nowrap shrink-0"
              >
                <Compass className="w-4 h-4" />
                <span>Open Spatial Risk Map</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => onSelectMode('centers')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700 text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                <Building2 className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                <span>Browse 33 Testing Centers</span>
              </button>
            </div>

            <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
              <span>1998–2025 Surveillance Baseline</span>
              <span aria-hidden="true">·</span>
              <span>Prophet + SARIMA + XGBoost</span>
              <span aria-hidden="true">·</span>
              <span>RA 11166 Aggregated Privacy</span>
            </div>
          </div>
        </div>

        {/* Right: Topographic Relief Cartographic Visual + Live Geographic Readout */}
        <div className="lg:col-span-6 relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-[#EAE8E1] dark:bg-[#0D1320] min-h-[340px] lg:min-h-full shadow-xs">
          {!heroImgFailed ? (
            <img
              src={region12HeroImg}
              alt="Topographic relief cartography of Southern Mindanao and Sarangani Bay in Region XII"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="w-full h-full object-cover object-center lg:absolute lg:inset-0 dark:opacity-70 dark:contrast-110 transition-opacity"
            />
          ) : (
            <div className="w-full h-full min-h-[340px] flex flex-col items-center justify-center p-8 bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-900 dark:to-slate-950 text-slate-600 dark:text-slate-300">
              <Compass className="w-10 h-10 text-rose-600 dark:text-rose-400 mb-3" />
              <p className="text-sm font-bold">Region XII Topographic Relief Atlas</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                South Cotabato · General Santos · Sultan Kudarat · Cotabato · Sarangani
              </p>
            </div>
          )}

          {/* Measured contrast scrim for bottom live geographic readout */}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/60 to-transparent p-6 sm:p-7 pt-16 text-white">
            <p className="text-xs font-medium text-slate-300 mb-3">
              Live Regional Divergence Snapshot · Click either focus area to inspect on map
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {primaryHotspot && (
                <button
                  type="button"
                  onClick={() => onSelectSpatialLens('hotspot', primaryHotspot.name)}
                  className="text-left p-3.5 rounded-xl bg-slate-950/75 hover:bg-slate-950/90 border border-white/15 transition-colors"
                >
                  <div className="text-[11px] font-medium text-slate-300">
                    Highest Case Volume (Jenks)
                  </div>
                  <div className="mt-1 flex items-baseline justify-between gap-2">
                    <span className="text-sm font-extrabold text-white truncate">
                      {primaryHotspot.name}
                    </span>
                    <span className="text-sm font-mono font-bold tabular-nums text-rose-300 shrink-0">
                      {Math.round(primaryHotspot.activeCases).toLocaleString()} cases
                    </span>
                  </div>
                  <div className="mt-1 text-[11px] text-slate-300">
                    {primaryHotspot.testingCoverage.localCenterCount} local DOH centers ·{' '}
                    {primaryHotspot.netRiskTier} net risk
                  </div>
                </button>
              )}

              {primaryNetRisk && (
                <button
                  type="button"
                  onClick={() => onSelectSpatialLens('risk', primaryNetRisk.name)}
                  className="text-left p-3.5 rounded-xl bg-slate-950/75 hover:bg-slate-950/90 border border-white/15 transition-colors"
                >
                  <div className="text-[11px] font-medium text-slate-300">
                    Highest Net Risk Priority
                  </div>
                  <div className="mt-1 flex items-baseline justify-between gap-2">
                    <span className="text-sm font-extrabold text-white truncate">
                      {primaryNetRisk.name}
                    </span>
                    <span className="text-sm font-mono font-bold tabular-nums text-amber-300 shrink-0">
                      {Math.round(primaryNetRisk.netRiskScore)}/100
                    </span>
                  </div>
                  <div className="mt-1 text-[11px] text-slate-300">
                    {primaryNetRisk.testingCoverage.nearestCenterDistanceKm.toFixed(1)} km to
                    nearest testing hub
                  </div>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Full-Width 4-Column Live Regional Proof Strip */}
      <section className="studio-card grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800 overflow-hidden">
        <div className="p-5 sm:p-6">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Municipalities Tracked
          </div>
          <div className="mt-1.5 text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
            {profiles.length}
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Across 5 provinces &amp; chartered cities
          </p>
        </div>

        <div className="p-5 sm:p-6">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            As-Is Testing Facilities
          </div>
          <div className="mt-1.5 text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
            33
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {underservedCount} underserved areas identified
          </p>
        </div>

        <div className="p-5 sm:p-6">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Jenks Goodness of Fit
          </div>
          <div className="mt-1.5 text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
            {jenksGvfPct}%
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            4-tier natural breaks clustering
          </p>
        </div>

        <div className="p-5 sm:p-6">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Ensemble Validation Accuracy
          </div>
          <div className="mt-1.5 text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
            {forecastAccuracy}%
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            MAPE {metrics.mape}% · R² {metrics.r2}
          </p>
        </div>
      </section>

      {/* 3. Asymmetric Editorial Bento Grid of Core Intelligence Modules */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Intelligence Workspaces
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
              Jump directly into any analytical view or spatial lens across the Region XII platform.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenOverviewModal}
            className="self-start sm:self-auto inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors"
          >
            <ShieldCheck className="w-4 h-4 text-teal-600 dark:text-teal-400" />
            <span>View Four-Pillar Methodology</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* 01. Spatial Risk Studio (2-column marquee card) */}
          <div className="lg:col-span-2 studio-card p-6 sm:p-7 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  01. Spatial Risk Studio &amp; Jenks Hotspot Map
                </h3>
                <Compass className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-2xl">
                Switch seamlessly between raw 4-tier Fisher-Jenks case clusters, multi-factor net
                risk with live factor-weight sliders, and the as-is network of 33 DOH testing
                centers. Currently,{' '}
                <strong className="font-semibold text-slate-900 dark:text-white">
                  {mitigatedHighCaseCount} high-case urban hubs
                </strong>{' '}
                have their net risk offset by on-site ART Treatment Hubs and Social Hygiene Clinics.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-4 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => onSelectSpatialLens('hotspot')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-white text-white dark:text-slate-950 text-xs font-bold transition-colors whitespace-nowrap"
              >
                <span>Jenks Hotspot Lens</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onSelectSpatialLens('risk')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#F8FAFC] dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 text-xs font-semibold transition-colors whitespace-nowrap"
              >
                <span>Multi-Factor Risk Lens</span>
              </button>
              <button
                type="button"
                onClick={() => onSelectSpatialLens('coverage')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#F8FAFC] dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 text-xs font-semibold transition-colors whitespace-nowrap"
              >
                <span>As-Is Testing Coverage</span>
              </button>
            </div>
          </div>

          {/* 02. Hybrid Forecasting Lab (1-column card) */}
          <button
            type="button"
            onClick={() => onSelectMode('forecast')}
            className="studio-card studio-card-interactive p-6 sm:p-7 text-left flex flex-col justify-between gap-6 group"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  02. Hybrid Forecasting Lab
                </h3>
                <TrendingUp className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" />
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Inspect 95% confidence bounds and tune Prophet, SARIMA, and XGBoost ensemble weights
                across a {forecastHorizon}-month projection horizon.
              </p>
              <div className="pt-2">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Projected {forecastHorizon}-Month Regional Total
                </div>
                <div className="text-2xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">
                  {totalProjectedCases.toLocaleString()} cases
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-bold text-blue-600 dark:text-blue-400">
              <span>Open Forecasting Studio</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </button>

          {/* 03. Testing Network Directory (1-column card) */}
          <button
            type="button"
            onClick={() => onSelectMode('centers')}
            className="studio-card studio-card-interactive p-6 sm:p-7 text-left flex flex-col justify-between gap-6 group"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  03. Testing Center Network
                </h3>
                <Building2 className="w-5 h-5 text-teal-600 dark:text-teal-400 shrink-0" />
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Locate all 33 DOH-accredited treatment hubs, Social Hygiene Clinics, and primary HIV
                care desks across Region XII.
              </p>
              <div className="pt-2 text-xs text-slate-500 dark:text-slate-400 space-y-1">
                <div className="flex items-center justify-between">
                  <span>Municipalities with ART Hubs</span>
                  <span className="font-mono font-bold tabular-nums text-slate-900 dark:text-white">
                    {treatmentHubMunicipalities}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Referral-Dependent Areas</span>
                  <span className="font-mono font-bold tabular-nums text-amber-700 dark:text-amber-400">
                    {underservedCount}
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-bold text-teal-700 dark:text-teal-400">
              <span>Open Facility Directory</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </button>

          {/* 04. Cohorts & Clinical Guide (2-column card) */}
          <div className="lg:col-span-2 studio-card p-6 sm:p-7 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  04. Cohort Exposure Vectors &amp; Clinical Care Guide
                </h3>
                <div className="flex items-center gap-2 text-purple-700 dark:text-purple-400 shrink-0">
                  <Share2 className="w-5 h-5" />
                  <BookOpen className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                </div>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-2xl">
                Track demographic shifts across gender, age brackets, and transmission modes—paired
                with non-stigmatizing PrEP, PEP, U=U, and Republic Act 11166 confidential testing
                protocols. Leading projected cohort:{' '}
                <strong className="font-semibold text-slate-900 dark:text-white">
                  {dominantTransmission?.name || 'Male to Male (MSM)'}
                </strong>{' '}
                · Peak age bracket:{' '}
                <strong className="font-semibold text-slate-900 dark:text-white">
                  {dominantAge?.name || '25-34'}
                </strong>
                .
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-4 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => onSelectMode('cohorts')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#F8FAFC] dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700 text-xs font-bold transition-colors whitespace-nowrap"
              >
                <span>Explore Cohort &amp; Vector Analytics</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onSelectMode('protocols')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#F8FAFC] dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700 text-xs font-semibold transition-colors whitespace-nowrap"
              >
                <span>Open Clinical Care &amp; RA 11166 Guide</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Claim-to-Proof Side-by-Side Comparison: Case Volume vs. Net Risk */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Top 4 Jenks Case Volume Hotspots */}
        <div className="studio-card p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                Highest Case Volume Hotspots (Jenks)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Urban hubs with the largest case totals—many backed by local ART hubs.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSelectSpatialLens('hotspot')}
              className="text-xs font-bold text-rose-600 dark:text-rose-400 hover:underline whitespace-nowrap shrink-0"
            >
              View on map
            </button>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800/90">
            {topHotspots.map((muni) => (
              <button
                key={muni.id}
                type="button"
                onClick={() => onSelectSpatialLens('hotspot', muni.name)}
                className="w-full py-3 flex items-center justify-between gap-4 text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 -mx-2 px-2 rounded-lg transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400 shrink-0" />
                    <span className="text-sm font-bold text-slate-900 dark:text-white truncate">
                      {muni.name}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                    {muni.province} · {muni.testingCoverage.localCenterCount} local DOH facilities ·{' '}
                    {muni.netRiskTier} net risk
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-sm font-mono font-bold tabular-nums text-slate-900 dark:text-white">
                    {Math.round(muni.activeCases).toLocaleString()}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {muni.jenksTier} tier
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Top 4 Multi-Factor Net Risk Priorities */}
        <div className="studio-card p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                Highest Multi-Factor Net Risk Priorities
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Municipalities where burden combines with limited local testing access.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSelectSpatialLens('risk')}
              className="text-xs font-bold text-amber-700 dark:text-amber-400 hover:underline whitespace-nowrap shrink-0"
            >
              Inspect weights
            </button>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800/90">
            {topNetRisks.map((muni) => (
              <button
                key={muni.id}
                type="button"
                onClick={() => onSelectSpatialLens('risk', muni.name)}
                className="w-full py-3 flex items-center justify-between gap-4 text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 -mx-2 px-2 rounded-lg transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                    <span className="text-sm font-bold text-slate-900 dark:text-white truncate">
                      {muni.name}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                    {muni.province} · {muni.testingCoverage.nearestCenterDistanceKm.toFixed(1)} km
                    to nearest center · {muni.testingCoverage.coverageStatus}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-sm font-mono font-bold tabular-nums text-amber-700 dark:text-amber-400">
                    {Math.round(muni.netRiskScore)}/100
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {muni.netRiskTier} risk
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Executive Tools & Briefing Strip */}
      <section className="studio-card p-6 sm:p-7 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
        <div className="space-y-1 max-w-2xl">
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
            Ready to brief regional health planners?
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Compile a downloadable situation briefing, recalibrate hybrid forecast weights, or ask
            the Gemini Epidemiological Advisor in the bottom-right corner about any municipality.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenModelWorkbench}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 text-xs font-semibold transition-colors whitespace-nowrap"
          >
            <Sliders className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            <span>Model Tuning</span>
          </button>

          <button
            type="button"
            onClick={onOpenAIReport}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-white text-white dark:text-slate-950 text-xs font-bold transition-colors whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5 text-rose-400 dark:text-rose-600" />
            <span>Generate Situation Briefing</span>
          </button>
        </div>
      </section>
    </div>
  );
};
