import React, { useState, useMemo, useEffect } from 'react';
import { Header, StudioWorkspaceMode } from './components/Header';
import { KPIOverview } from './components/KPIOverview';
import { GeospatialMap, SpatialMapLens } from './components/GeospatialMap';
import { DemographicForecasts } from './components/DemographicForecasts';
import { HybridModelWorkbench } from './components/HybridModelWorkbench';
import { ModelTuningModal } from './components/ModelTuningModal';
import { HIVInformationModule } from './components/HIVInformationModule';
import { Region12TestingCenters } from './components/Region12TestingCenters';
import { DriveDataImporterModal } from './components/DriveDataImporterModal';
import { AIReportGeneratorModal } from './components/AIReportGeneratorModal';
import { GeminiChatbot } from './components/GeminiChatbot';
import { LandingPage } from './components/LandingPage';
import { IntroSplashScreen } from './components/IntroSplashScreen';
import { HomePage } from './components/HomePage';
import { ThemeColorKey, applyThemeToDocument } from './services/themeEngine';

import {
  Share2,
  TrendingUp,
  BookOpen,
  Building2,
  Compass,
  ArrowRight,
  ShieldCheck,
  Home,
} from 'lucide-react';

import {
  DashboardFilterState,
  HybridForecastConfig,
  DriveSourceInfo,
  SurveillanceRecord,
  RiskFactorWeights,
} from './types';
import {
  generateDefaultSurveillanceData,
  MUNICIPALITIES,
  SOUTH_COTABATO_COORDINATES,
  DEFAULT_DRIVE_FOLDER_URL,
  extractDriveFolderId,
} from './services/dataEngine';
import {
  filterSurveillanceData,
  runHybridForecast,
  computeDemographicForecasts,
  DEFAULT_FORECAST_CONFIG,
} from './services/hybridModelEngine';
import {
  DEFAULT_RISK_WEIGHTS,
  evaluateSpatialRiskProfiles,
  normalizeMuniKey,
} from './services/spatialRiskEngine';

export default function App() {
  const themeColor: ThemeColorKey = 'crimson';
  const [colorMode, setColorMode] = useState<'dark' | 'light'>(() => {
    try {
      const saved = window.localStorage.getItem('hivisionary_theme_mode');
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {
      // Ignore storage access restrictions
    }
    return 'light';
  });

  useEffect(() => {
    applyThemeToDocument(themeColor);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (colorMode === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.style.colorScheme = colorMode;
    try {
      window.localStorage.setItem('hivisionary_theme_mode', colorMode);
    } catch {
      // Ignore storage access restrictions
    }
  }, [colorMode]);

  const toggleColorMode = () => {
    setColorMode((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Animated Loading / Landing Intro Screen (plays on every page open or reload)
  const [showIntroSplash, setShowIntroSplash] = useState(true);

  // Primary Studio Workspace Mode (defaults to the dedicated Home Page)
  const [activeMode, setActiveMode] = useState<StudioWorkspaceMode>('home');

  // Spatial Intelligence Map State
  const [activeSpatialLens, setActiveSpatialLens] = useState<SpatialMapLens>('hotspot');
  const [spatialMetricMode, setSpatialMetricMode] = useState<'Forecasted' | 'Historical'>(
    'Forecasted'
  );
  const [riskWeights, setRiskWeights] = useState<RiskFactorWeights>(DEFAULT_RISK_WEIGHTS);

  // 1. Surveillance Dataset
  const [surveillanceData, setSurveillanceData] = useState<SurveillanceRecord[]>(() =>
    generateDefaultSurveillanceData()
  );

  // 2. Drive & Source Info
  const [driveInfo, setDriveInfo] = useState<DriveSourceInfo>({
    url: DEFAULT_DRIVE_FOLDER_URL,
    folderId: extractDriveFolderId(DEFAULT_DRIVE_FOLDER_URL),
    loadedAt: 'Connected',
    recordCount: surveillanceData.length,
    status: 'drive_connected',
    fileName: 'Google Drive Spreadsheets Folder',
  });

  // 3. Filter Controls State
  const [filters, setFilters] = useState<DashboardFilterState>({
    municipality: 'all',
    gender: 'all',
    ageGroup: 'all',
    transmissionMode: 'all',
    startYear: 1998,
    endYear: 2025,
    forecastHorizon: 12,
  });

  // 4. Hybrid Model Configuration
  const [modelConfig, setModelConfig] = useState<HybridForecastConfig>({
    ...DEFAULT_FORECAST_CONFIG,
    forecastMonths: filters.forecastHorizon,
  });

  useEffect(() => {
    setModelConfig((prev) => ({ ...prev, forecastMonths: filters.forecastHorizon }));
  }, [filters.forecastHorizon]);

  // 5. Modal Visibility States
  const [isDriveModalOpen, setIsDriveModalOpen] = useState(false);
  const [isModelWorkbenchOpen, setIsModelWorkbenchOpen] = useState(false);
  const [isAIReportOpen, setIsAIReportOpen] = useState(false);
  const [isOverviewModalOpen, setIsOverviewModalOpen] = useState(false);

  // Filtered dataset for local time series (responds to all filters)
  const filteredRecords = useMemo(
    () => filterSurveillanceData(surveillanceData, filters),
    [surveillanceData, filters]
  );

  // Filtered dataset for regional baseline (ignores municipality filter for stable metrics)
  const regionalFilteredRecords = useMemo(
    () => filterSurveillanceData(surveillanceData, { ...filters, municipality: 'all' }),
    [
      surveillanceData,
      filters.gender,
      filters.ageGroup,
      filters.transmissionMode,
      filters.startYear,
      filters.endYear,
    ]
  );

  // Run Hybrid Forecast (Prophet + SARIMA + XGBoost) for local time series
  const { timeSeries } = useMemo(
    () => runHybridForecast(filteredRecords, modelConfig),
    [filteredRecords, modelConfig]
  );

  // Run Hybrid Forecast for regional baseline (stable metrics)
  const { metrics } = useMemo(
    () => runHybridForecast(regionalFilteredRecords, modelConfig),
    [regionalFilteredRecords, modelConfig]
  );

  // Demographic & Transmission Mode Forecasts
  const { genderBreakdown, ageBreakdown, transmissionBreakdown, transmissionMatrix } = useMemo(
    () => computeDemographicForecasts(surveillanceData, filters),
    [surveillanceData, filters]
  );

  // Compute Municipality Historical vs Forecast Totals (responds to cohort filters)
  const municipalityMapInfo = useMemo(() => {
    const datasetMuniNames: string[] = Array.from(
      new Set(regionalFilteredRecords.map((r) => r.municipality))
    );

    const baseList = [...MUNICIPALITIES];

    datasetMuniNames.forEach((name: string) => {
      if (!name) return;
      const exists = baseList.some((m) => m.name.toLowerCase() === name.toLowerCase());
      if (!exists) {
        const key = name.toUpperCase();
        const coords = SOUTH_COTABATO_COORDINATES[key] || {
          lat: 6.38 + Math.sin(name.length) * 0.2,
          lng: 124.85 + Math.cos(name.length) * 0.2,
          province: 'South Cotabato / Region XII',
          region: 'Region XII (SOCCSKSARGEN)',
          population: 60000,
        };
        baseList.push({
          id: `muni_${name.replace(/\s+/g, '_').toLowerCase()}`,
          name,
          province: coords.province,
          region: coords.region,
          lat: coords.lat,
          lng: coords.lng,
          population: coords.population,
          riskLevel: 'Moderate',
          historicalTotal: 0,
          forecastedTotal: 0,
        });
      }
    });

    return baseList.map((muni) => {
      const muniRecords = regionalFilteredRecords.filter(
        (r) => r.municipality.toLowerCase() === muni.name.toLowerCase()
      );
      const histTotal = muniRecords.reduce((acc, curr) => acc + curr.cases, 0);

      const muniForecast = runHybridForecast(muniRecords, modelConfig);
      const forecastPoints = muniForecast.timeSeries.filter((t) => t.isForecast);
      const foreTotal = forecastPoints.reduce((acc, curr) => acc + curr.hybrid, 0);

      return {
        ...muni,
        historicalTotal: histTotal,
        forecastedTotal: foreTotal,
      };
    });
  }, [regionalFilteredRecords, modelConfig]);

  // Run Jenks Natural Breaks Hotspot Analysis, As-Is Testing Coverage, & Multi-Factor Risk Evaluation
  const { profiles: spatialProfiles, jenks: jenksAnalysis, summaryStats } = useMemo(
    () =>
      evaluateSpatialRiskProfiles(
        municipalityMapInfo,
        riskWeights,
        spatialMetricMode,
        filters.forecastHorizon
      ),
    [municipalityMapInfo, riskWeights, spatialMetricMode, filters.forecastHorizon]
  );

  // Top Jenks Case Hotspot Municipality vs Top Multi-Factor Net Risk Municipality
  const topHotspotProfile = useMemo(
    () => [...spatialProfiles].sort((a, b) => b.activeCases - a.activeCases)[0],
    [spatialProfiles]
  );

  const topNetRiskProfile = useMemo(
    () => [...spatialProfiles].sort((a, b) => b.netRiskScore - a.netRiskScore)[0],
    [spatialProfiles]
  );

  const dominantTransmission = useMemo(
    () => [...transmissionBreakdown].sort((a, b) => b.forecasted - a.forecasted)[0],
    [transmissionBreakdown]
  );

  const dominantAge = useMemo(
    () => [...ageBreakdown].sort((a, b) => b.forecasted - a.forecasted)[0],
    [ageBreakdown]
  );

  const handleResetFilters = () => {
    setFilters({
      municipality: 'all',
      gender: 'all',
      ageGroup: 'all',
      transmissionMode: 'all',
      startYear: 1998,
      endYear: 2025,
      forecastHorizon: 12,
    });
  };

  const handleCustomDataLoaded = (parsedRecords: SurveillanceRecord[]) => {
    setSurveillanceData(parsedRecords);
  };

  const handleResetToDefaultData = () => {
    const defaultData = generateDefaultSurveillanceData();
    setSurveillanceData(defaultData);
    setDriveInfo({
      url: DEFAULT_DRIVE_FOLDER_URL,
      folderId: extractDriveFolderId(DEFAULT_DRIVE_FOLDER_URL),
      loadedAt: new Date().toLocaleTimeString(),
      recordCount: defaultData.length,
      status: 'drive_connected',
      fileName: 'Google Drive Spreadsheets Folder',
    });
  };

  const handleSelectMode = (mode: StudioWorkspaceMode) => {
    setActiveMode(mode);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectLensFromKpi = (lens: SpatialMapLens, muniName?: string) => {
    setActiveSpatialLens(lens);
    setActiveMode('spatial');
    if (muniName) {
      const matched = spatialProfiles.find(
        (p) => normalizeMuniKey(p.name) === normalizeMuniKey(muniName)
      );
      if (matched) {
        setFilters((prev) => ({ ...prev, municipality: matched.name }));
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLocateTestingCenterOnMap = (municipalityName: string) => {
    setActiveSpatialLens('coverage');
    setActiveMode('spatial');
    const matched = spatialProfiles.find(
      (p) => normalizeMuniKey(p.name) === normalizeMuniKey(municipalityName)
    );
    if (matched) {
      setFilters((prev) => ({ ...prev, municipality: matched.name }));
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#F4F3EE] dark:bg-[#090D16] text-slate-900 dark:text-slate-100 font-sans flex flex-col transition-colors">
      {/* Animated Opening Loading / Landing Screen on Every Page Load */}
      {showIntroSplash && (
        <IntroSplashScreen onComplete={() => setShowIntroSplash(false)} />
      )}

      {/* Top Architectural Navigation & Scenario Ribbon */}
      <Header
        activeMode={activeMode}
        onSelectMode={handleSelectMode}
        colorMode={colorMode}
        onToggleColorMode={toggleColorMode}
        filters={filters}
        setFilters={setFilters}
        driveInfo={driveInfo}
        onOpenDriveModal={() => setIsDriveModalOpen(true)}
        onOpenModelWorkbench={() => setIsModelWorkbenchOpen(true)}
        onOpenAIReport={() => setIsAIReportOpen(true)}
        onOpenOverviewModal={() => setIsOverviewModalOpen(true)}
        onResetFilters={handleResetFilters}
      />

      {/* Main Studio Canvas */}
      <main className="flex-1 max-w-[1600px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 pb-24 lg:pb-12 space-y-5">
        {/* Top 5-Pillar Executive Telemetry Strip (visible on analytical workspaces) */}
        {activeMode !== 'home' && (
          <section>
            <KPIOverview
              timeSeries={timeSeries}
              metrics={metrics}
              topHotspotProfile={topHotspotProfile}
              topNetRiskProfile={topNetRiskProfile}
              mitigatedHighCaseCount={summaryStats.mitigatedHighCaseCount}
              underservedCount={summaryStats.underservedTotalCount}
              jenksGvf={jenksAnalysis.gvf}
              dominantTransmission={dominantTransmission}
              genderBreakdown={genderBreakdown}
              activeLens={activeMode === 'spatial' ? activeSpatialLens : undefined}
              onSelectLens={handleSelectLensFromKpi}
              onSelectMode={handleSelectMode}
            />
          </section>
        )}

        {/* MODE 0: DEDICATED HOME PAGE */}
        {activeMode === 'home' && (
          <HomePage
            profiles={spatialProfiles}
            jenks={jenksAnalysis}
            metrics={metrics}
            timeSeries={timeSeries}
            forecastHorizon={filters.forecastHorizon}
            underservedCount={summaryStats.underservedTotalCount}
            mitigatedHighCaseCount={summaryStats.mitigatedHighCaseCount}
            dominantTransmission={dominantTransmission}
            dominantAge={dominantAge}
            onSelectMode={handleSelectMode}
            onSelectSpatialLens={handleSelectLensFromKpi}
            onOpenAIReport={() => setIsAIReportOpen(true)}
            onOpenModelWorkbench={() => setIsModelWorkbenchOpen(true)}
            onOpenOverviewModal={() => setIsOverviewModalOpen(true)}
          />
        )}

        {/* MODE 1: SPATIAL RISK STUDIO (Map Visual Centerpiece) */}
        {activeMode === 'spatial' && (
          <section className="space-y-5 animate-fade-slide">
            <GeospatialMap
              profiles={spatialProfiles}
              jenks={jenksAnalysis}
              weights={riskWeights}
              setWeights={setRiskWeights}
              metricMode={spatialMetricMode}
              setMetricMode={setSpatialMetricMode}
              activeLens={activeSpatialLens}
              setActiveLens={setActiveSpatialLens}
              filters={filters}
              colorMode={colorMode}
              onSelectMunicipality={(muniName) =>
                setFilters((prev) => ({ ...prev, municipality: muniName }))
              }
            />

            {/* Secondary Editorial Deep-Dive Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <button
                type="button"
                onClick={() => handleSelectMode('forecast')}
                className="studio-card studio-card-interactive p-5 text-left flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-blue-600 dark:text-blue-400 font-bold uppercase tracking-wider mb-1.5">
                    <span>Prophet + SARIMA + XGBoost</span>
                    <TrendingUp className="w-4 h-4" />
                  </div>
                  <h4 className="text-base font-extrabold text-slate-900 dark:text-white">
                    Hybrid Forecasting &amp; Ensemble Lab
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                    Inspect 95% confidence intervals, backtest validation metrics (MAPE{' '}
                    {metrics.mape}%, R² {metrics.r2}), and calibrate sub-model weights.
                  </p>
                </div>
                <div className="mt-4 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-bold text-blue-600 dark:text-blue-400">
                  <span>Open Forecasting Studio</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleSelectMode('cohorts')}
                className="studio-card studio-card-interactive p-5 text-left flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-purple-700 dark:text-purple-400 font-bold uppercase tracking-wider mb-1.5">
                    <span>Demographic &amp; Exposure Vectors</span>
                    <Share2 className="w-4 h-4" />
                  </div>
                  <h4 className="text-base font-extrabold text-slate-900 dark:text-white">
                    Cohort &amp; Transmission Analytics
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                    Primary vector: {dominantTransmission?.name || 'Male-to-Male (MSM)'} · Peak
                    incidence bracket: Age {dominantAge?.name || '25-34'}.
                  </p>
                </div>
                <div className="mt-4 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-bold text-purple-700 dark:text-purple-400">
                  <span>Explore Cohort Matrices</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleSelectMode('centers')}
                className="studio-card studio-card-interactive p-5 text-left flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-teal-700 dark:text-teal-400 font-bold uppercase tracking-wider mb-1.5">
                    <span>Region XII DOH Network</span>
                    <Building2 className="w-4 h-4" />
                  </div>
                  <h4 className="text-base font-extrabold text-slate-900 dark:text-white">
                    33 As-Is Testing Centers &amp; Service Gaps
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                    Browse ART Treatment Hubs, Social Hygiene Clinics, and{' '}
                    {summaryStats.underservedTotalCount} underserved municipalities.
                  </p>
                </div>
                <div className="mt-4 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-bold text-teal-700 dark:text-teal-400">
                  <span>Open Facility Directory</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </button>
            </div>
          </section>
        )}

        {/* MODE 2: HYBRID FORECASTING LAB */}
        {activeMode === 'forecast' && (
          <section className="animate-fade-slide">
            <HybridModelWorkbench
              timeSeries={timeSeries}
              metrics={metrics}
              config={modelConfig}
              setConfig={setModelConfig}
              isDark={colorMode === 'dark'}
            />
          </section>
        )}

        {/* MODE 3: COHORT & TRANSMISSION VECTORS */}
        {activeMode === 'cohorts' && (
          <section className="animate-fade-slide">
            <DemographicForecasts
              genderBreakdown={genderBreakdown}
              ageBreakdown={ageBreakdown}
              transmissionBreakdown={transmissionBreakdown}
              transmissionMatrix={transmissionMatrix}
              isDark={colorMode === 'dark'}
            />
          </section>
        )}

        {/* MODE 4: TESTING NETWORK DIRECTORY (AS-IS) */}
        {activeMode === 'centers' && (
          <section className="animate-fade-slide">
            <Region12TestingCenters
              profiles={spatialProfiles}
              onLocateOnMap={handleLocateTestingCenterOnMap}
            />
          </section>
        )}

        {/* MODE 5: CLINICAL PROTOCOLS & CARE CONTINUUM */}
        {activeMode === 'protocols' && (
          <section className="animate-fade-slide">
            <HIVInformationModule />
          </section>
        )}

        {/* Editorial Footer */}
        <footer className="border-t border-slate-200/90 dark:border-slate-800 pt-6 pb-4 text-slate-500 dark:text-slate-400 text-xs">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div>
                <p className="font-extrabold text-slate-800 dark:text-slate-100">
                  HIVisionary · Region XII Spatial Risk &amp; Epidemiological Intelligence Studio
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Fisher-Jenks Natural Breaks Hotspot Analysis · Multi-Factor Mitigation Risk
                  Mapping · As-Is Testing Network · Hybrid Prophet + SARIMA + XGBoost
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 text-[11px]">
              <button
                type="button"
                onClick={() => setIsOverviewModalOpen(true)}
                className="font-bold text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white flex items-center gap-1"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                <span>RA 11166 &amp; Methodology</span>
              </button>
              <span className="text-slate-300 dark:text-slate-700">|</span>
              <a
                href={driveInfo.url || DEFAULT_DRIVE_FOLDER_URL}
                target="_blank"
                rel="noreferrer"
                className="text-teal-700 dark:text-teal-400 hover:underline font-mono font-semibold"
              >
                Drive Folder Synced
              </a>
            </div>
          </div>
        </footer>
      </main>

      {/* Mobile & Tablet Bottom Studio Dock */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#0D1320]/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 px-1.5 py-1.5 flex items-center justify-around shadow-lg">
        <button
          type="button"
          onClick={() => handleSelectMode('home')}
          className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg text-[10px] font-bold ${
            activeMode === 'home'
              ? 'text-rose-600 dark:text-rose-400'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <Home className="w-4 h-4" />
          <span>Home</span>
        </button>
        <button
          type="button"
          onClick={() => handleSelectMode('spatial')}
          className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg text-[10px] font-bold ${
            activeMode === 'spatial'
              ? 'text-rose-600 dark:text-rose-400'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <Compass className="w-4 h-4" />
          <span>Map</span>
        </button>
        <button
          type="button"
          onClick={() => handleSelectMode('forecast')}
          className={`flex flex-col items-center gap-0.5 px-2.5 py-1 rounded-lg text-[10px] font-bold ${
            activeMode === 'forecast'
              ? 'text-blue-600 dark:text-blue-400'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          <span>Forecasts</span>
        </button>
        <button
          type="button"
          onClick={() => handleSelectMode('cohorts')}
          className={`flex flex-col items-center gap-0.5 px-2.5 py-1 rounded-lg text-[10px] font-bold ${
            activeMode === 'cohorts'
              ? 'text-purple-700 dark:text-purple-400'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <Share2 className="w-4 h-4" />
          <span>Cohorts</span>
        </button>
        <button
          type="button"
          onClick={() => handleSelectMode('centers')}
          className={`flex flex-col items-center gap-0.5 px-2.5 py-1 rounded-lg text-[10px] font-bold ${
            activeMode === 'centers'
              ? 'text-teal-700 dark:text-teal-400'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>Centers</span>
        </button>
        <button
          type="button"
          onClick={() => handleSelectMode('protocols')}
          className={`flex flex-col items-center gap-0.5 px-2.5 py-1 rounded-lg text-[10px] font-bold ${
            activeMode === 'protocols'
              ? 'text-amber-600 dark:text-amber-400'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Guide</span>
        </button>
      </nav>

      {/* Studio Modals */}
      <LandingPage
        isOpen={isOverviewModalOpen}
        onClose={() => setIsOverviewModalOpen(false)}
      />

      <ModelTuningModal
        isOpen={isModelWorkbenchOpen}
        onClose={() => setIsModelWorkbenchOpen(false)}
        timeSeries={timeSeries}
        metrics={metrics}
        config={modelConfig}
        setConfig={setModelConfig}
        isDark={colorMode === 'dark'}
      />

      <DriveDataImporterModal
        isOpen={isDriveModalOpen}
        onClose={() => setIsDriveModalOpen(false)}
        driveInfo={driveInfo}
        setDriveInfo={setDriveInfo}
        onCustomDataLoaded={handleCustomDataLoaded}
        onResetToDefaultData={handleResetToDefaultData}
      />

      <AIReportGeneratorModal
        isOpen={isAIReportOpen}
        onClose={() => setIsAIReportOpen(false)}
        timeSeries={timeSeries}
        metrics={metrics}
        municipalityTotals={municipalityMapInfo.map((m) => ({
          name: m.name,
          cases: m.forecastedTotal,
        }))}
        genderTotals={genderBreakdown.map((g) => ({ name: g.name, cases: g.forecasted }))}
        transmissionTotals={transmissionBreakdown.map((t) => ({
          name: t.name,
          cases: t.forecasted,
        }))}
      />

      <GeminiChatbot
        metrics={metrics}
        selectedMunicipality={filters.municipality}
        selectedProvince={filters.province}
        activeLens={activeSpatialLens}
        metricMode={spatialMetricMode}
        riskWeights={riskWeights}
        jenks={jenksAnalysis}
        profiles={spatialProfiles}
        underservedCount={summaryStats.underservedTotalCount}
        mitigatedHighCaseCount={summaryStats.mitigatedHighCaseCount}
        dominantTransmission={dominantTransmission?.name}
        dominantAgeGroup={dominantAge?.name}
      />
    </div>
  );
}
