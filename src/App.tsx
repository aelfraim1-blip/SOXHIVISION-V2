import React, { useState, useMemo, useEffect } from 'react';
import { Header } from './components/Header';
import { KPIOverview } from './components/KPIOverview';
import { GeospatialMap } from './components/GeospatialMap';
import { DemographicForecasts } from './components/DemographicForecasts';
import { HybridModelWorkbench } from './components/HybridModelWorkbench';
import { ModelTuningModal } from './components/ModelTuningModal';
import { HIVInformationModule } from './components/HIVInformationModule';
import { Region12TestingCenters } from './components/Region12TestingCenters';
import { DriveDataImporterModal } from './components/DriveDataImporterModal';
import { AIReportGeneratorModal } from './components/AIReportGeneratorModal';
import { GeminiChatbot } from './components/GeminiChatbot';
import { RedRibbonLogo } from './components/RedRibbonLogo';
import { LandingPage } from './components/LandingPage';
import { THEME_OPTIONS, ThemeColorKey, applyThemeToDocument } from './services/themeEngine';

import {
  Activity,
  BarChart2,
  Map,
  Share2,
  Sliders,
  Sparkles,
  FileSpreadsheet,
  Menu,
  X,
  Layers,
  TrendingUp,
  BookOpen,
  MapPin,
  Palette,
  Home,
} from 'lucide-react';

import {
  DashboardFilterState,
  HybridForecastConfig,
  DriveSourceInfo,
  SurveillanceRecord,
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

export default function App() {
  // Website Theme Color State
  const themeColor: ThemeColorKey = 'crimson';

  useEffect(() => {
    applyThemeToDocument(themeColor);
  }, []);

  const activeThemeObj = THEME_OPTIONS.find((t) => t.id === themeColor) || THEME_OPTIONS[0];

  // Active Navigation View Tab
  const [activeTab, setActiveTab] = useState<'overview' | 'analytics' | 'spatial' | 'transmission' | 'info' | 'centers'>('overview');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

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

  // Update forecast horizon when filter changes
  React.useEffect(() => {
    setModelConfig((prev) => ({ ...prev, forecastMonths: filters.forecastHorizon }));
  }, [filters.forecastHorizon]);

  // 5. Modal Visibility States
  const [isDriveModalOpen, setIsDriveModalOpen] = useState(false);
  const [isModelWorkbenchOpen, setIsModelWorkbenchOpen] = useState(false);
  const [isAIReportOpen, setIsAIReportOpen] = useState(false);

  // 6. Agreement State
  const [hasAgreedToTerms, setHasAgreedToTerms] = useState(() => {
    return localStorage.getItem('confidentiality_agreed') === 'true';
  });
  const [showLandingPage, setShowLandingPage] = useState(() => {
    return localStorage.getItem('confidentiality_agreed') !== 'true';
  });

  const handleAgreeToTerms = () => {
    localStorage.setItem('confidentiality_agreed', 'true');
    setHasAgreedToTerms(true);
    setShowLandingPage(false);
  };

  // Filtered dataset for local time series (responds to all filters)
  const filteredRecords = useMemo(
    () => filterSurveillanceData(surveillanceData, filters),
    [surveillanceData, filters]
  );

  // Filtered dataset for regional baseline (ignores municipality filter for stable metrics)
  const regionalFilteredRecords = useMemo(
    () => filterSurveillanceData(surveillanceData, { ...filters, municipality: 'all' }),
    [surveillanceData, filters.gender, filters.ageGroup, filters.transmissionMode, filters.startYear, filters.endYear]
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

  // Compute Municipality Historical vs Forecast Totals for Map
  const municipalityMapInfo = useMemo(() => {
    // Unique municipality names from dataset
    const datasetMuniNames: string[] = Array.from(new Set(surveillanceData.map((r) => r.municipality)));
    
    // Combine base MUNICIPALITIES with dataset municipalities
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
      const muniRecords = surveillanceData.filter((r) => r.municipality.toLowerCase() === muni.name.toLowerCase());
      const histTotal = muniRecords.reduce((acc, curr) => acc + curr.cases, 0);

      // Municipality-level quick hybrid projection
      const muniForecast = runHybridForecast(muniRecords, modelConfig);
      const forecastPoints = muniForecast.timeSeries.filter((t) => t.isForecast);
      const foreTotal = forecastPoints.reduce((acc, curr) => acc + curr.hybrid, 0);

      return {
        ...muni,
        historicalTotal: histTotal,
        forecastedTotal: foreTotal,
      };
    });
  }, [surveillanceData, modelConfig]);

  // Top Hotspot Municipality
  const sortedMunicipalities = useMemo(
    () => [...municipalityMapInfo].sort((a, b) => b.forecastedTotal - a.forecastedTotal),
    [municipalityMapInfo]
  );

  const topMunicipality = sortedMunicipalities[0];

  // Dominant Transmission Mode
  const dominantTransmission = useMemo(
    () => [...transmissionBreakdown].sort((a, b) => b.forecasted - a.forecasted)[0],
    [transmissionBreakdown]
  );

  // Reset Filters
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

  // Custom Data Load Callback
  const handleCustomDataLoaded = (parsedRecords: SurveillanceRecord[], sourceName: string) => {
    setSurveillanceData(parsedRecords);
  };

  // Reset Data Callback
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

  const scrollToSection = (id: string, tab: 'overview' | 'analytics' | 'spatial' | 'transmission' | 'info' | 'centers') => {
    setActiveTab(tab);
    setIsMobileSidebarOpen(false);
    const elem = document.getElementById(id);
    if (elem) {
      elem.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      {showLandingPage ? (
        <LandingPage onAgree={handleAgreeToTerms} hasAgreedToTerms={hasAgreedToTerms} />
      ) : (
        <div className="flex h-screen bg-[#0B0E14] text-slate-300 font-sans overflow-hidden">
          {/* Sidebar Navigation */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#111827] border-r border-slate-800 flex flex-col transition-transform duration-200 ease-in-out md:static md:translate-x-0 ${
          isMobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-6 flex-1 flex flex-col justify-between overflow-y-auto">
          <div>
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <RedRibbonLogo size={36} />
                <div>
                  <h1 className="font-bold text-white tracking-tight text-lg leading-tight">
                    HIVisionary
                  </h1>
                  <span className={`text-[10px] font-semibold tracking-wider uppercase block ${activeThemeObj.textAccent}`}>
                    Epidemiological AI
                  </span>
                </div>
              </div>

              <button
                onClick={() => setIsMobileSidebarOpen(false)}
                className="md:hidden text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="space-y-1">
              <button
                onClick={() => setShowLandingPage(true)}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors text-slate-400 hover:bg-slate-800/60 hover:text-white"
              >
                <Home className="w-4 h-4 text-indigo-400" />
                <span>Home / About</span>
              </button>

              <button
                onClick={() => scrollToSection('section-overview', 'overview')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                  activeTab === 'overview'
                    ? `bg-slate-800 text-white font-semibold border-l-2 ${activeThemeObj.activeBorder} shadow-sm`
                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-white'
                }`}
              >
                <BarChart2 className={`w-4 h-4 ${activeThemeObj.textAccent}`} />
                <span>Overview</span>
              </button>

              <button
                onClick={() => scrollToSection('section-analytics', 'analytics')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                  activeTab === 'analytics'
                    ? `bg-slate-800 text-white font-semibold border-l-2 ${activeThemeObj.activeBorder} shadow-sm`
                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-white'
                }`}
              >
                <TrendingUp className="w-4 h-4 text-emerald-400" />
                <span>Hybrid Model Analytics</span>
              </button>

              <button
                onClick={() => scrollToSection('section-spatial', 'spatial')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                  activeTab === 'spatial'
                    ? `bg-slate-800 text-white font-semibold border-l-2 ${activeThemeObj.activeBorder} shadow-sm`
                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-white'
                }`}
              >
                <Map className="w-4 h-4 text-teal-400" />
                <span>Spatial Clusters</span>
              </button>

              <button
                onClick={() => scrollToSection('section-transmission', 'transmission')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                  activeTab === 'transmission'
                    ? `bg-slate-800 text-white font-semibold border-l-2 ${activeThemeObj.activeBorder} shadow-sm`
                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-white'
                }`}
              >
                <Share2 className="w-4 h-4 text-purple-400" />
                <span>Transmission Matrix</span>
              </button>

              <button
                onClick={() => scrollToSection('section-info', 'info')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                  activeTab === 'info'
                    ? `bg-slate-800 text-white font-semibold border-l-2 ${activeThemeObj.activeBorder} shadow-sm`
                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-white'
                }`}
              >
                <BookOpen className="w-4 h-4 text-amber-400" />
                <span>HIV Info & Protocols</span>
              </button>

              <button
                onClick={() => scrollToSection('section-centers', 'centers')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                  activeTab === 'centers'
                    ? `bg-slate-800 text-white font-semibold border-l-2 ${activeThemeObj.activeBorder} shadow-sm`
                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-white'
                }`}
              >
                <MapPin className="w-4 h-4 text-emerald-400" />
                <span>Nearest Testing Centers</span>
              </button>
            </nav>
          </div>

          {/* Active Model Accuracy Widget */}
          <div className="mt-8 p-4 rounded-xl border border-slate-800 bg-[#0F172A] shadow-lg">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] uppercase tracking-widest text-slate-400 font-bold">
                Active Models
              </span>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300 font-medium">Prophet</span>
                <span className="text-emerald-400 font-bold">{(100 - metrics.prophetMape).toFixed(1)}%</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300 font-medium">SARIMA</span>
                <span className="text-emerald-400 font-bold">{(100 - metrics.sarimaMape).toFixed(1)}%</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300 font-medium">XGBoost</span>
                <span className="text-emerald-400 font-bold">{(100 - metrics.xgboostMape).toFixed(1)}%</span>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Top Header & Filter Controls Bar */}
        <Header
          filters={filters}
          setFilters={setFilters}
          driveInfo={driveInfo}
          onOpenDriveModal={() => setIsDriveModalOpen(true)}
          onOpenModelWorkbench={() => setIsModelWorkbenchOpen(true)}
          onOpenAIReport={() => setIsAIReportOpen(true)}
          onResetFilters={handleResetFilters}
          onToggleMobileSidebar={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
        />

        {/* Scrollable Dashboard Body */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-8">
          {/* Section 1: KPI Overview */}
          <section id="section-overview">
            <KPIOverview
              timeSeries={timeSeries}
              metrics={metrics}
              topMunicipalityName={topMunicipality?.name || 'Koronadal'}
              topMunicipalityCases={topMunicipality?.forecastedTotal || 0}
              dominantTransmission={dominantTransmission}
              genderBreakdown={genderBreakdown}
            />
          </section>

          {/* Section 2: Spatial Map Clusters */}
          <section id="section-spatial">
            <GeospatialMap
              municipalities={municipalityMapInfo}
              filters={filters}
              onSelectMunicipality={(muniName) =>
                setFilters((prev) => ({ ...prev, municipality: muniName }))
              }
            />
          </section>

          {/* Section 3: Hybrid Model Analytics Workbench */}
          <section id="section-analytics">
            <HybridModelWorkbench
              timeSeries={timeSeries}
              metrics={metrics}
              config={modelConfig}
              setConfig={setModelConfig}
            />
          </section>

          {/* Section 4: Demographic & Transmission Matrix */}
          <section id="section-transmission">
            <DemographicForecasts
              genderBreakdown={genderBreakdown}
              ageBreakdown={ageBreakdown}
              transmissionBreakdown={transmissionBreakdown}
              transmissionMatrix={transmissionMatrix}
            />
          </section>

          {/* Section 5: HIV Public Health Information & Testing Module */}
          <section id="section-info">
            <HIVInformationModule />
          </section>

          {/* Section 6: Nearest Testing Centers per Municipality (Region 12) */}
          <section id="section-centers">
            <Region12TestingCenters />
          </section>

          {/* Footer */}
          <footer className="border-t border-slate-800/80 pt-6 pb-8 text-slate-500 text-xs">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <p className="font-semibold text-slate-400">
                  HIVisionary • HIV Surveillance Dashboard
                </p>
                <p className="text-[11px] text-slate-500">
                  Hybrid Prophet + SARIMA + XGBoost Time-Series Forecasting
                </p>
              </div>
              <div className="text-right text-[11px]">
                <span>Data Ingestion: </span>
                <a
                  href={driveInfo.url || DEFAULT_DRIVE_FOLDER_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="text-teal-400 hover:underline font-mono"
                >
                  /folders/1kD9kXM-JNNG5SCe9wUtKbVQDeF6cA9SY
                </a>
              </div>
            </div>
          </footer>
        </main>
      </div>

      {/* Modals */}
      <ModelTuningModal
        isOpen={isModelWorkbenchOpen}
        onClose={() => setIsModelWorkbenchOpen(false)}
        timeSeries={timeSeries}
        metrics={metrics}
        config={modelConfig}
        setConfig={setModelConfig}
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
        transmissionTotals={transmissionBreakdown.map((t) => ({ name: t.name, cases: t.forecasted }))}
      />

      {/* Floating Gemini AI Assistant Chatbot */}
      <GeminiChatbot
        metrics={metrics}
        selectedMunicipality={filters.municipality}
        selectedProvince={filters.province}
      />
    </div>
      )}
    </>
  );
}
