import React from 'react';
import {
  ShieldAlert,
  CheckCircle2,
  Activity,
  Building2,
  Brain,
  X,
  ShieldCheck,
} from 'lucide-react';
import { RedRibbonLogo } from './RedRibbonLogo';

interface LandingPageProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/65 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-4xl shadow-2xl overflow-hidden my-8 animate-modal-in">
        {/* Top Bar */}
        <div className="px-6 py-4 bg-[#FAF9F5] dark:bg-[#0D1320] border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <RedRibbonLogo size={24} />
            <div>
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                HIVisionary · Four-Pillar Spatial Risk Methodology &amp; RA 11166 Notice
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Region XII (SOCCSKSARGEN) Public Health Surveillance &amp; Geospatial Risk Studio
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* 4 Methodology Pillars */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 studio-panel space-y-1.5">
              <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 font-extrabold text-xs">
                <Activity className="w-4 h-4" />
                <span>01 · Jenks Natural Breaks Hotspot Analysis</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Statistically partitions municipal HIV case distributions into 4 natural tiers (Low,
                Moderate, High, Very High) by minimizing intra-class variance and maximizing
                inter-class variance, reporting Goodness of Variance Fit (GVF).
              </p>
            </div>

            <div className="p-4 studio-panel space-y-1.5">
              <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-extrabold text-xs">
                <ShieldAlert className="w-4 h-4" />
                <span>02 · Multi-Factor Risk Mapping (Burden vs. Mitigation)</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                High case volume does not automatically equal high risk. Weighs epidemiological
                burden (case concentration, per-100k incidence, growth velocity) against mitigation
                capacity (testing centers, ART Treatment Hubs, PrEP/PEP programs).
              </p>
            </div>

            <div className="p-4 studio-panel space-y-1.5">
              <div className="flex items-center gap-2 text-teal-700 dark:text-teal-400 font-extrabold text-xs">
                <Building2 className="w-4 h-4" />
                <span>03 · Testing Center Network (As-Is Coverage)</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Maps all 33 existing DOH-accredited testing centers, Social Hygiene Clinics, and ART
                Treatment Hubs on their current locations to expose underserved municipalities and
                inter-municipal referral distances.
              </p>
            </div>

            <div className="p-4 studio-panel space-y-1.5">
              <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 font-extrabold text-xs">
                <Brain className="w-4 h-4" />
                <span>04 · Hybrid Prophet + SARIMA + XGBoost Forecasting</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Combines Prophet piecewise trend decomposition, SARIMA 12-month seasonal
                autoregression, and XGBoost residual trees across gender, age, and transmission
                cohorts.
              </p>
            </div>
          </div>

          {/* RA 11166 Compliance Notice */}
          <div className="p-4 rounded-xl bg-teal-50/70 dark:bg-teal-950/35 border border-teal-200 dark:border-teal-800/70 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-teal-700 dark:text-teal-400 shrink-0 mt-0.5" />
            <div className="text-xs text-teal-950 dark:text-teal-100 space-y-1">
              <h4 className="font-extrabold">
                Philippine HIV and AIDS Policy Act (RA 11166) &amp; Data Privacy Compliance
              </h4>
              <p className="text-teal-800 dark:text-teal-300 leading-relaxed">
                All surveillance metrics in HIVisionary are aggregated at the municipal and
                demographic cohort level with zero personally identifiable patient information,
                supporting ethical public health resource allocation and testing facility planning.
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-[#FAF9F5] dark:bg-[#0D1320] border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            HIVisionary · Region XII Spatial Risk Studio
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-white text-white dark:text-slate-950 text-xs font-bold rounded-xl transition flex items-center gap-1.5"
          >
            <CheckCircle2 className="w-4 h-4 text-teal-400 dark:text-teal-600" />
            <span>Continue to Risk Studio</span>
          </button>
        </div>
      </div>
    </div>
  );
};
