import React, { useState, useMemo } from 'react';
import {
  MapPin,
  Search,
  Building2,
  Phone,
  Clock,
  Filter,
  ShieldCheck,
  PhoneCall,
  AlertCircle,
  Navigation,
} from 'lucide-react';
import { REGION_12_TESTING_CENTERS } from '../data/region12TestingCenters';
import { MunicipalityRiskProfile } from '../types';

interface Region12TestingCentersProps {
  profiles?: MunicipalityRiskProfile[];
  onLocateOnMap?: (municipalityName: string) => void;
}

export const Region12TestingCenters: React.FC<Region12TestingCentersProps> = ({
  profiles = [],
  onLocateOnMap,
}) => {
  const [selectedProvince, setSelectedProvince] = useState<string>('All');
  const [selectedType, setSelectedType] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showUnderservedGapList, setShowUnderservedGapList] = useState<boolean>(true);

  const provinces = [
    'All',
    'South Cotabato',
    'General Santos City',
    'Cotabato Province',
    'Sultan Kudarat',
    'Sarangani',
    'Cotabato City',
  ];

  const facilityTypes = [
    'All',
    'Primary Treatment Hub',
    'Regional Treatment Hub',
    'Hospital Treatment Hub',
    'Social Hygiene Clinic',
    'RHU Community Screening Facility',
  ];

  const filteredCenters = useMemo(() => {
    return REGION_12_TESTING_CENTERS.filter((center) => {
      if (selectedProvince !== 'All' && center.province !== selectedProvince) {
        return false;
      }
      if (selectedType !== 'All' && center.type !== selectedType) {
        return false;
      }
      if (searchQuery.trim() !== '') {
        const query = searchQuery.toLowerCase();
        const matchName = center.name.toLowerCase().includes(query);
        const matchMuni = center.municipality.toLowerCase().includes(query);
        const matchProv = center.province.toLowerCase().includes(query);
        const matchAddress = center.address.toLowerCase().includes(query);
        const matchServices = center.services.some((s) => s.toLowerCase().includes(query));
        return matchName || matchMuni || matchProv || matchAddress || matchServices;
      }
      return true;
    });
  }, [selectedProvince, selectedType, searchQuery]);

  const totalCentersCount = REGION_12_TESTING_CENTERS.length;
  const treatmentHubsCount = REGION_12_TESTING_CENTERS.filter((c) =>
    c.type.includes('Treatment Hub')
  ).length;
  const uniqueMunicipalitiesCount = new Set(REGION_12_TESTING_CENTERS.map((c) => c.municipality))
    .size;

  const underservedProfiles = useMemo(
    () =>
      profiles
        .filter((p) => p.testingCoverage.localCenterCount === 0)
        .sort((a, b) => b.netRiskScore - a.netRiskScore),
    [profiles]
  );

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <div className="studio-card p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
              <span className="font-bold text-teal-700 dark:text-teal-400">
                Region XII Directory (As-Is Network)
              </span>
              <span aria-hidden="true">·</span>
              <span>SOCCSKSARGEN</span>
              <span aria-hidden="true">·</span>
              <span>DOH Accredited</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Existing Testing Centers, Treatment Hubs &amp; Coverage Accessibility
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-2xl leading-relaxed">
              Complete directory of existing DOH-accredited HIV testing facilities, Social Hygiene
              Clinics, and ART Treatment Hubs used to evaluate municipal accessibility and
              mitigation capacity across Region XII.
            </p>
          </div>

          {/* Summary Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full lg:w-auto shrink-0 font-mono tabular-nums">
            <div className="studio-panel p-3.5 text-center">
              <p className="text-2xl font-extrabold text-slate-900 dark:text-white">
                {totalCentersCount}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-sans font-semibold mt-0.5">
                Active Facilities
              </p>
            </div>

            <div className="studio-panel p-3.5 text-center">
              <p className="text-2xl font-extrabold text-teal-700 dark:text-teal-400">
                {treatmentHubsCount}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-sans font-semibold mt-0.5">
                ART Treatment Hubs
              </p>
            </div>

            <div className="studio-panel p-3.5 text-center">
              <p className="text-2xl font-extrabold text-blue-700 dark:text-blue-400">
                {uniqueMunicipalitiesCount}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-sans font-semibold mt-0.5">
                Covered Cities/Munis
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowUnderservedGapList(!showUnderservedGapList)}
              className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100/80 dark:hover:bg-rose-950/70 border border-rose-200 dark:border-rose-900/70 text-center transition"
            >
              <p className="text-2xl font-extrabold text-rose-600 dark:text-rose-400">
                {underservedProfiles.length || 17}
              </p>
              <p className="text-[11px] text-rose-700 dark:text-rose-300 font-sans font-bold mt-0.5 underline">
                Underserved Areas
              </p>
            </button>
          </div>
        </div>

        {/* Expandable Underserved Municipalities Coverage Gap Panel */}
        {showUnderservedGapList && underservedProfiles.length > 0 && (
          <div className="mt-5 pt-5 border-t border-slate-200 dark:border-slate-800 animate-fade-slide">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  Underserved Municipalities Lacking On-Site Testing Facilities (
                  {underservedProfiles.length})
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  These municipalities currently rely on inter-municipal referral to neighboring
                  RHUs or provincial ART Treatment Hubs, increasing their multi-factor vulnerability
                  score. Click any municipality to inspect its referral link on the map.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowUnderservedGapList(false)}
                className="text-xs text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-bold shrink-0 ml-3"
              >
                Hide Gap List
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {underservedProfiles.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onLocateOnMap?.(p.name)}
                  className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 hover:border-rose-400 dark:hover:border-rose-500 text-left transition flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="font-bold text-xs text-slate-900 dark:text-white">
                      {p.name}
                    </span>
                    <span
                      className="text-[11px] font-mono font-extrabold tabular-nums"
                      style={{ color: p.netRiskColor }}
                    >
                      Risk {p.netRiskScore}/100
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                    {p.province} · {p.activeCases.toLocaleString()} cases
                  </div>
                  <div className="text-[10px] text-blue-700 dark:text-blue-400 font-mono font-semibold mt-1.5 pt-1.5 border-t border-slate-200/80 dark:border-slate-800 w-full">
                    Nearest Hub: {p.testingCoverage.nearestHubDistanceKm} km (
                    {p.testingCoverage.nearestHubName.split(' ')[0]})
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="studio-card p-5 space-y-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="relative w-full md:w-96">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search municipality, city, facility, or service..."
              className="w-full bg-[#F8FAFC] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-slate-400 dark:focus:border-slate-500 transition"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white text-xs font-bold"
              >
                Clear
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto">
            <Filter className="w-4 h-4 text-slate-400 shrink-0" />
            <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold whitespace-nowrap">
              Facility Tier:
            </span>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="bg-[#F8FAFC] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 font-semibold text-xs rounded-xl px-3 py-2.5 focus:outline-none focus:border-slate-400 dark:focus:border-slate-500 cursor-pointer"
            >
              {facilityTypes.map((type) => (
                <option key={type} value={type}>
                  {type === 'All' ? 'All Facility Types' : type}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Province Segmented Filter */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2">
          {provinces.map((prov) => {
            const count =
              prov === 'All'
                ? REGION_12_TESTING_CENTERS.length
                : REGION_12_TESTING_CENTERS.filter((c) => c.province === prov).length;

            return (
              <button
                key={prov}
                type="button"
                onClick={() => setSelectedProvince(prov)}
                className={`px-3.5 py-2 text-xs font-bold rounded-xl transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                  selectedProvince === prov
                    ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950'
                    : 'bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-slate-800'
                }`}
              >
                <span>{prov}</span>
                <span className="text-[11px] font-mono tabular-nums opacity-75">({count})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-1">
        <p>
          Showing{' '}
          <strong className="text-slate-900 dark:text-white font-mono">
            {filteredCenters.length}
          </strong>{' '}
          facilities in{' '}
          <span className="text-slate-900 dark:text-white font-bold">{selectedProvince}</span>
        </p>
        <div className="flex items-center gap-1.5 text-teal-700 dark:text-teal-400 font-bold">
          <ShieldCheck className="w-4 h-4" />
          <span>DOH Verified &amp; Confidential</span>
        </div>
      </div>

      {/* Testing Centers Grid */}
      {filteredCenters.length === 0 ? (
        <div className="studio-card p-12 text-center space-y-3">
          <AlertCircle className="w-10 h-10 text-amber-500 mx-auto" />
          <h4 className="text-base font-extrabold text-slate-900 dark:text-white">
            No Testing Facilities Found
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            No facility matched your current filter. Try searching for &quot;Koronadal&quot;,
            &quot;General Santos&quot;, &quot;Isulan&quot;, or resetting province filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedProvince('All');
              setSelectedType('All');
              setSearchQuery('');
            }}
            className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl transition"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCenters.map((center) => (
            <div
              key={center.id}
              className="studio-card studio-card-interactive p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 mb-2">
                  <span className="font-semibold">{center.province}</span>
                  <span
                    className={`font-bold ${
                      center.type.includes('Treatment Hub')
                        ? 'text-teal-700 dark:text-teal-400'
                        : center.type.includes('Social Hygiene')
                        ? 'text-blue-700 dark:text-blue-400'
                        : 'text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {center.type}
                  </span>
                </div>

                <h4 className="font-extrabold text-base text-slate-900 dark:text-white leading-snug">
                  {center.name}
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-1 flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                  <span>
                    {center.municipality} · {center.lat.toFixed(3)}°N, {center.lng.toFixed(3)}°E
                  </span>
                </p>

                <p className="text-xs text-slate-700 dark:text-slate-300 mt-3 flex items-start gap-2 leading-relaxed studio-panel p-3">
                  <MapPin className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                  <span>{center.address}</span>
                </p>

                <div className="mt-3 space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                  <div className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                    <span>{center.schedule}</span>
                  </div>
                  <div className="flex items-center gap-2 font-mono font-bold text-teal-800 dark:text-teal-400 tabular-nums">
                    <Phone className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0" />
                    <span>{center.contact}</span>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">
                    Clinical &amp; Preventive Services:
                  </p>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    {center.services.join(' · ')}
                  </p>
                </div>

                {center.referralHub && (
                  <div className="mt-3 p-2.5 studio-panel text-[11px] text-slate-700 dark:text-slate-300">
                    <strong className="text-blue-700 dark:text-blue-400">
                      Confirmatory ART Referral:
                    </strong>{' '}
                    {center.referralHub}
                  </div>
                )}
              </div>

              <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
                {onLocateOnMap ? (
                  <button
                    type="button"
                    onClick={() => onLocateOnMap(center.municipality)}
                    className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 rounded-lg text-xs font-bold transition flex items-center gap-1.5"
                  >
                    <Navigation className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                    <span>Locate on Coverage Map</span>
                  </button>
                ) : (
                  <span className="text-[11px] text-teal-700 dark:text-teal-400 font-bold">
                    Walk-In &amp; Free Services
                  </span>
                )}

                <a
                  href={`tel:${center.contact.split('/')[0].trim()}`}
                  className="px-3 py-1.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-bold transition flex items-center gap-1.5"
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  <span>Call Facility</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
