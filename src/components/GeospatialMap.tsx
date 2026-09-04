import React, { useState } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, Tooltip, useMap } from 'react-leaflet';
import { MapPin, ShieldAlert, Users, TrendingUp, Filter, Maximize2 } from 'lucide-react';
import { MunicipalityInfo, DashboardFilterState } from '../types';

interface GeospatialMapProps {
  municipalities: MunicipalityInfo[];
  filters: DashboardFilterState;
  onSelectMunicipality: (muniName: string) => void;
}

// Map Auto Recenter Helper
const RecenterMap: React.FC<{ center: [number, number]; zoom: number }> = ({ center, zoom }) => {
  const map = useMap();
  React.useEffect(() => {
    map.setView(center, zoom);
  }, [center, zoom, map]);
  return null;
};

export const GeospatialMap: React.FC<GeospatialMapProps> = ({
  municipalities,
  filters,
  onSelectMunicipality,
}) => {
  const [selectedRiskFilter, setSelectedRiskFilter] = useState<'All' | 'High' | 'Moderate' | 'Low'>('All');
  const [mapMode, setMapMode] = useState<'Forecasted' | 'Historical'>('Forecasted');

  // Calculate Map Center (South Cotabato focus)
  const defaultCenter: [number, number] = [6.38, 124.85]; // Center South Cotabato
  const defaultZoom = 10;

  // Filter municipalities
  const filteredMunicipalities = municipalities.filter((m) => {
    if (selectedRiskFilter !== 'All' && m.riskLevel !== selectedRiskFilter) return false;
    return true;
  });

  // Calculate Radius and Colors
  const maxCases = Math.max(...municipalities.map((m) => m.forecastedTotal), 1000);

  const getMarkerRadius = (cases: number) => {
    const minRadius = 10;
    const maxRadius = 38;
    return Math.max(minRadius, Math.min(maxRadius, (cases / maxCases) * maxRadius + 8));
  };

  const getMarkerColor = (risk: 'High' | 'Moderate' | 'Low') => {
    switch (risk) {
      case 'High':
        return '#EF4444'; // Red
      case 'Moderate':
        return '#F59E0B'; // Amber
      case 'Low':
        return '#10B981'; // Emerald
      default:
        return '#3B82F6';
    }
  };

  return (
    <div className="bg-[#1E293B] border border-slate-700 rounded-xl p-4 shadow-xl mb-6">
      {/* Map Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-800">
        <div>
          <div className="flex items-center space-x-2">
            <MapPin className="w-5 h-5 text-teal-400" />
            <h2 className="text-lg font-bold text-white">
              Geospatial Epidemic Heatmap & Forecast Mapping
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Spatial distribution of historical vs hybrid forecasted cases across municipalities
          </p>
        </div>

        {/* Map Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Risk Level Filter Pill */}
          <div className="flex items-center bg-[#0B0E14] p-1 rounded-lg border border-slate-800">
            {(['All', 'High', 'Moderate', 'Low'] as const).map((risk) => (
              <button
                key={risk}
                onClick={() => setSelectedRiskFilter(risk)}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition ${
                  selectedRiskFilter === risk
                    ? 'bg-slate-800 text-white shadow-sm border border-slate-700'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {risk}
              </button>
            ))}
          </div>

          {/* Forecasted vs Historical Toggle */}
          <div className="flex items-center bg-[#0B0E14] p-1 rounded-lg border border-slate-800">
            <button
              onClick={() => setMapMode('Forecasted')}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md transition ${
                mapMode === 'Forecasted'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Forecast
            </button>
            <button
              onClick={() => setMapMode('Historical')}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md transition ${
                mapMode === 'Historical'
                  ? 'bg-slate-800 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Historical
            </button>
          </div>
        </div>
      </div>

      {/* Map Container */}
      <div className="relative z-0 w-full h-[480px] rounded-lg overflow-hidden border border-slate-800 bg-[#0B0E14] shadow-inner">
        <MapContainer
          center={defaultCenter}
          zoom={defaultZoom}
          scrollWheelZoom={true}
          style={{ height: '100%', width: '100%', background: '#0B0E14' }}
        >
          <RecenterMap center={defaultCenter} zoom={defaultZoom} />

          {/* Dark Mode Tile Layer */}
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            maxZoom={18}
          />

          {/* Municipal Markers */}
          {filteredMunicipalities.map((muni) => {
            const caseValue = mapMode === 'Forecasted' ? muni.forecastedTotal : muni.historicalTotal;
            const radius = getMarkerRadius(caseValue);
            const color = getMarkerColor(muni.riskLevel);
            const isSelected = filters.municipality === muni.name;
            const isOtherSelected = filters.municipality !== 'all' && !isSelected;

            return (
              <CircleMarker
                key={muni.id}
                center={[muni.lat, muni.lng]}
                radius={radius}
                pathOptions={{
                  color: isSelected ? '#ffffff' : color,
                  fillColor: color,
                  fillOpacity: isOtherSelected ? 0.15 : (isSelected ? 0.8 : 0.45),
                  weight: isSelected ? 3 : 2,
                }}
                eventHandlers={{
                  click: () => onSelectMunicipality(muni.name),
                }}
              >
                <Tooltip 
                  permanent 
                  direction="top" 
                  offset={[0, -radius]} 
                  className="bg-transparent border-none shadow-none text-white font-bold text-xs drop-shadow-md"
                >
                  <span style={{ textShadow: '0 1px 3px rgba(0,0,0,0.9), 0 0 2px rgba(0,0,0,0.9)' }}>
                    {muni.name}
                  </span>
                </Tooltip>
                <Popup className="custom-leaflet-popup">
                  <div className="p-2 min-w-[220px] text-slate-900 font-sans">
                    <div className="flex items-center justify-between border-b pb-1.5 mb-2">
                      <h3 className="font-bold text-base text-slate-900">{muni.name}</h3>
                      <span
                        className={`px-2 py-0.5 text-[10px] font-bold uppercase rounded text-white ${
                          muni.riskLevel === 'High'
                            ? 'bg-red-600'
                            : muni.riskLevel === 'Moderate'
                            ? 'bg-amber-600'
                            : 'bg-emerald-600'
                        }`}
                      >
                        {muni.riskLevel} Risk
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 mb-2">
                      Region: <strong>{muni.region}</strong> | Pop: <strong>{(muni.population / 1000).toFixed(0)}k</strong>
                    </p>

                    <div className="space-y-1 bg-slate-100 p-2 rounded text-xs">
                      <div className="flex justify-between">
                        <span>Historical Total:</span>
                        <strong className="text-slate-800">{muni.historicalTotal.toLocaleString()}</strong>
                      </div>
                      <div className="flex justify-between text-indigo-700 font-semibold">
                        <span>12-Mo Hybrid Forecast:</span>
                        <strong>{muni.forecastedTotal.toLocaleString()}</strong>
                      </div>
                      <div className="flex justify-between text-slate-500 text-[11px]">
                        <span>Projected Growth:</span>
                        <strong className="text-amber-700">
                          +{(((muni.forecastedTotal - muni.historicalTotal) / (muni.historicalTotal || 1)) * 100).toFixed(1)}%
                        </strong>
                      </div>
                    </div>

                    <button
                      onClick={() => onSelectMunicipality(muni.name)}
                      className="w-full mt-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold py-1.5 px-2 rounded text-center transition"
                    >
                      Filter Dashboard To {muni.name}
                    </button>
                  </div>
                </Popup>
              </CircleMarker>
            );
          })}
        </MapContainer>

        {/* Map Legend Overlay */}
        <div className="absolute bottom-4 left-4 z-[1000] bg-[#0B0E14]/90 backdrop-blur border border-slate-800 rounded-lg p-3 text-xs text-slate-300 shadow-xl pointer-events-auto">
          <div className="font-semibold text-white mb-1.5 flex items-center justify-between gap-4">
            <span>Risk Burden Level</span>
            <span className="text-[10px] text-slate-400">Cases Proportional</span>
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-red-500 inline-block shadow-sm shadow-red-500/50" />
              <span>High Risk (&gt;1,000 cases)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-amber-500 inline-block shadow-sm shadow-amber-500/50" />
              <span>Moderate Risk (500 - 1,000)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block shadow-sm shadow-emerald-500/50" />
              <span>Low Risk (&lt;500 cases)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
