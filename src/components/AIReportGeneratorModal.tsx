import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  ShieldAlert,
  MapPin,
  TrendingUp,
  BrainCircuit,
  FileText,
  X,
  RefreshCw,
  Printer,
  CheckCircle2,
} from 'lucide-react';
import { TimePointForecast, ModelMetrics, AIAnalysisReport } from '../types';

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
  const [report, setReport] = useState<AIAnalysisReport | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const fetchAIReport = async () => {
    setIsLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/ai/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          forecastData: timeSeries,
          metrics,
          municipalityTotals: municipalityTotals.slice(0, 5),
          genderTotals,
          transmissionTotals,
        }),
      });

      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        throw new Error(`API returned non-JSON response (${res.status} ${res.statusText}). If deployed on Vercel, check Vercel API routes configuration.`);
      }

      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || 'Failed to generate report');
      }

      setReport(data.report);
    } catch (err: any) {
      setErrorMsg(err.message || 'AI Briefing generation encountered an issue.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && !report && !isLoading) {
      fetchAIReport();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="bg-[#1E293B] border border-slate-700 rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl text-slate-100">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-800 bg-[#0B0E14]">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-indigo-600 rounded-xl shadow-lg shadow-indigo-500/30 text-white">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">
                Gemini AI Chief Epidemiologist Advisory Briefing
              </h2>
              <p className="text-xs text-slate-400">
                Automated synthesized outbreak intelligence report & intervention strategy
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => window.print()}
              className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
              title="Print Briefing"
            >
              <Printer className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-sm bg-[#1E293B]">
          {isLoading && (
            <div className="py-16 text-center space-y-3">
              <RefreshCw className="w-10 h-10 mx-auto text-indigo-400 animate-spin" />
              <p className="text-base font-semibold text-slate-200">
                Synthesizing Hybrid Prophet + SARIMA + XGBoost Outbreak Projections...
              </p>
              <p className="text-xs text-slate-400">
                Analyzing gender vectors, municipality risk maps, and transmission trends via Gemini AI
              </p>
            </div>
          )}

          {errorMsg && (
            <div className="p-4 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-300 text-xs">
              <p className="font-bold text-rose-200 mb-1">AI Report Generation Alert</p>
              <p>{errorMsg}</p>
              <button
                onClick={fetchAIReport}
                className="mt-3 px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white font-semibold rounded-md text-xs"
              >
                Retry AI Report Generation
              </button>
            </div>
          )}

          {report && !isLoading && (
            <div className="space-y-6">
              {/* Executive Summary */}
              <div className="p-4 bg-[#0B0E14] rounded-xl border border-indigo-500/30">
                <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-300 mb-1.5 flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-indigo-400" />
                  Executive Summary
                </h3>
                <p className="text-slate-200 text-sm leading-relaxed">{report.summary}</p>
              </div>

              {/* High Burden Hotspots */}
              <div className="bg-[#0B0E14] p-4 rounded-xl border border-slate-800">
                <h3 className="text-xs font-bold uppercase tracking-wider text-rose-400 mb-2 flex items-center gap-1.5">
                  <MapPin className="w-4 h-4" />
                  Municipal Outbreak Hotspots & Surge Warnings
                </h3>
                <ul className="space-y-2">
                  {report.municipalityHotspots?.map((spot, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-slate-300">
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-400 mt-1.5 flex-shrink-0" />
                      <span>{spot}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Gender & Transmission Mode Dynamics */}
              <div className="bg-[#0B0E14] p-4 rounded-xl border border-slate-800">
                <h3 className="text-xs font-bold uppercase tracking-wider text-purple-400 mb-2 flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4" />
                  Gender Vector & Mode of Transmission Intelligence
                </h3>
                <ul className="space-y-2">
                  {report.genderTransmissionInsights?.map((insight, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-slate-300">
                      <span className="w-1.5 h-1.5 rounded-full bg-purple-400 mt-1.5 flex-shrink-0" />
                      <span>{insight}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Recommendations */}
              <div className="bg-[#0B0E14] p-4 rounded-xl border border-slate-800">
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400 mb-2 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  Recommended Strategic Interventions
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {report.recommendations?.map((rec, idx) => (
                    <div key={idx} className="p-2.5 bg-[#1E293B] rounded-lg border border-slate-700 text-xs text-slate-200">
                      <strong className="text-emerald-400 font-semibold block mb-0.5">
                        Step #{idx + 1}
                      </strong>
                      <span>{rec}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-[#0B0E14] flex items-center justify-between">
          <button
            onClick={fetchAIReport}
            disabled={isLoading}
            className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg transition flex items-center gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Regenerate Briefing</span>
          </button>

          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg transition"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
