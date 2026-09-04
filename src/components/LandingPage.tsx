import React, { useState } from 'react';
import { ShieldAlert, CheckCircle, Lock, Activity, MapPin, ArrowRight, Brain, Database, X, FileText } from 'lucide-react';
import { RedRibbonLogo } from './RedRibbonLogo';

interface LandingPageProps {
  onAgree: () => void;
  hasAgreedToTerms?: boolean;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onAgree, hasAgreedToTerms }) => {
  const [showTerms, setShowTerms] = useState(false);
  const [isChecked, setIsChecked] = useState(false);

  const handleEnterClick = () => {
    if (hasAgreedToTerms) {
      onAgree();
    } else {
      setShowTerms(true);
    }
  };

  const handleAgreeAndEnter = () => {
    if (isChecked) {
      onAgree();
    }
  };

  return (
    <div className="min-h-screen bg-[#06080C] text-slate-300 font-sans selection:bg-rose-500/30 overflow-y-auto">
      {/* Navbar */}
      <nav className="sticky top-0 z-40 px-6 lg:px-12 py-4 flex items-center justify-between bg-[#06080C]/80 backdrop-blur-md border-b border-white/5">
        <div className="flex items-center gap-3">
          <RedRibbonLogo className="w-8 h-8 text-rose-500" />
          <span className="text-xl font-bold text-white tracking-tight">SOXHIVISION</span>
        </div>
        <div className="flex items-center gap-6">
          <a href="#about" className="text-sm font-medium text-slate-400 hover:text-white transition-colors hidden sm:block">
            About the System
          </a>
          <button 
            onClick={handleEnterClick}
            className="px-5 py-2 text-sm font-bold bg-white text-slate-900 rounded-lg hover:bg-slate-200 transition-colors shadow-sm"
          >
            Access Dashboard
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative px-6 lg:px-12 py-20 lg:py-32 flex flex-col items-center text-center overflow-hidden">
        {/* Background Gradients */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[500px] bg-rose-500/10 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-500/10 blur-[120px] rounded-full pointer-events-none" />

        <div className="relative z-10 max-w-4xl mx-auto space-y-8">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-800/50 border border-slate-700/50 text-slate-300 text-[11px] font-bold tracking-wide uppercase">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
            </span>
            Region XII Public Health Initiative
          </div>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold text-white tracking-tight leading-[1.1]">
            Next-Generation <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-400 to-indigo-400">
              Epidemiological Intelligence
            </span>
          </h1>

          <p className="text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed">
            SOXHIVISION transforms complex surveillance data into actionable insights using advanced geospatial mapping and state-of-the-art hybrid predictive AI models.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <button 
              onClick={handleEnterClick}
              className="w-full sm:w-auto px-8 py-4 bg-white text-slate-900 rounded-xl font-bold text-sm hover:bg-slate-200 transition-colors flex items-center justify-center gap-2 shadow-[0_0_30px_rgba(255,255,255,0.15)]"
            >
              Access System Dashboard
              <ArrowRight className="w-4 h-4 text-slate-500" />
            </button>
            <a 
              href="#about"
              className="w-full sm:w-auto px-8 py-4 bg-[#111827] text-white border border-slate-700 rounded-xl font-bold text-sm hover:bg-slate-800 transition-colors flex items-center justify-center"
            >
              Learn More
            </a>
          </div>
        </div>
      </section>

      {/* About Section (Features) */}
      <section id="about" className="px-6 lg:px-12 py-24 bg-[#0B0E14] border-t border-slate-800/50 relative z-10">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-white mb-4">About the System</h2>
            <p className="text-slate-400 max-w-2xl mx-auto">
              Built for precision and clarity, SOXHIVISION integrates three core pillars of health informatics to provide a comprehensive view of transmission dynamics.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="bg-[#111827] border border-slate-800 p-8 rounded-3xl hover:border-slate-700 transition-colors">
              <div className="w-12 h-12 bg-teal-500/10 border border-teal-500/20 rounded-2xl flex items-center justify-center text-teal-400 mb-6">
                <Brain className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">Hybrid Forecasting</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Combines Prophet for trend analysis, SARIMA for seasonality, and XGBoost for non-linear residual correction, achieving ~97% historical evaluation accuracy.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="bg-[#111827] border border-slate-800 p-8 rounded-3xl hover:border-slate-700 transition-colors">
              <div className="w-12 h-12 bg-amber-500/10 border border-amber-500/20 rounded-2xl flex items-center justify-center text-amber-400 mb-6">
                <MapPin className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">Geospatial Tracking</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Interactive regional maps overlay historical burdens with AI projections, highlighting high-risk hotspots down to the municipal level for targeted interventions.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="bg-[#111827] border border-slate-800 p-8 rounded-3xl hover:border-slate-700 transition-colors">
              <div className="w-12 h-12 bg-indigo-500/10 border border-indigo-500/20 rounded-2xl flex items-center justify-center text-indigo-400 mb-6">
                <Database className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">Demographic Analytics</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Deep-dive into transmission modes, age brackets, and gender profiles. Filter raw surveillance data in real-time to uncover hidden epidemiological patterns.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 text-center text-slate-500 text-sm border-t border-slate-800/50 bg-[#06080C]">
        <p>© 2026 SOXHIVISION Surveillance System. Department of Health.</p>
      </footer>

      {/* Terms of Agreement Modal */}
      {showTerms && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-[#06080C]/90 backdrop-blur-sm"
            onClick={() => setShowTerms(false)}
          />
          
          {/* Modal Content */}
          <div className="relative bg-[#111827] border border-slate-800 rounded-3xl w-full max-w-2xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-slate-800 bg-[#0B0E14]">
              <div className="flex items-center gap-3">
                <FileText className="w-5 h-5 text-indigo-400" />
                <h2 className="text-lg font-bold text-white">Terms of Agreement</h2>
              </div>
              <button 
                onClick={() => setShowTerms(false)}
                className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 sm:p-8 overflow-y-auto max-h-[60vh]">
              <div className="flex items-start gap-4 mb-8 p-4 rounded-xl border border-amber-500/20 bg-amber-500/10 text-amber-200">
                <ShieldAlert className="w-6 h-6 shrink-0 mt-0.5 text-amber-400" />
                <div>
                  <h3 className="font-bold mb-1">Confidentiality & Data Protection Notice</h3>
                  <p className="text-sm leading-relaxed text-amber-200/80">
                    This system contains highly sensitive public health and epidemiological data. Unauthorized access, distribution, or misuse of this information is strictly prohibited.
                  </p>
                </div>
              </div>

              <div className="space-y-6 text-sm text-slate-300 leading-relaxed">
                <div>
                  <h4 className="font-bold text-white mb-2">1. Data Privacy Compliance</h4>
                  <p className="text-slate-400">
                    I agree to handle all demographic, geospatial, and clinical metrics with strict confidentiality, complying with all applicable data privacy laws, HIPAA standards, and regional public health guidelines.
                  </p>
                </div>
                <div>
                  <h4 className="font-bold text-white mb-2">2. Authorized Use of Forecasting Models</h4>
                  <p className="text-slate-400">
                    The insights, forecasts, and raw data provided by the hybrid forecasting engine (Prophet, SARIMA, XGBoost) are to be used exclusively for authorized public health monitoring, research, and resource allocation.
                  </p>
                </div>
                <div>
                  <h4 className="font-bold text-white mb-2">3. Non-Disclosure Constraints</h4>
                  <p className="text-slate-400">
                    I will not screenshot, export, or distribute the data visualizations, case maps, or predictive metrics to unauthorized third parties, social media, or public forums without explicit administrative clearance.
                  </p>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-5 border-t border-slate-800 bg-[#0B0E14]">
              <label className="flex items-start gap-4 cursor-pointer group mb-6">
                <div className="relative flex items-center justify-center shrink-0 w-6 h-6 rounded border border-slate-600 bg-slate-800 group-hover:border-indigo-500 transition-colors mt-0.5">
                  <input
                    type="checkbox"
                    className="peer sr-only"
                    checked={isChecked}
                    onChange={(e) => setIsChecked(e.target.checked)}
                  />
                  <div className="absolute inset-0 bg-indigo-600 rounded opacity-0 peer-checked:opacity-100 transition-opacity flex items-center justify-center">
                    <CheckCircle className="w-4 h-4 text-white" />
                  </div>
                </div>
                <span className="text-sm font-medium leading-relaxed text-slate-300 group-hover:text-white transition-colors">
                  I acknowledge these terms and agree to handle all system data with strict confidentiality.
                </span>
              </label>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowTerms(false)}
                  className="flex-1 px-6 py-3 rounded-xl font-bold text-sm bg-slate-800 text-slate-300 hover:bg-slate-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  disabled={!isChecked}
                  onClick={handleAgreeAndEnter}
                  className="flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold text-sm transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed bg-white text-slate-900 hover:bg-slate-200 shadow-[0_0_20px_rgba(255,255,255,0.1)] disabled:shadow-none"
                >
                  <Lock className="w-4 h-4" />
                  Accept & Enter
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
