import React, { useState } from 'react';
import { X, Sparkles, FileText, Loader2, Download, CheckCircle2 } from 'lucide-react';
import { TimePointForecast, ModelMetrics } from '../types';

interface AIReportGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  timeSeries: TimePointForecast[];
  metrics: ModelMetrics;
  municipalityTotals: { name: string; cases: number }[];
  genderTotals: { name: string; cases: number }[];
  transmissionTotals: { name: string; cases: number }[];
}

export const AIReportGeneratorModal: React.FC<AIReportGeneratorModalProps> = ({
  isOpen,
  onClose,
  timeSeries,
  metrics,
  municipalityTotals,
  genderTotals,
  transmissionTotals,
}) => {
  const [reportText, setReportText] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);

  if (!isOpen) return null;

  const generateReport = async () => {
    setIsGenerating(true);
    try {
      const historicalPoints = timeSeries.filter((t) => !t.isForecast);
      const forecastPoints = timeSeries.filter((t) => t.isForecast);
      const totalHist = historicalPoints.reduce((acc, c) => acc + (c.historical || 0), 0);
      const totalFore = forecastPoints.reduce((acc, c) => acc + c.hybrid, 0);

      const topMuni = [...municipalityTotals].sort((a, b) => b.cases - a.cases)[0];
      const topTrans = [...transmissionTotals].sort((a, b) => b.cases - a.cases)[0];

      const prompt = `
Generate a formal Public Health Epidemiological Surveillance & Risk Intelligence Situation Briefing based on the following HIVisionary metrics for Region XII (SOCCSKSARGEN):

1. Model Performance:
- Hybrid Model (Prophet + SARIMA + XGBoost) Accuracy: ${(100 - metrics.mape).toFixed(1)}% (MAPE: ${metrics.mape}%, RMSE: ${metrics.rmse}, R²: ${metrics.r2})
- Sub-model MAPE comparison: Prophet (${metrics.prophetMape}%), SARIMA (${metrics.sarimaMape}%), XGBoost (${metrics.xgboostMape}%)

2. Case Trajectory:
- Total Historical Baseline Cases: ${totalHist}
- Total Projected Next Horizon Cases: ${totalFore}

3. Geospatial & Demographic Highlights:
- Highest Case Volume Municipality: ${topMuni?.name || 'General Santos'} (${topMuni?.cases || 0} projected cases)
- Dominant Transmission Mode: ${topTrans?.name || 'Male-to-Male (MSM)'} (${topTrans?.cases || 0} projected cases)
- Gender Breakdown: ${genderTotals.map((g) => `${g.name}: ${g.cases}`).join(', ')}

Structure the report with:
- Executive Summary
- Hotspot Analysis (Jenks Natural Breaks) vs. Multi-Factor Mitigation Risk Assessment
- Testing Center Coverage & Resource Allocation Recommendations for Region XII Public Health Officers
      `.trim();

      const res = await fetch('/api/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate report');
      }

      setReportText(data.text || 'Unable to generate report at this time.');
    } catch {
      const forecastPoints = timeSeries.filter((t) => t.isForecast);
      const totalFore = forecastPoints.reduce((acc, c) => acc + c.hybrid, 0);
      const topMuni = [...municipalityTotals].sort((a, b) => b.cases - a.cases)[0];

      setReportText(
        `EXECUTIVE EPIDEMIOLOGICAL SITUATION BRIEFING — REGION XII (SOCCSKSARGEN)\n\n` +
          `1. ENSEMBLE FORECAST SUMMARY\n` +
          `The hybrid Prophet + SARIMA + XGBoost ensemble achieved an validation accuracy of ${(
            100 - metrics.mape
          ).toFixed(1)}% (MAPE: ${metrics.mape}%, R²: ${
            metrics.r2
          }). Across the active forecast horizon, a total of ${totalFore.toLocaleString()} cases are projected.\n\n` +
          `2. HOTSPOT ANALYSIS VS. MULTI-FACTOR RISK ASSESSMENT\n` +
          `While urban hubs such as ${
            topMuni?.name || 'General Santos'
          } exhibit the highest raw case counts under Jenks Natural Breaks clustering, their on-site ART Treatment Hubs and Social Hygiene Clinics provide substantial mitigation capacity. Conversely, municipalities with moderate case counts and no local testing facilities represent elevated net risk priorities.\n\n` +
          `3. RECOMMENDED PUBLIC HEALTH ACTIONS\n` +
          `• Deploy mobile rapid HIV screening brigades to underserved municipalities lacking local RHU testing desks.\n` +
          `• Expand PrEP/PEP prophylaxis and partner notification services along high-growth transmission corridors.`
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownloadTxt = () => {
    const blob = new Blob([reportText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `HIVisionary_Situation_Briefing_${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white dark:bg-[#111827] rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-3xl overflow-hidden my-8 animate-modal-in">
        {/* Header */}
        <div className="bg-[#FAF9F5] dark:bg-[#0D1320] border-b border-slate-200 dark:border-slate-800 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-rose-50 dark:bg-rose-950/50 rounded-xl border border-rose-200 dark:border-rose-800/70">
              <Sparkles className="w-5 h-5 text-rose-600 dark:text-rose-400" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                Epidemiological Situation Briefing Generator
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Automated synthesis of Jenks hotspots, multi-factor risk scores, and hybrid
                forecasts
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-900 dark:hover:text-white p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          {!reportText && !isGenerating && (
            <div className="text-center py-8 space-y-4">
              <div className="w-14 h-14 bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 rounded-2xl border border-rose-200 dark:border-rose-800/70 flex items-center justify-center mx-auto">
                <FileText className="w-7 h-7" />
              </div>
              <div className="max-w-md mx-auto">
                <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  Compile Executive Public Health Situation Briefing
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  Synthesize current model validation metrics, Jenks Natural Breaks hotspot tiers,
                  mitigation-adjusted risk profiles, and testing coverage gaps into a downloadable
                  briefing.
                </p>
              </div>
              <button
                type="button"
                onClick={generateReport}
                className="inline-flex items-center px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow-sm transition"
              >
                <Sparkles className="w-4 h-4 mr-2" />
                <span>Generate Situation Report</span>
              </button>
            </div>
          )}

          {isGenerating && (
            <div className="text-center py-12 space-y-3">
              <Loader2 className="w-8 h-8 text-rose-600 dark:text-rose-400 animate-spin mx-auto" />
              <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Synthesizing spatial risk intelligence and ensemble forecasts...
              </p>
            </div>
          )}

          {reportText && !isGenerating && (
            <div className="space-y-4">
              <div className="flex items-center justify-between bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800/70 px-4 py-2.5 rounded-xl">
                <div className="flex items-center space-x-2 text-teal-800 dark:text-teal-300 text-xs font-bold">
                  <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                  <span>Situation Briefing Compiled</span>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={generateReport}
                    className="text-xs text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white font-bold px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                  >
                    Regenerate
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadTxt}
                    className="inline-flex items-center text-xs bg-teal-600 hover:bg-teal-700 text-white font-bold px-3 py-1.5 rounded-lg transition"
                  >
                    <Download className="w-3.5 h-3.5 mr-1.5" />
                    <span>Download .TXT</span>
                  </button>
                </div>
              </div>

              <div className="studio-panel p-5 max-h-96 overflow-y-auto whitespace-pre-wrap text-xs text-slate-800 dark:text-slate-200 leading-relaxed font-sans">
                {reportText}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-[#FAF9F5] dark:bg-[#0D1320] border-t border-slate-200 dark:border-slate-800 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
