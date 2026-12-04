import React, { useState, useMemo, useEffect } from 'react';
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Circle,
  Polyline,
  Popup,
  Tooltip,
  useMap,
} from 'react-leaflet';
import {
  ShieldAlert,
  Sliders,
  Activity,
  Building2,
  Info,
  Search,
  ArrowUpDown,
  RotateCcw,
  Navigation,
  Compass,
  Sun,
  Moon,
  ListFilter,
  FileText,
} from 'lucide-react';
import {
  DashboardFilterState,
  FourTierLevel,
  JenksAnalysisResult,
  MunicipalityRiskProfile,
  RiskFactorWeights,
} from '../types';
import { REGION_12_TESTING_CENTERS, TestingCenter } from '../data/region12TestingCenters';
import { DEFAULT_RISK_WEIGHTS, TIER_COLORS } from '../services/spatialRiskEngine';
import { useAnimatedNumber } from '../services/useAnimatedNumber';

export type SpatialMapLens = 'hotspot' | 'risk' | 'coverage';

export type GuidedQuestionFilter =
  | 'all'
  | 'jenks_hotspots'
  | 'highest_actual_risk'
  | 'high_cases_mitigated'
  | 'moderate_cases_high_risk'
  | 'underserved_coverage';

interface GeospatialMapProps {
  profiles: MunicipalityRiskProfile[];
  jenks: JenksAnalysisResult;
  weights: RiskFactorWeights;
  setWeights: React.Dispatch<React.SetStateAction<RiskFactorWeights>>;
  metricMode: 'Forecasted' | 'Historical';
  setMetricMode: React.Dispatch<React.SetStateAction<'Forecasted' | 'Historical'>>;
  activeLens: SpatialMapLens;
  setActiveLens: React.Dispatch<React.SetStateAction<SpatialMapLens>>;
  filters: DashboardFilterState;
  colorMode?: 'dark' | 'light';
  onSelectMunicipality: (muniName: string) => void;
}

const PROVINCE_VIEWPORTS: {
  id: string;
  label: string;
  center: [number, number];
  zoom: number;
}[] = [
  { id: 'all', label: 'All Region XII', center: [6.55, 124.75], zoom: 9 },
  { id: 'South Cotabato', label: 'South Cotabato', center: [6.36, 124.88], zoom: 10 },
  { id: 'General Santos City', label: 'General Santos', center: [6.1164, 125.1716], zoom: 12 },
  { id: 'Sultan Kudarat', label: 'Sultan Kudarat', center: [6.58, 124.48], zoom: 10 },
  { id: 'Cotabato Province', label: 'Cotabato Prov.', center: [7.12, 124.85], zoom: 10 },
  { id: 'Sarangani', label: 'Sarangani', center: [5.95, 125.12], zoom: 10 },
  { id: 'Cotabato City', label: 'Cotabato City', center: [7.2236, 124.2464], zoom: 12 },
];

const isValidLatLng = (coords: unknown): coords is [number, number] => {
  return (
    Array.isArray(coords) &&
    coords.length === 2 &&
    typeof coords[0] === 'number' &&
    typeof coords[1] === 'number' &&
    Number.isFinite(coords[0]) &&
    Number.isFinite(coords[1])
  );
};

const MapController: React.FC<{ center: [number, number]; zoom: number }> = ({ center, zoom }) => {
  const map = useMap();
  const isFirstMount = React.useRef(true);

  useEffect(() => {
    if (!isValidLatLng(center) || !Number.isFinite(zoom)) {
      return;
    }

    map.invalidateSize();

    if (isFirstMount.current) {
      isFirstMount.current = false;
      map.setView(center, zoom, { animate: false });
      return;
    }

    try {
      const size = map.getSize();
      const currentCenter = map.getCenter();
      const currentZoom = map.getZoom();

      const latDiff = Math.abs(currentCenter.lat - center[0]);
      const lngDiff = Math.abs(currentCenter.lng - center[1]);
      const zoomDiff = Math.abs(currentZoom - zoom);

      if (latDiff < 0.0001 && lngDiff < 0.0001 && zoomDiff === 0) {
        return;
      }

      if (!size || size.x <= 0 || size.y <= 0) {
        map.setView(center, zoom, { animate: false });
      } else {
        map.setView(center, zoom, { animate: true, duration: 0.5 });
      }
    } catch {
      map.setView(center, zoom, { animate: false });
    }
  }, [center[0], center[1], zoom, map]);

  return null;
};

const TIER_BADGE_STYLES: Record<FourTierLevel, string> = {
  'Very High':
    'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800/70',
  High:
    'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800/70',
  Moderate:
    'bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 border-sky-200 dark:border-sky-800/70',
  Low:
    'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/70',
};

export const GeospatialMap: React.FC<GeospatialMapProps> = ({
  profiles,
  jenks,
  weights,
  setWeights,
  metricMode,
  setMetricMode,
  activeLens,
  setActiveLens,
  filters,
  colorMode = 'light',
  onSelectMunicipality,
}) => {
  const [guidedFilter, setGuidedFilter] = useState<GuidedQuestionFilter>('all');
  const [selectedTierFilter, setSelectedTierFilter] = useState<'All' | FourTierLevel>('All');
  const [activeProvinceId, setActiveProvinceId] = useState<string>('all');
  const [showTestingCentersOverlay, setShowTestingCentersOverlay] = useState<boolean>(true);
  const [showReferralLines, setShowReferralLines] = useState<boolean>(false);
  const [mapBasemapStyle, setMapBasemapStyle] = useState<'light' | 'dark'>(colorMode);
  const [rightDockTab, setRightDockTab] = useState<'dossier' | 'weights' | 'ranking'>('dossier');
  const [showAllTableRows, setShowAllTableRows] = useState<boolean>(false);
  const [hoveredProfile, setHoveredProfile] = useState<MunicipalityRiskProfile | null>(null);

  // Keep map basemap synced when the global theme toggles
  useEffect(() => {
    setMapBasemapStyle(colorMode);
  }, [colorMode]);

  // Table search & sorting
  const [tableSearch, setTableSearch] = useState<string>('');
  const [sortField, setSortField] = useState<
    'netRiskScore' | 'activeCases' | 'mitigationScore' | 'incidencePer100k' | 'nearestHubDistanceKm'
  >('netRiskScore');
  const [sortAsc, setSortAsc] = useState<boolean>(false);

  // Currently inspected municipality
  const [inspectedMuniName, setInspectedMuniName] = useState<string>(() => {
    if (filters.municipality && filters.municipality !== 'all') {
      return filters.municipality;
    }
    return 'General Santos';
  });

  useEffect(() => {
    if (filters.municipality && filters.municipality !== 'all') {
      setInspectedMuniName(filters.municipality);
      const matched = profiles.find(
        (p) => p.name.toLowerCase() === filters.municipality.toLowerCase()
      );
      if (matched && isValidLatLng([matched.lat, matched.lng])) {
        setMapTarget({ center: [matched.lat, matched.lng], zoom: 11 });
      }
    }
  }, [filters.municipality, profiles]);

  const inspectedProfile = useMemo(() => {
    return (
      profiles.find((p) => p.name.toLowerCase() === inspectedMuniName.toLowerCase()) || profiles[0]
    );
  }, [profiles, inspectedMuniName]);

  // Animated numbers for the inspector panel
  const animNetRisk = Math.round(useAnimatedNumber(inspectedProfile?.netRiskScore || 0));
  const animBurden = Math.round(useAnimatedNumber(inspectedProfile?.burdenScore || 0));
  const animMitigation = Math.round(useAnimatedNumber(inspectedProfile?.mitigationScore || 0));
  const animActiveCases = Math.round(useAnimatedNumber(inspectedProfile?.activeCases || 0));

  // Map viewport target
  const [mapTarget, setMapTarget] = useState<{ center: [number, number]; zoom: number }>({
    center: [6.55, 124.75],
    zoom: 9,
  });

  const handleInspectMunicipality = (profile: MunicipalityRiskProfile, flyTo: boolean = true) => {
    setInspectedMuniName(profile.name);
    setRightDockTab('dossier');
    if (flyTo && isValidLatLng([profile.lat, profile.lng])) {
      setMapTarget({ center: [profile.lat, profile.lng], zoom: 11 });
    }
  };

  const handleSelectProvinceViewport = (prov: (typeof PROVINCE_VIEWPORTS)[number]) => {
    setActiveProvinceId(prov.id);
    setMapTarget({ center: prov.center, zoom: prov.zoom });
  };

  const handleResetView = () => {
    setGuidedFilter('all');
    setSelectedTierFilter('All');
    setActiveProvinceId('all');
    setMapTarget({ center: [6.55, 124.75], zoom: 9 });
    if (filters.municipality !== 'all') {
      onSelectMunicipality('all');
    }
  };

  const handleSelectGuidedQuestion = (question: GuidedQuestionFilter) => {
    setGuidedFilter(question);
    setSelectedTierFilter('All');
    setActiveProvinceId('all');

    if (question === 'jenks_hotspots') {
      setActiveLens('hotspot');
      setShowReferralLines(false);
      const topHotspot = [...profiles].sort((a, b) => b.activeCases - a.activeCases)[0];
      if (topHotspot) handleInspectMunicipality(topHotspot, false);
      setMapTarget({ center: [6.55, 124.75], zoom: 9 });
    } else if (question === 'highest_actual_risk') {
      setActiveLens('risk');
      setShowReferralLines(true);
      const topRisk = [...profiles].sort((a, b) => b.netRiskScore - a.netRiskScore)[0];
      if (topRisk) handleInspectMunicipality(topRisk, false);
      setMapTarget({ center: [6.55, 124.75], zoom: 9 });
    } else if (question === 'high_cases_mitigated') {
      setActiveLens('risk');
      setShowTestingCentersOverlay(true);
      const mitigated = profiles.find((p) => p.divergenceType === 'High Cases · Mitigated Risk');
      if (mitigated) handleInspectMunicipality(mitigated, false);
      setMapTarget({ center: [6.55, 124.75], zoom: 9 });
    } else if (question === 'moderate_cases_high_risk') {
      setActiveLens('risk');
      setShowTestingCentersOverlay(true);
      setShowReferralLines(true);
      const elevated = profiles.find((p) => p.divergenceType === 'Moderate Cases · Elevated Risk');
      if (elevated) handleInspectMunicipality(elevated, false);
      setMapTarget({ center: [6.55, 124.75], zoom: 9 });
    } else if (question === 'underserved_coverage') {
      setActiveLens('coverage');
      setShowTestingCentersOverlay(true);
      setShowReferralLines(true);
      const underserved = [...profiles]
        .filter((p) => p.testingCoverage.localCenterCount === 0)
        .sort(
          (a, b) => b.testingCoverage.nearestHubDistanceKm - a.testingCoverage.nearestHubDistanceKm
        )[0];
      if (underserved) handleInspectMunicipality(underserved, false);
      setMapTarget({ center: [6.55, 124.75], zoom: 9 });
    } else {
      setMapTarget({ center: [6.55, 124.75], zoom: 9 });
    }
  };

  // Filter profiles for map and table
  const filteredProfiles = useMemo(() => {
    return profiles.filter((p) => {
      if (guidedFilter === 'jenks_hotspots') {
        if (p.jenksTier !== 'Very High' && p.jenksTier !== 'High') return false;
      } else if (guidedFilter === 'highest_actual_risk') {
        if (p.netRiskTier !== 'Very High' && p.netRiskTier !== 'High') return false;
      } else if (guidedFilter === 'high_cases_mitigated') {
        if (p.divergenceType !== 'High Cases · Mitigated Risk') return false;
      } else if (guidedFilter === 'moderate_cases_high_risk') {
        if (p.divergenceType !== 'Moderate Cases · Elevated Risk') return false;
      } else if (guidedFilter === 'underserved_coverage') {
        if (
          p.testingCoverage.localCenterCount > 0 &&
          p.testingCoverage.nearestHubDistanceKm < 25
        ) {
          return false;
        }
      }

      if (selectedTierFilter !== 'All') {
        const activeTier = activeLens === 'hotspot' ? p.jenksTier : p.netRiskTier;
        if (activeTier !== selectedTierFilter) return false;
      }

      return true;
    });
  }, [profiles, guidedFilter, selectedTierFilter, activeLens]);

  const sortedTableProfiles = useMemo(() => {
    const query = tableSearch.trim().toLowerCase();
    const list = filteredProfiles.filter((p) => {
      if (!query) return true;
      return (
        p.name.toLowerCase().includes(query) ||
        p.province.toLowerCase().includes(query) ||
        p.divergenceType.toLowerCase().includes(query) ||
        p.testingCoverage.coverageStatus.toLowerCase().includes(query)
      );
    });

    return list.sort((a, b) => {
      let valA = 0;
      let valB = 0;
      if (sortField === 'netRiskScore') {
        valA = a.netRiskScore;
        valB = b.netRiskScore;
      } else if (sortField === 'activeCases') {
        valA = a.activeCases;
        valB = b.activeCases;
      } else if (sortField === 'mitigationScore') {
        valA = a.mitigationScore;
        valB = b.mitigationScore;
      } else if (sortField === 'incidencePer100k') {
        valA = a.factors.incidencePer100k;
        valB = b.factors.incidencePer100k;
      } else if (sortField === 'nearestHubDistanceKm') {
        valA = a.testingCoverage.nearestHubDistanceKm;
        valB = b.testingCoverage.nearestHubDistanceKm;
      }
      return sortAsc ? valA - valB : valB - valA;
    });
  }, [filteredProfiles, tableSearch, sortField, sortAsc]);

  const handleSortColumn = (
    field:
      | 'netRiskScore'
      | 'activeCases'
      | 'mitigationScore'
      | 'incidencePer100k'
      | 'nearestHubDistanceKm'
  ) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(false);
    }
  };

  const maxCases = useMemo(() => Math.max(...profiles.map((p) => p.activeCases), 500), [profiles]);

  const getMarkerRadius = (profile: MunicipalityRiskProfile) => {
    if (activeLens === 'hotspot') {
      const ratio = profile.activeCases / maxCases;
      return Math.max(9, Math.min(32, Math.sqrt(ratio) * 28 + 6));
    } else if (activeLens === 'risk') {
      return Math.max(10, Math.min(28, (profile.netRiskScore / 100) * 24 + 5));
    } else {
      return Math.max(8, Math.min(22, Math.sqrt(profile.population / 700000) * 20 + 6));
    }
  };

  const getMarkerColor = (profile: MunicipalityRiskProfile) => {
    if (activeLens === 'hotspot') {
      return profile.jenksColor;
    } else if (activeLens === 'risk') {
      return profile.netRiskColor;
    } else {
      if (
        profile.testingCoverage.hasTreatmentHub ||
        profile.testingCoverage.hasSocialHygieneClinic
      ) {
        return '#0D9488';
      }
      if (profile.testingCoverage.localCenterCount > 0) {
        return '#0284C7';
      }
      return '#E11D48';
    }
  };

  const counts = useMemo(() => {
    return {
      jenksHotspots: profiles.filter((p) => p.jenksTier === 'Very High' || p.jenksTier === 'High')
        .length,
      highActualRisk: profiles.filter(
        (p) => p.netRiskTier === 'Very High' || p.netRiskTier === 'High'
      ).length,
      mitigatedHighCases: profiles.filter(
        (p) => p.divergenceType === 'High Cases · Mitigated Risk'
      ).length,
      moderateCasesHighRisk: profiles.filter(
        (p) => p.divergenceType === 'Moderate Cases · Elevated Risk'
      ).length,
      underservedAreas: profiles.filter((p) => p.testingCoverage.localCenterCount === 0).length,
    };
  }, [profiles]);

  const displayedTableRows = showAllTableRows
    ? sortedTableProfiles
    : sortedTableProfiles.slice(0, 16);

  return (
    <div className="space-y-5">
      {/* PRIMARY SPATIAL STUDIO CONTAINER */}
      <div className="studio-card overflow-hidden">
        {/* Studio Header: 3 Core Lenses + Timeframe + Quick Intelligence Controls */}
        <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] transition-colors">
          <div className="flex flex-col xl:flex-row items-start xl:items-center justify-between gap-4">
            {/* Title & Active Lens Explanation */}
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                <span className="text-rose-600 dark:text-rose-400 font-bold">
                  Region XII Cartographic Risk Studio
                </span>
                <span aria-hidden="true">·</span>
                <span>46 Municipalities</span>
                <span aria-hidden="true">·</span>
                <span>33 DOH Facilities Mapped</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {activeLens === 'hotspot' && 'Hotspot Analysis — Jenks Natural Breaks Method'}
                {activeLens === 'risk' &&
                  'Multi-Factor Risk Mapping — Burden vs. Mitigation Assessment'}
                {activeLens === 'coverage' &&
                  'Testing Center Network (As-Is) & Service Accessibility'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5 max-w-3xl">
                {activeLens === 'hotspot' &&
                  `Classifies municipal case concentration into 4 natural tiers by minimizing intra-class variance (Goodness of Variance Fit: ${(jenks.gvf * 100).toFixed(1)}%).`}
                {activeLens === 'risk' &&
                  'Separates high case counts from true vulnerability by weighing case concentration and growth velocity against local testing centers, ART hubs, and mitigation programs.'}
                {activeLens === 'coverage' &&
                  'Maps existing DOH Treatment Hubs, Social Hygiene Clinics, and RHU screening desks on their current locations to expose underserved municipalities.'}
              </p>
            </div>

            {/* Primary 3-Lens Segmented Switcher & Metric Mode */}
            <div className="flex flex-wrap items-center gap-2.5 w-full xl:w-auto justify-start xl:justify-end">
              <div className="flex items-center bg-[#F4F3EE] dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setActiveLens('hotspot')}
                  className={`px-3.5 py-2 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 whitespace-nowrap ${
                    activeLens === 'hotspot'
                      ? 'bg-rose-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Activity className="w-3.5 h-3.5" />
                  <span>1. Jenks Hotspots</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveLens('risk')}
                  className={`px-3.5 py-2 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 whitespace-nowrap ${
                    activeLens === 'risk'
                      ? 'bg-amber-500 text-slate-950 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <ShieldAlert className="w-3.5 h-3.5" />
                  <span>2. Multi-Factor Risk</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveLens('coverage')}
                  className={`px-3.5 py-2 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 whitespace-nowrap ${
                    activeLens === 'coverage'
                      ? 'bg-teal-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Building2 className="w-3.5 h-3.5" />
                  <span>3. Testing Centers (As-Is)</span>
                </button>
              </div>

              <div className="flex items-center bg-[#F4F3EE] dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setMetricMode('Forecasted')}
                  className={`px-3 py-2 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${
                    metricMode === 'Forecasted'
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs border border-slate-200/80 dark:border-slate-700'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Forecasted ({filters.forecastHorizon}M)
                </button>
                <button
                  type="button"
                  onClick={() => setMetricMode('Historical')}
                  className={`px-3 py-2 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${
                    metricMode === 'Historical'
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs border border-slate-200/80 dark:border-slate-700'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Historical
                </button>
              </div>
            </div>
          </div>

          {/* Second Bar: Guided Decision Questions & Layer Toggles */}
          <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-800 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mr-1">
                Quick Queries:
              </span>

              <button
                type="button"
                onClick={() => handleSelectGuidedQuestion('all')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap ${
                  guidedFilter === 'all'
                    ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950 border-slate-900 dark:border-slate-100'
                    : 'bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                All 46 Areas
              </button>

              <button
                type="button"
                onClick={() => handleSelectGuidedQuestion('jenks_hotspots')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap ${
                  guidedFilter === 'jenks_hotspots'
                    ? 'bg-rose-600 text-white border-rose-600'
                    : 'bg-rose-50/70 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-900/70 hover:bg-rose-100/80 dark:hover:bg-rose-950/70'
                }`}
              >
                Case Hotspots ({counts.jenksHotspots})
              </button>

              <button
                type="button"
                onClick={() => handleSelectGuidedQuestion('highest_actual_risk')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap ${
                  guidedFilter === 'highest_actual_risk'
                    ? 'bg-amber-500 text-slate-950 border-amber-500 font-bold'
                    : 'bg-amber-50/80 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-900/70 hover:bg-amber-100/80 dark:hover:bg-amber-950/70'
                }`}
              >
                Highest Actual Risk ({counts.highActualRisk})
              </button>

              <button
                type="button"
                onClick={() => handleSelectGuidedQuestion('high_cases_mitigated')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap ${
                  guidedFilter === 'high_cases_mitigated'
                    ? 'bg-teal-600 text-white border-teal-600'
                    : 'bg-teal-50/80 dark:bg-teal-950/40 text-teal-800 dark:text-teal-300 border-teal-200 dark:border-teal-900/70 hover:bg-teal-100/80 dark:hover:bg-teal-950/70'
                }`}
              >
                High Cases · Strong Mitigation ({counts.mitigatedHighCases})
              </button>

              <button
                type="button"
                onClick={() => handleSelectGuidedQuestion('moderate_cases_high_risk')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap ${
                  guidedFilter === 'moderate_cases_high_risk'
                    ? 'bg-amber-600 text-white border-amber-600'
                    : 'bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                Moderate Cases · High Risk ({counts.moderateCasesHighRisk})
              </button>

              <button
                type="button"
                onClick={() => handleSelectGuidedQuestion('underserved_coverage')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap ${
                  guidedFilter === 'underserved_coverage'
                    ? 'bg-sky-600 text-white border-sky-600'
                    : 'bg-sky-50/80 dark:bg-sky-950/40 text-sky-800 dark:text-sky-300 border-sky-200 dark:border-sky-900/70 hover:bg-sky-100/80 dark:hover:bg-sky-950/70'
                }`}
              >
                Underserved Coverage ({counts.underservedAreas})
              </button>
            </div>

            {/* Map Layer Controls */}
            <div className="flex items-center gap-2 flex-wrap shrink-0">
              <button
                type="button"
                onClick={() => setShowTestingCentersOverlay(!showTestingCentersOverlay)}
                className={`px-2.5 py-1 text-xs font-semibold rounded-lg border transition-colors flex items-center gap-1.5 ${
                  showTestingCentersOverlay
                    ? 'bg-teal-50 dark:bg-teal-950/50 text-teal-800 dark:text-teal-300 border-teal-300 dark:border-teal-800'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <Building2 className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                <span>Testing Centers ({REGION_12_TESTING_CENTERS.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setShowReferralLines(!showReferralLines)}
                className={`px-2.5 py-1 text-xs font-semibold rounded-lg border transition-colors flex items-center gap-1.5 ${
                  showReferralLines
                    ? 'bg-sky-50 dark:bg-sky-950/50 text-sky-800 dark:text-sky-300 border-sky-300 dark:border-sky-800'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <Navigation className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                <span>Hub Referral Links</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setMapBasemapStyle(mapBasemapStyle === 'light' ? 'dark' : 'light')
                }
                className="px-2.5 py-1 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center gap-1.5 transition"
                title="Switch Cartographic Basemap Style"
              >
                {mapBasemapStyle === 'light' ? (
                  <>
                    <Moon className="w-3.5 h-3.5 text-slate-600 dark:text-slate-300" />
                    <span>Dark Atlas</span>
                  </>
                ) : (
                  <>
                    <Sun className="w-3.5 h-3.5 text-amber-400" />
                    <span>Daylight Atlas</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* SPLIT-STAGE WORKBENCH: LEFT 7 COLS = INTERACTIVE CARTOGRAPHIC CANVAS, RIGHT 5 COLS = DOCKED 3-TAB INTELLIGENCE INSPECTOR */}
        <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800">
          {/* LEFT 7 COLUMNS: Interactive Map & Docked Classification Legend */}
          <div className="lg:col-span-7 flex flex-col justify-between bg-[#EBE9E2] dark:bg-[#090D16] relative min-h-[580px]">
            {/* Top Floating Map Controls: Tier Filter + Hover Telemetry + Reset */}
            <div className="absolute top-3 left-3 right-3 z-[1000] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pointer-events-none">
              {/* Tier Isolation Controls */}
              <div className="flex items-center bg-white/95 dark:bg-slate-900/95 backdrop-blur-md p-1 rounded-xl border border-slate-200/90 dark:border-slate-700/90 pointer-events-auto shadow-md">
                {(['All', 'Very High', 'High', 'Moderate', 'Low'] as const).map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => setSelectedTierFilter(tier)}
                    className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition-colors whitespace-nowrap ${
                      selectedTierFilter === tier
                        ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {tier}
                  </button>
                ))}
              </div>

              {/* Hover Telemetry + Reset View */}
              <div className="flex items-center gap-2 pointer-events-auto">
                {hoveredProfile && (
                  <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 text-[11px] bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 font-mono tabular-nums shadow-md">
                    <span className="font-sans font-bold text-slate-900 dark:text-white">
                      {hoveredProfile.name}
                    </span>
                    <span className="text-slate-300 dark:text-slate-600">|</span>
                    <span>{hoveredProfile.activeCases.toLocaleString()} cases</span>
                    <span className="text-slate-300 dark:text-slate-600">|</span>
                    <span className="font-bold" style={{ color: hoveredProfile.netRiskColor }}>
                      Risk {hoveredProfile.netRiskScore}/100
                    </span>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleResetView}
                  className="px-3 py-1.5 text-[11px] font-bold bg-white/95 dark:bg-slate-900/95 backdrop-blur-md hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl flex items-center gap-1 shadow-md transition"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset Map</span>
                </button>
              </div>
            </div>

            {/* Leaflet Map Canvas */}
            <div className="w-full h-[540px] lg:h-[580px] min-h-[540px] flex-1 relative z-0">
              <MapContainer
                center={isValidLatLng(mapTarget.center) ? mapTarget.center : [6.55, 124.75]}
                zoom={Number.isFinite(mapTarget.zoom) ? mapTarget.zoom : 9}
                scrollWheelZoom={true}
                style={{
                  height: '100%',
                  minHeight: '540px',
                  width: '100%',
                  background: mapBasemapStyle === 'light' ? '#E5E7EB' : '#090D16',
                }}
              >
                <MapController center={mapTarget.center} zoom={mapTarget.zoom} />

                <TileLayer
                  key={mapBasemapStyle}
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
                  url={
                    mapBasemapStyle === 'light'
                      ? '/api/tiles/light_all/{z}/{x}/{y}{r}.png'
                      : '/api/tiles/dark_all/{z}/{x}/{y}{r}.png'
                  }
                  maxZoom={18}
                />

                {/* Geodesic Referral Lines from Municipalities to Nearest ART Treatment Hub */}
                {(showReferralLines || activeLens === 'coverage') &&
                  filteredProfiles
                    .filter(
                      (p) =>
                        !p.testingCoverage.hasTreatmentHub &&
                        isValidLatLng([p.lat, p.lng]) &&
                        isValidLatLng(p.testingCoverage.nearestHubCoords)
                    )
                    .map((p) => (
                      <Polyline
                        key={`ref_${p.id}`}
                        positions={[
                          [p.lat, p.lng],
                          p.testingCoverage.nearestHubCoords,
                        ]}
                        pathOptions={{
                          color:
                            p.testingCoverage.localCenterCount === 0 ? '#E11D48' : '#0284C7',
                          weight: p.name === inspectedProfile?.name ? 2.8 : 1.4,
                          dashArray: '4 6',
                          opacity: p.name === inspectedProfile?.name ? 0.9 : 0.45,
                        }}
                      />
                    ))}

                {/* 15km Service Catchment Radius Rings around Major ART Treatment Hubs in Coverage Mode */}
                {activeLens === 'coverage' &&
                  REGION_12_TESTING_CENTERS.filter(
                    (c) => c.type.includes('Treatment Hub') && isValidLatLng([c.lat, c.lng])
                  ).map((hub) => (
                    <Circle
                      key={`catchment_${hub.id}`}
                      center={[hub.lat, hub.lng]}
                      radius={15000}
                      pathOptions={{
                        color: '#14B8A6',
                        fillColor: '#14B8A6',
                        fillOpacity: 0.09,
                        weight: 1.2,
                        dashArray: '4 4',
                      }}
                    />
                  ))}

                {/* Municipality Circle Markers */}
                {filteredProfiles
                  .filter((profile) => isValidLatLng([profile.lat, profile.lng]))
                  .map((profile) => {
                    const radius = getMarkerRadius(profile);
                    const fillColor = getMarkerColor(profile);
                    const isInspected = inspectedProfile?.name === profile.name;
                    const isGlobalSelected = filters.municipality === profile.name;

                    const hasDivergence =
                      activeLens === 'risk' &&
                      (profile.divergenceType === 'High Cases · Mitigated Risk' ||
                        profile.divergenceType === 'Moderate Cases · Elevated Risk');

                    return (
                      <CircleMarker
                        key={profile.id}
                        center={[profile.lat, profile.lng]}
                        radius={radius}
                        pathOptions={{
                          color:
                            isInspected || isGlobalSelected
                              ? mapBasemapStyle === 'light'
                                ? '#0F172A'
                                : '#FFFFFF'
                              : hasDivergence
                              ? profile.jenksColor
                              : fillColor,
                          fillColor: fillColor,
                          fillOpacity: isInspected ? 0.85 : 0.65,
                          weight:
                            isInspected || isGlobalSelected ? 3 : hasDivergence ? 2.8 : 1.6,
                        }}
                        eventHandlers={{
                          click: () => {
                            handleInspectMunicipality(profile, false);
                          },
                          mouseover: () => {
                            setHoveredProfile(profile);
                          },
                          mouseout: () => {
                            setHoveredProfile(null);
                          },
                        }}
                      >
                        <Tooltip
                          permanent={
                            isInspected ||
                            profile.jenksTier === 'Very High' ||
                            profile.netRiskTier === 'Very High'
                          }
                          direction="top"
                          offset={[0, -radius]}
                          className="bg-transparent border-none shadow-none font-bold text-[11px]"
                        >
                          <span
                            className={
                              mapBasemapStyle === 'light'
                                ? 'text-slate-900 bg-white/90 px-1.5 py-0.5 rounded shadow-xs border border-slate-200/80'
                                : 'text-white bg-slate-950/90 px-1.5 py-0.5 rounded border border-slate-700/80'
                            }
                          >
                            {profile.name}
                          </span>
                        </Tooltip>

                        <Popup className="custom-leaflet-popup">
                          <div className="p-2 min-w-[250px] text-slate-900 dark:text-slate-100">
                            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-2 mb-2">
                              <div>
                                <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">
                                  {profile.name}
                                </h4>
                                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                                  {profile.province} · Pop. {(profile.population / 1000).toFixed(0)}k
                                </span>
                              </div>
                              <span
                                className={`px-2 py-0.5 text-[10px] font-bold rounded-md border ${
                                  TIER_BADGE_STYLES[profile.netRiskTier]
                                }`}
                              >
                                {profile.netRiskTier} Risk ({profile.netRiskScore})
                              </span>
                            </div>

                            <div className="grid grid-cols-2 gap-2 bg-slate-50 dark:bg-slate-900 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs mb-2 font-mono tabular-nums">
                              <div>
                                <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-sans">
                                  {metricMode} Cases
                                </span>
                                <strong className="text-slate-900 dark:text-white text-sm">
                                  {profile.activeCases.toLocaleString()}
                                </strong>
                                <span
                                  className="text-[10px] font-bold block font-sans"
                                  style={{ color: profile.jenksColor }}
                                >
                                  Jenks: {profile.jenksTier}
                                </span>
                              </div>
                              <div>
                                <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-sans">
                                  Mitigation Capacity
                                </span>
                                <strong className="text-teal-700 dark:text-teal-400 text-sm">
                                  {profile.mitigationScore}/100
                                </strong>
                                <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-sans">
                                  {profile.testingCoverage.localCenterCount} Local Facility(s)
                                </span>
                              </div>
                            </div>

                            <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug mb-2.5">
                              {profile.mitigationImpactSummary}
                            </p>

                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleInspectMunicipality(profile, false)}
                                className="flex-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-[11px] font-bold py-1.5 px-2 rounded-lg transition"
                              >
                                View Risk Dossier
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  onSelectMunicipality(
                                    filters.municipality === profile.name ? 'all' : profile.name
                                  )
                                }
                                className="flex-1 bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold py-1.5 px-2 rounded-lg transition"
                              >
                                {filters.municipality === profile.name
                                  ? 'Clear Focus'
                                  : 'Focus Area'}
                              </button>
                            </div>
                          </div>
                        </Popup>
                      </CircleMarker>
                    );
                  })}

                {/* As-Is Testing Center Locations Overlay */}
                {(showTestingCentersOverlay || activeLens === 'coverage') &&
                  REGION_12_TESTING_CENTERS.map((center: TestingCenter) => {
                    const isHub = center.type.includes('Treatment Hub');
                    const isSHC = center.type.includes('Social Hygiene');
                    const pinColor = isHub ? '#14B8A6' : isSHC ? '#38BDF8' : '#A855F7';

                    return (
                      <CircleMarker
                        key={center.id}
                        center={[center.lat, center.lng]}
                        radius={isHub ? 6.5 : 4.5}
                        pathOptions={{
                          color: '#FFFFFF',
                          fillColor: pinColor,
                          fillOpacity: 1,
                          weight: 2,
                        }}
                      >
                        <Popup className="custom-leaflet-popup">
                          <div className="p-2 min-w-[235px] text-slate-900 dark:text-slate-100">
                            <div className="text-[10px] font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400 mb-0.5">
                              {center.type} (As-Is Facility)
                            </div>
                            <h4 className="font-extrabold text-xs text-slate-900 dark:text-white leading-snug mb-1">
                              {center.name}
                            </h4>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-1.5">
                              {center.address}
                            </p>
                            <div className="text-[11px] font-mono font-bold text-blue-700 dark:text-blue-400 mb-1.5">
                              {center.contact}
                            </div>
                            <div className="text-[10px] text-slate-600 dark:text-slate-300 border-t border-slate-200 dark:border-slate-700 pt-1.5">
                              <strong>Services:</strong> {center.services.slice(0, 4).join(' · ')}
                            </div>
                          </div>
                        </Popup>
                      </CircleMarker>
                    );
                  })}
              </MapContainer>
            </div>

            {/* Bottom Map Bar: Province Camera Corridors + Context-Aware Interactive Legend */}
            <div className="bg-white dark:bg-[#111827] border-t border-slate-200 dark:border-slate-800 p-3.5 text-xs space-y-3 transition-colors">
              {/* Province Camera Quick-Jump Strip */}
              <div className="flex items-center justify-between gap-2 flex-wrap pb-2.5 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-1 flex-wrap">
                  <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 flex items-center gap-1 mr-1">
                    <Compass className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                    <span>Zoom Corridor:</span>
                  </span>
                  {PROVINCE_VIEWPORTS.map((prov) => (
                    <button
                      key={prov.id}
                      type="button"
                      onClick={() => handleSelectProvinceViewport(prov)}
                      className={`px-2 py-0.5 text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap ${
                        activeProvinceId === prov.id
                          ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      {prov.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Active Lens Legend */}
              {activeLens === 'hotspot' && (
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-slate-900 dark:text-white">
                        Jenks Natural Breaks Classification (4 Tiers)
                      </span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                        · GVF = {(jenks.gvf * 100).toFixed(1)}% Variance Fit
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      Click any tier below to isolate areas on map
                    </span>
                  </div>

                  {/* Proportional Distribution Bar */}
                  <div className="w-full h-1.5 rounded-full overflow-hidden flex mb-2.5 bg-slate-100 dark:bg-slate-800">
                    {jenks.breaks.map((brk) => (
                      <div
                        key={`bar_${brk.tier}`}
                        style={{
                          width: `${Math.max(5, (brk.count / Math.max(1, profiles.length)) * 100)}%`,
                          backgroundColor: brk.color,
                        }}
                        title={`${brk.tier}: ${brk.count} municipalities`}
                      />
                    ))}
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {jenks.breaks.map((brk) => (
                      <button
                        key={brk.tier}
                        type="button"
                        onClick={() =>
                          setSelectedTierFilter(
                            selectedTierFilter === brk.tier ? 'All' : brk.tier
                          )
                        }
                        className={`p-2 rounded-xl border text-left transition ${
                          selectedTierFilter === brk.tier
                            ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950 border-slate-900 dark:border-slate-100'
                            : 'bg-slate-50 dark:bg-slate-900/90 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-0.5">
                          <span
                            className={`flex items-center gap-1.5 font-bold text-[11px] ${
                              selectedTierFilter === brk.tier
                                ? 'text-white dark:text-slate-950'
                                : 'text-slate-900 dark:text-white'
                            }`}
                          >
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: brk.color }}
                            />
                            {brk.tier}
                          </span>
                          <span
                            className={`text-[10px] font-mono tabular-nums ${
                              selectedTierFilter === brk.tier
                                ? 'text-slate-300 dark:text-slate-600'
                                : 'text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            {brk.count} areas
                          </span>
                        </div>
                        <div
                          className={`font-mono text-[11px] tabular-nums font-semibold ${
                            selectedTierFilter === brk.tier
                              ? 'text-slate-200 dark:text-slate-700'
                              : 'text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {brk.min.toLocaleString()} – {brk.max.toLocaleString()} cases
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {activeLens === 'risk' && (
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <span className="font-extrabold text-slate-900 dark:text-white">
                      Multi-Factor Net Risk Classification (Burden Adjusted by Mitigation)
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      Outer ring indicates raw Jenks case tier when divergent
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {(
                      [
                        {
                          tier: 'Low' as FourTierLevel,
                          range: '0 – 39 / 100',
                          desc: 'Strong mitigation / low burden',
                        },
                        {
                          tier: 'Moderate' as FourTierLevel,
                          range: '40 – 55 / 100',
                          desc: 'Controlled or hub-mitigated',
                        },
                        {
                          tier: 'High' as FourTierLevel,
                          range: '56 – 71 / 100',
                          desc: 'Elevated vulnerability / service gap',
                        },
                        {
                          tier: 'Very High' as FourTierLevel,
                          range: '72 – 100 / 100',
                          desc: 'Critical unmitigated risk priority',
                        },
                      ] as const
                    ).map((item) => (
                      <button
                        key={item.tier}
                        type="button"
                        onClick={() =>
                          setSelectedTierFilter(
                            selectedTierFilter === item.tier ? 'All' : item.tier
                          )
                        }
                        className={`p-2 rounded-xl border text-left transition ${
                          selectedTierFilter === item.tier
                            ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950 border-slate-900 dark:border-slate-100'
                            : 'bg-slate-50 dark:bg-slate-900/90 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-0.5">
                          <span
                            className={`flex items-center gap-1.5 font-bold text-[11px] ${
                              selectedTierFilter === item.tier
                                ? 'text-white dark:text-slate-950'
                                : 'text-slate-900 dark:text-white'
                            }`}
                          >
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: TIER_COLORS[item.tier] }}
                            />
                            {item.tier} Risk
                          </span>
                          <span
                            className={`text-[10px] font-mono tabular-nums ${
                              selectedTierFilter === item.tier
                                ? 'text-slate-300 dark:text-slate-600'
                                : 'text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            {item.range}
                          </span>
                        </div>
                        <div
                          className={`text-[10px] truncate ${
                            selectedTierFilter === item.tier
                              ? 'text-slate-300 dark:text-slate-600'
                              : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {item.desc}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {activeLens === 'coverage' && (
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <span className="font-extrabold text-slate-900 dark:text-white">
                      As-Is Testing Center Network &amp; Municipal Accessibility Legend
                    </span>
                    <span className="text-[11px] text-teal-700 dark:text-teal-400 font-mono font-semibold">
                      Dashed teal rings = 15km ART Treatment Hub catchment
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 flex items-center gap-2.5">
                      <span className="w-3 h-3 rounded-full bg-teal-500 shrink-0" />
                      <div>
                        <div className="font-bold text-slate-900 dark:text-white text-[11px]">
                          Full Treatment Hub / SHC
                        </div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400">
                          On-site ART, confirmatory &amp; PrEP/PEP
                        </div>
                      </div>
                    </div>
                    <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 flex items-center gap-2.5">
                      <span className="w-3 h-3 rounded-full bg-sky-500 shrink-0" />
                      <div>
                        <div className="font-bold text-slate-900 dark:text-white text-[11px]">
                          Local RHU Screening Facility
                        </div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400">
                          Rapid screening desk + hub referral link
                        </div>
                      </div>
                    </div>
                    <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 flex items-center gap-2.5">
                      <span className="w-3 h-3 rounded-full bg-rose-500 shrink-0" />
                      <div>
                        <div className="font-bold text-slate-900 dark:text-white text-[11px]">
                          Underserved Municipality ({counts.underservedAreas})
                        </div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400">
                          No local testing center · inter-municipal travel
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT 5 COLUMNS: DOCKED 3-TAB INTELLIGENCE INSPECTOR */}
          <div className="lg:col-span-5 bg-white dark:bg-[#111827] flex flex-col justify-between transition-colors">
            {/* Inspector 3-Tab Switcher Header */}
            <div className="p-3.5 border-b border-slate-200 dark:border-slate-800 bg-[#FAF9F5] dark:bg-[#0D1320] flex items-center justify-between gap-2">
              <div className="flex items-center bg-white dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-800 w-full">
                <button
                  type="button"
                  onClick={() => setRightDockTab('dossier')}
                  className={`flex-1 py-1.5 px-2.5 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 whitespace-nowrap ${
                    rightDockTab === 'dossier'
                      ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Area Risk Dossier</span>
                </button>

                <button
                  type="button"
                  onClick={() => setRightDockTab('weights')}
                  className={`flex-1 py-1.5 px-2.5 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 whitespace-nowrap ${
                    rightDockTab === 'weights'
                      ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Sliders className="w-3.5 h-3.5" />
                  <span>Factor Weights</span>
                </button>

                <button
                  type="button"
                  onClick={() => setRightDockTab('ranking')}
                  className={`flex-1 py-1.5 px-2.5 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 whitespace-nowrap ${
                    rightDockTab === 'ranking'
                      ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <ListFilter className="w-3.5 h-3.5" />
                  <span>46-Area Ranking</span>
                </button>
              </div>
            </div>

            {/* TAB 1: AREA RISK DOSSIER (Transparent Multi-Factor Explanation) */}
            {rightDockTab === 'dossier' && inspectedProfile && (
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4 animate-fade-slide">
                <div className="space-y-4">
                  {/* Municipality Title & Focus Toggle */}
                  <div className="pb-3.5 border-b border-slate-200 dark:border-slate-800">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                          <span>{inspectedProfile.province}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">
                            Pop. {inspectedProfile.population.toLocaleString()}
                          </span>
                        </div>
                        <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-0.5">
                          {inspectedProfile.name}
                        </h3>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          onSelectMunicipality(
                            filters.municipality === inspectedProfile.name
                              ? 'all'
                              : inspectedProfile.name
                          )
                        }
                        className={`px-3 py-1.5 text-xs font-bold rounded-xl border transition whitespace-nowrap ${
                          filters.municipality === inspectedProfile.name
                            ? 'bg-rose-600 text-white border-rose-600'
                            : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {filters.municipality === inspectedProfile.name
                          ? 'Active Focus (Reset)'
                          : 'Filter Dashboard Here'}
                      </button>
                    </div>

                    {/* Side-by-Side Comparison: Raw Case Hotspot (Jenks) vs Multi-Factor Net Risk */}
                    <div className="mt-3.5 grid grid-cols-2 gap-3">
                      <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800">
                        <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block">
                          1. Jenks Case Hotspot Tier
                        </span>
                        <div className="flex items-baseline justify-between mt-1">
                          <span
                            className="text-sm font-extrabold"
                            style={{ color: inspectedProfile.jenksColor }}
                          >
                            {inspectedProfile.jenksTier}
                          </span>
                          <span className="text-xs font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                            {animActiveCases.toLocaleString()} cases
                          </span>
                        </div>
                      </div>

                      <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800">
                        <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block">
                          2. Multi-Factor Net Risk
                        </span>
                        <div className="flex items-baseline justify-between mt-1">
                          <span
                            className="text-sm font-extrabold"
                            style={{ color: inspectedProfile.netRiskColor }}
                          >
                            {inspectedProfile.netRiskTier} Risk
                          </span>
                          <span className="text-xs font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                            {animNetRisk} / 100
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Transparent "WHY" Classification Card */}
                  <div className="p-4 rounded-xl bg-[#FAF9F5] dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 space-y-2">
                    <div className="flex items-center justify-between text-xs gap-2">
                      <span className="font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <Info className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                        <span>
                          Why is {inspectedProfile.name} classified as{' '}
                          {inspectedProfile.netRiskTier} Risk?
                        </span>
                      </span>
                    </div>
                    <div className="text-[11px] font-bold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 border border-amber-200/80 dark:border-amber-800/70 px-2.5 py-1 rounded-md inline-block">
                      {inspectedProfile.divergenceType}
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                      {inspectedProfile.transparentRationale}
                    </p>
                    <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800 text-[11px] text-teal-800 dark:text-teal-300 font-semibold">
                      {inspectedProfile.mitigationImpactSummary}
                    </div>
                  </div>

                  {/* Multi-Factor Breakdown Progress Bars: Burden vs Mitigation */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-extrabold text-slate-900 dark:text-white">
                        Multi-Factor Assessment Breakdown
                      </span>
                      <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 font-semibold tabular-nums">
                        Burden {animBurden}/100 vs. Mitigation {animMitigation}/100
                      </span>
                    </div>

                    {/* Burden Factors */}
                    <div className="p-3.5 rounded-xl bg-rose-50/40 dark:bg-rose-950/25 border border-rose-200/70 dark:border-rose-900/60 space-y-2.5">
                      <div className="flex items-center justify-between text-[11px] font-bold text-rose-800 dark:text-rose-300">
                        <span>Epidemiological Burden (Increases Risk)</span>
                        <span className="font-mono tabular-nums">{animBurden} / 100</span>
                      </div>

                      <div>
                        <div className="flex justify-between text-[11px] text-slate-700 dark:text-slate-300 font-medium mb-1">
                          <span>
                            Case Concentration ({inspectedProfile.activeCases.toLocaleString()}{' '}
                            cases)
                          </span>
                          <span className="font-mono font-bold tabular-nums">
                            {inspectedProfile.factors.caseConcentrationScore}/100
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-rose-100 dark:bg-rose-950/80 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-rose-500 rounded-full transition-all duration-200"
                            style={{
                              width: `${inspectedProfile.factors.caseConcentrationScore}%`,
                            }}
                          />
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-[11px] text-slate-700 dark:text-slate-300 font-medium mb-1">
                          <span>
                            Incidence ({inspectedProfile.factors.incidencePer100k}/100k) &amp;
                            Growth (+{inspectedProfile.factors.growthRatePct}%)
                          </span>
                          <span className="font-mono font-bold tabular-nums">
                            {Math.round(
                              (inspectedProfile.factors.incidenceScore +
                                inspectedProfile.factors.growthVelocityScore) /
                                2
                            )}
                            /100
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-amber-100 dark:bg-amber-950/80 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-amber-500 rounded-full transition-all duration-200"
                            style={{
                              width: `${Math.round(
                                (inspectedProfile.factors.incidenceScore +
                                  inspectedProfile.factors.growthVelocityScore) /
                                  2
                              )}%`,
                            }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Mitigation & Testing Coverage Factors */}
                    <div className="p-3.5 rounded-xl bg-teal-50/40 dark:bg-teal-950/25 border border-teal-200/70 dark:border-teal-900/60 space-y-2.5">
                      <div className="flex items-center justify-between text-[11px] font-bold text-teal-800 dark:text-teal-300">
                        <span>Mitigation &amp; Testing Coverage (Reduces Risk)</span>
                        <span className="font-mono tabular-nums">{animMitigation} / 100</span>
                      </div>

                      <div>
                        <div className="flex justify-between text-[11px] text-slate-700 dark:text-slate-300 font-medium mb-1">
                          <span>
                            Testing Center Accessibility (
                            {inspectedProfile.testingCoverage.localCenterCount} local ·{' '}
                            {inspectedProfile.testingCoverage.nearestHubDistanceKm} km to ART hub)
                          </span>
                          <span className="font-mono font-bold tabular-nums">
                            {inspectedProfile.factors.testingAccessibilityScore}/100
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-teal-100 dark:bg-teal-950/80 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-teal-500 rounded-full transition-all duration-200"
                            style={{
                              width: `${inspectedProfile.factors.testingAccessibilityScore}%`,
                            }}
                          />
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-[11px] text-slate-700 dark:text-slate-300 font-medium mb-1">
                          <span>
                            Preparedness &amp; Clinical Response (
                            {inspectedProfile.testingCoverage.coverageStatus})
                          </span>
                          <span className="font-mono font-bold tabular-nums">
                            {Math.round(
                              (inspectedProfile.factors.preparednessCapacityScore +
                                inspectedProfile.factors.mitigationProgramScore) /
                                2
                            )}
                            /100
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-sky-100 dark:bg-sky-950/80 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-sky-500 rounded-full transition-all duration-200"
                            style={{
                              width: `${Math.round(
                                (inspectedProfile.factors.preparednessCapacityScore +
                                  inspectedProfile.factors.mitigationProgramScore) /
                                  2
                              )}%`,
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* As-Is Testing Center & Recommended Action Footer */}
                <div className="pt-3.5 border-t border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                      <span>As-Is Testing Coverage:</span>
                    </span>
                    <span
                      className={`font-bold text-[11px] ${
                        inspectedProfile.testingCoverage.localCenterCount === 0
                          ? 'text-rose-600 dark:text-rose-400'
                          : inspectedProfile.testingCoverage.hasTreatmentHub
                          ? 'text-teal-700 dark:text-teal-400'
                          : 'text-sky-700 dark:text-sky-400'
                      }`}
                    >
                      {inspectedProfile.testingCoverage.coverageStatus}
                    </span>
                  </div>

                  <div className="text-[11px] text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-900/90 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                    {inspectedProfile.testingCoverage.localCenters.length > 0 ? (
                      <div>
                        <strong className="text-slate-900 dark:text-white">Local Facility:</strong>{' '}
                        {inspectedProfile.testingCoverage.localCenters
                          .map((c) => c.name)
                          .join(' · ')}
                      </div>
                    ) : (
                      <div>
                        <strong className="text-rose-700 dark:text-rose-400">
                          No Local Facility in Municipality.
                        </strong>{' '}
                        Nearest screening: {inspectedProfile.testingCoverage.nearestCenterName} (
                        {inspectedProfile.testingCoverage.nearestCenterDistanceKm} km).
                      </div>
                    )}
                    <div className="mt-1.5 text-slate-700 dark:text-slate-300">
                      <strong className="text-slate-900 dark:text-white">
                        Recommended Action:
                      </strong>{' '}
                      {inspectedProfile.recommendedAction}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: MULTI-FACTOR RISK WEIGHT CALIBRATION */}
            {rightDockTab === 'weights' && (
              <div className="p-5 flex-1 flex flex-col justify-between space-y-5 animate-fade-slide">
                <div className="space-y-4">
                  <div>
                    <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                      Multi-Factor Risk Weight Calibration
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                      Adjust how strongly each epidemiological burden and mitigation factor
                      influences the composite Net Risk score across all 46 municipalities.
                    </p>
                  </div>

                  {/* Quick Calibration Presets */}
                  <div className="grid grid-cols-1 gap-2">
                    <button
                      type="button"
                      onClick={() => setWeights(DEFAULT_RISK_WEIGHTS)}
                      className="p-2.5 text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/90 hover:bg-slate-100 dark:hover:bg-slate-800 transition flex items-center justify-between"
                    >
                      <div>
                        <div className="text-xs font-bold text-slate-900 dark:text-white">
                          Balanced Composite (Recommended Default)
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          Equal balance between case burden and local mitigation capacity
                        </div>
                      </div>
                      <span className="text-[11px] font-mono font-bold text-slate-700 dark:text-slate-300">
                        Reset
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setWeights({
                          caseVolumeWeight: 30,
                          incidenceGrowthWeight: 50,
                          testingAccessWeight: 90,
                          mitigationPreparednessWeight: 85,
                        })
                      }
                      className="p-2.5 text-left rounded-xl border border-teal-200 dark:border-teal-900/70 bg-teal-50/50 dark:bg-teal-950/30 hover:bg-teal-50 dark:hover:bg-teal-950/50 transition flex items-center justify-between"
                    >
                      <div>
                        <div className="text-xs font-bold text-teal-900 dark:text-teal-300">
                          Mitigation &amp; Testing Coverage Priority
                        </div>
                        <div className="text-[11px] text-teal-700 dark:text-teal-400">
                          Highlights underserved municipalities lacking testing centers
                        </div>
                      </div>
                      <span className="text-[11px] font-mono font-bold text-teal-800 dark:text-teal-300">
                        Apply
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setWeights({
                          caseVolumeWeight: 90,
                          incidenceGrowthWeight: 85,
                          testingAccessWeight: 30,
                          mitigationPreparednessWeight: 30,
                        })
                      }
                      className="p-2.5 text-left rounded-xl border border-rose-200 dark:border-rose-900/70 bg-rose-50/50 dark:bg-rose-950/30 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition flex items-center justify-between"
                    >
                      <div>
                        <div className="text-xs font-bold text-rose-900 dark:text-rose-300">
                          Epidemiological Burden Priority
                        </div>
                        <div className="text-[11px] text-rose-700 dark:text-rose-400">
                          Emphasizes raw case volume and per-capita growth velocity
                        </div>
                      </div>
                      <span className="text-[11px] font-mono font-bold text-rose-800 dark:text-rose-300">
                        Apply
                      </span>
                    </button>
                  </div>

                  {/* 4 Factor Sliders */}
                  <div className="space-y-3 pt-2">
                    <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800">
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="font-bold text-rose-700 dark:text-rose-400">
                          1. Case Volume Concentration
                        </span>
                        <span className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                          {weights.caseVolumeWeight}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={10}
                        max={100}
                        step={5}
                        value={weights.caseVolumeWeight}
                        onChange={(e) =>
                          setWeights({
                            ...weights,
                            caseVolumeWeight: parseInt(e.target.value, 10),
                          })
                        }
                        className="w-full"
                      />
                    </div>

                    <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800">
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="font-bold text-amber-700 dark:text-amber-400">
                          2. Incidence &amp; Growth Velocity
                        </span>
                        <span className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                          {weights.incidenceGrowthWeight}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={10}
                        max={100}
                        step={5}
                        value={weights.incidenceGrowthWeight}
                        onChange={(e) =>
                          setWeights({
                            ...weights,
                            incidenceGrowthWeight: parseInt(e.target.value, 10),
                          })
                        }
                        className="w-full"
                      />
                    </div>

                    <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800">
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="font-bold text-sky-700 dark:text-sky-400">
                          3. Testing Center Accessibility
                        </span>
                        <span className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                          {weights.testingAccessWeight}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={10}
                        max={100}
                        step={5}
                        value={weights.testingAccessWeight}
                        onChange={(e) =>
                          setWeights({
                            ...weights,
                            testingAccessWeight: parseInt(e.target.value, 10),
                          })
                        }
                        className="w-full"
                      />
                    </div>

                    <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800">
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="font-bold text-teal-700 dark:text-teal-400">
                          4. Preparedness &amp; Mitigation Programs
                        </span>
                        <span className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                          {weights.mitigationPreparednessWeight}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={10}
                        max={100}
                        step={5}
                        value={weights.mitigationPreparednessWeight}
                        onChange={(e) =>
                          setWeights({
                            ...weights,
                            mitigationPreparednessWeight: parseInt(e.target.value, 10),
                          })
                        }
                        className="w-full"
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setRightDockTab('dossier')}
                  className="w-full py-2.5 bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-white text-white dark:text-slate-950 text-xs font-bold rounded-xl transition"
                >
                  Return to Area Risk Dossier
                </button>
              </div>
            )}

            {/* TAB 3: FAST 46-AREA INTERACTIVE RANKING LIST */}
            {rightDockTab === 'ranking' && (
              <div className="p-4 flex-1 flex flex-col justify-between animate-fade-slide">
                <div>
                  <div className="relative mb-3">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={tableSearch}
                      onChange={(e) => setTableSearch(e.target.value)}
                      placeholder="Filter 46 municipalities..."
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-slate-400 dark:focus:border-slate-500"
                    />
                  </div>

                  <div className="max-h-[480px] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl">
                    {sortedTableProfiles.map((p, idx) => {
                      const isInspected = inspectedProfile?.name === p.name;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => handleInspectMunicipality(p, true)}
                          className={`w-full p-3 text-left transition flex items-center justify-between gap-2 ${
                            isInspected
                              ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950'
                              : 'hover:bg-slate-50 dark:hover:bg-slate-800/70'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span
                                className={`text-[10px] font-mono font-bold ${
                                  isInspected
                                    ? 'text-slate-400 dark:text-slate-600'
                                    : 'text-slate-400 dark:text-slate-500'
                                }`}
                              >
                                #{idx + 1}
                              </span>
                              <span
                                className={`text-xs font-bold truncate ${
                                  isInspected
                                    ? 'text-white dark:text-slate-950'
                                    : 'text-slate-900 dark:text-white'
                                }`}
                              >
                                {p.name}
                              </span>
                            </div>
                            <div
                              className={`text-[10px] mt-0.5 truncate ${
                                isInspected
                                  ? 'text-slate-300 dark:text-slate-700'
                                  : 'text-slate-500 dark:text-slate-400'
                              }`}
                            >
                              {p.province} · {p.divergenceType}
                            </div>
                          </div>

                          <div className="text-right font-mono tabular-nums shrink-0">
                            <div
                              className="text-xs font-extrabold"
                              style={{
                                color: isInspected
                                  ? colorMode === 'dark'
                                    ? '#0F172A'
                                    : '#FFFFFF'
                                  : p.netRiskColor,
                              }}
                            >
                              Risk {p.netRiskScore}
                            </div>
                            <div
                              className={`text-[10px] ${
                                isInspected
                                  ? 'text-slate-300 dark:text-slate-700'
                                  : 'text-slate-500 dark:text-slate-400'
                              }`}
                            >
                              {p.activeCases.toLocaleString()} cases
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* FULL-WIDTH COMPARATIVE HOTSPOT VS. MULTI-FACTOR RISK MATRIX TABLE */}
      <div className="studio-card p-5 sm:p-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-4">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400 mb-0.5">
              Comparative Risk vs. Case Volume Matrix
            </div>
            <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
              All {sortedTableProfiles.length} Region XII Municipalities — Jenks Tier vs.
              Mitigation-Adjusted Net Risk
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Demonstrates why high case counts do not automatically equal high risk when offset by
              local testing centers and ART Treatment Hubs.
            </p>
          </div>

          <div className="flex items-center gap-2.5 w-full md:w-auto">
            <div className="relative flex-1 md:w-72">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={tableSearch}
                onChange={(e) => setTableSearch(e.target.value)}
                placeholder="Search municipality, province, or status..."
                className="w-full bg-[#F8FAFC] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-slate-400 dark:focus:border-slate-500"
              />
            </div>

            {sortedTableProfiles.length > 16 && (
              <button
                type="button"
                onClick={() => setShowAllTableRows(!showAllTableRows)}
                className="px-3.5 py-2 text-xs font-bold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 rounded-xl whitespace-nowrap transition"
              >
                {showAllTableRows
                  ? 'Show Top 16'
                  : `Show All (${sortedTableProfiles.length})`}
              </button>
            )}
          </div>
        </div>

        <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-[#0D1320]">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 bg-[#FAF9F5] dark:bg-slate-900/90">
                <th className="py-3 px-3.5 font-bold">Municipality</th>
                <th className="py-3 px-3 font-bold text-right">
                  <button
                    type="button"
                    onClick={() => handleSortColumn('activeCases')}
                    className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white"
                  >
                    <span>{metricMode} Cases</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-3 font-bold">Jenks Hotspot Tier</th>
                <th className="py-3 px-3 font-bold text-right">
                  <button
                    type="button"
                    onClick={() => handleSortColumn('incidencePer100k')}
                    className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white"
                  >
                    <span>Per 100k</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-3 font-bold">As-Is Testing Coverage</th>
                <th className="py-3 px-3 font-bold text-right">
                  <button
                    type="button"
                    onClick={() => handleSortColumn('nearestHubDistanceKm')}
                    className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white"
                  >
                    <span>ART Hub Dist.</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-3 font-bold text-right">
                  <button
                    type="button"
                    onClick={() => handleSortColumn('mitigationScore')}
                    className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white"
                  >
                    <span>Mitigation</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-3.5 font-bold text-right">
                  <button
                    type="button"
                    onClick={() => handleSortColumn('netRiskScore')}
                    className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white text-slate-900 dark:text-white"
                  >
                    <span>Net Risk Score</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-3.5 font-bold">Risk vs. Case Relationship</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 font-mono tabular-nums">
              {displayedTableRows.map((p) => {
                const isInspected = inspectedProfile?.name === p.name;
                return (
                  <tr
                    key={p.id}
                    onClick={() => handleInspectMunicipality(p, true)}
                    className={`cursor-pointer transition-colors ${
                      isInspected
                        ? 'bg-rose-50/70 dark:bg-rose-950/35 text-slate-900 dark:text-white'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <td className="py-2.5 px-3.5 font-sans font-bold text-slate-900 dark:text-white whitespace-nowrap">
                      {p.name}
                      <span className="text-[11px] font-normal text-slate-500 dark:text-slate-400 ml-1.5">
                        · {p.province}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right font-bold text-slate-900 dark:text-white">
                      {p.activeCases.toLocaleString()}
                    </td>
                    <td className="py-2.5 px-3 font-sans">
                      <span className="font-bold" style={{ color: p.jenksColor }}>
                        {p.jenksTier}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right text-slate-600 dark:text-slate-400">
                      {p.factors.incidencePer100k}
                    </td>
                    <td className="py-2.5 px-3 font-sans text-[11px]">
                      {p.testingCoverage.hasTreatmentHub ? (
                        <span className="text-teal-700 dark:text-teal-400 font-bold">
                          ART Treatment Hub ({p.testingCoverage.localCenterCount})
                        </span>
                      ) : p.testingCoverage.localCenterCount > 0 ? (
                        <span className="text-sky-700 dark:text-sky-400 font-semibold">
                          Local RHU / SHC ({p.testingCoverage.localCenterCount})
                        </span>
                      ) : (
                        <span className="text-rose-600 dark:text-rose-400 font-semibold">
                          No Local Facility
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-right text-slate-500 dark:text-slate-400">
                      {p.testingCoverage.nearestHubDistanceKm === 0
                        ? 'On-site (0 km)'
                        : `${p.testingCoverage.nearestHubDistanceKm} km`}
                    </td>
                    <td className="py-2.5 px-3 text-right text-teal-700 dark:text-teal-400 font-bold">
                      {p.mitigationScore}/100
                    </td>
                    <td className="py-2.5 px-3.5 text-right">
                      <span className="font-extrabold" style={{ color: p.netRiskColor }}>
                        {p.netRiskScore}/100 ({p.netRiskTier})
                      </span>
                    </td>
                    <td className="py-2.5 px-3.5 font-sans text-[11px] text-slate-600 dark:text-slate-300 font-medium whitespace-nowrap">
                      {p.divergenceType}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
