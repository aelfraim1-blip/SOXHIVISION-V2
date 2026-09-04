import React, { useState, useMemo } from 'react';
import {
  MapPin,
  Search,
  Building2,
  Phone,
  Clock,
  CheckCircle2,
  Navigation,
  Filter,
  ShieldCheck,
  Hospital,
  Sparkles,
  PhoneCall,
  ExternalLink,
  ChevronRight,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';
import { REGION_12_TESTING_CENTERS, TestingCenter } from '../data/region12TestingCenters';

export const Region12TestingCenters: React.FC = () => {
  const [selectedProvince, setSelectedProvince] = useState<string>('All');
  const [selectedType, setSelectedType] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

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
    'Social Hygiene Clinic',
    'RHU Community Screening Facility',
  ];

  const filteredCenters = useMemo(() => {
    return REGION_12_TESTING_CENTERS.filter((center) => {
      // Filter by Province
      if (selectedProvince !== 'All' && center.province !== selectedProvince) {
        return false;
      }

      // Filter by Type
      if (selectedType !== 'All' && center.type !== selectedType) {
        return false;
      }

      // Filter by Search Query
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

  // Count metrics
  const totalCentersCount = REGION_12_TESTING_CENTERS.length;
  const treatmentHubsCount = REGION_12_TESTING_CENTERS.filter((c) =>
    c.type.includes('Treatment Hub')
  ).length;
  const uniqueMunicipalitiesCount = new Set(REGION_12_TESTING_CENTERS.map((c) => c.municipality)).size;

  return (
    <div className="space-y-6">
      {/* Banner / Header */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-6 sm:p-7 rounded-2xl border border-indigo-500/30 shadow-2xl relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-extrabold uppercase tracking-widest text-indigo-400 bg-indigo-500/20 px-3 py-1 rounded-full border border-indigo-500/30">
                Region XII Directory
              </span>
              <span className="text-xs font-bold text-emerald-400 bg-emerald-500/15 px-3 py-1 rounded-full border border-emerald-500/20">
                SOCCSKSARGEN
              </span>
            </div>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Nearest Testing Centers & Treatment Hubs
            </h3>
            <p className="text-sm text-slate-300 mt-2 max-w-2xl leading-relaxed">
              Find DOH-accredited HIV testing facilities, Social Hygiene Clinics, and full Treatment Hubs in your municipality across South Cotabato, General Santos City, Cotabato Province, Sultan Kudarat, Sarangani, and Cotabato City.
            </p>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 w-full lg:w-auto shrink-0">
            <div className="bg-[#0B0E14]/80 backdrop-blur p-3.5 rounded-xl border border-slate-800 text-center">
              <p className="text-2xl font-extrabold text-indigo-400">{totalCentersCount}</p>
              <p className="text-[11px] text-slate-400 font-medium mt-0.5">Facilities Listed</p>
            </div>

            <div className="bg-[#0B0E14]/80 backdrop-blur p-3.5 rounded-xl border border-slate-800 text-center">
              <p className="text-2xl font-extrabold text-emerald-400">{treatmentHubsCount}</p>
              <p className="text-[11px] text-slate-400 font-medium mt-0.5">ART Treatment Hubs</p>
            </div>

            <div className="bg-[#0B0E14]/80 backdrop-blur p-3.5 rounded-xl border border-slate-800 text-center col-span-2 sm:col-span-1">
              <p className="text-2xl font-extrabold text-teal-400">{uniqueMunicipalitiesCount}</p>
              <p className="text-[11px] text-slate-400 font-medium mt-0.5">Cities & Municipalities</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-[#0B0E14] p-5 rounded-2xl border border-slate-800 space-y-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Search Box */}
          <div className="relative w-full md:w-96">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search municipality, city, or hub..."
              className="w-full bg-[#1E293B] border border-slate-700/80 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500 transition shadow-inner"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-xs font-bold"
              >
                ×
              </button>
            )}
          </div>

          {/* Facility Type Filter */}
          <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
            <Filter className="w-4 h-4 text-slate-400 shrink-0" />
            <span className="text-xs text-slate-400 font-medium whitespace-nowrap">Type:</span>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="bg-[#1E293B] border border-slate-700/80 text-white text-xs rounded-xl px-3 py-2.5 focus:outline-none focus:border-indigo-500 cursor-pointer"
            >
              {facilityTypes.map((type) => (
                <option key={type} value={type}>
                  {type === 'All' ? 'All Facility Types' : type}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Province Pills */}
        <div className="pt-2 border-t border-slate-800/80">
          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
            Filter by Province / City in Region XII:
          </p>
          <div className="flex flex-wrap gap-2">
            {provinces.map((prov) => {
              const count =
                prov === 'All'
                  ? REGION_12_TESTING_CENTERS.length
                  : REGION_12_TESTING_CENTERS.filter((c) => c.province === prov).length;

              return (
                <button
                  key={prov}
                  onClick={() => setSelectedProvince(prov)}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-xl transition-all flex items-center gap-1.5 ${
                    selectedProvince === prov
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                      : 'bg-[#1E293B] text-slate-400 hover:text-white hover:bg-slate-800/80 border border-slate-700/60'
                  }`}
                >
                  <span>{prov}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                      selectedProvince === prov ? 'bg-indigo-800 text-indigo-100' : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between text-xs text-slate-400 px-1">
        <p>
          Showing <strong className="text-white">{filteredCenters.length}</strong> testing facilities for{' '}
          <span className="text-indigo-400 font-semibold">{selectedProvince}</span>
        </p>
        <div className="flex items-center gap-1.5 text-emerald-400 font-semibold">
          <ShieldCheck className="w-4 h-4" />
          <span>All Centers DOH Verified & Confidential</span>
        </div>
      </div>

      {/* Testing Centers Grid */}
      {filteredCenters.length === 0 ? (
        <div className="bg-[#0B0E14] p-12 rounded-2xl border border-slate-800 text-center space-y-3">
          <AlertCircle className="w-10 h-10 text-amber-400 mx-auto" />
          <h4 className="text-base font-bold text-white">No Testing Facilities Found</h4>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            No center matched your search query or filter. Try searching for broader terms like &quot;Koronadal&quot;, &quot;Isulan&quot;, &quot;RHU&quot;, or selecting &quot;All&quot; provinces.
          </p>
          <button
            onClick={() => {
              setSelectedProvince('All');
              setSelectedType('All');
              setSearchQuery('');
            }}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-xl transition"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredCenters.map((center) => (
            <div
              key={center.id}
              className="bg-[#0B0E14] rounded-2xl border border-slate-800 p-5 hover:border-indigo-500/60 transition shadow-lg flex flex-col justify-between group"
            >
              <div>
                {/* Header Badge */}
                <div className="flex items-start justify-between gap-2 mb-3">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-400 bg-indigo-500/10 px-2.5 py-1 rounded-md border border-indigo-500/20">
                    {center.province}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                      center.type.includes('Treatment Hub')
                        ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                        : center.type.includes('Social Hygiene')
                        ? 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30'
                        : 'bg-slate-800 text-slate-300 border-slate-700'
                    }`}
                  >
                    {center.type}
                  </span>
                </div>

                {/* Name & Municipality */}
                <h4 className="font-extrabold text-base text-white group-hover:text-indigo-300 transition leading-snug">
                  {center.name}
                </h4>
                <p className="text-xs text-indigo-400 font-semibold mt-1 flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                  {center.municipality}, {center.province}
                </p>

                {/* Address */}
                <p className="text-xs text-slate-300 mt-2 flex items-start gap-1.5 leading-relaxed bg-[#1E293B]/60 p-2.5 rounded-xl border border-slate-800">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                  <span>{center.address}</span>
                </p>

                {/* Hours & Contact */}
                <div className="mt-3 space-y-1.5 text-xs text-slate-300">
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>{center.schedule}</span>
                  </div>
                  <div className="flex items-center gap-1.5 font-mono text-teal-300">
                    <Phone className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                    <span>{center.contact}</span>
                  </div>
                </div>

                {/* Services Tags */}
                <div className="mt-4 pt-3 border-t border-slate-800/80">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                    Available Services:
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {center.services.map((service, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] bg-[#1E293B] text-slate-300 px-2 py-0.5 rounded-md border border-slate-700/80 font-medium"
                      >
                        ✓ {service}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Referral Hub Info if applicable */}
                {center.referralHub && (
                  <div className="mt-3 p-2.5 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-[11px] text-indigo-300 leading-tight">
                    <strong>Confirmatory Referral:</strong> {center.referralHub}
                  </div>
                )}
              </div>

              {/* Bottom Footer Actions */}
              <div className="mt-5 pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-[11px] text-emerald-400 font-semibold">Walk-Ins Accepted</span>
                </div>

                <a
                  href={`tel:${center.contact.split('/')[0].trim()}`}
                  className="px-3 py-1.5 bg-indigo-600/30 hover:bg-indigo-600 text-indigo-200 hover:text-white border border-indigo-500/30 rounded-lg text-xs font-semibold transition flex items-center gap-1.5"
                >
                  <PhoneCall className="w-3 h-3" />
                  <span>Call Hub</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
