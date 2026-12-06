import React, { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { RedRibbonLogo } from './RedRibbonLogo';

interface IntroSplashScreenProps {
  onComplete: () => void;
}

const LOADING_STAGES = [
  'Loading Region XII municipal surveillance baselines',
  'Calibrating Jenks Natural Breaks & multi-factor risk scores',
  'Mapping 33 DOH testing centers & hybrid forecast ensemble',
];

export const IntroSplashScreen: React.FC<IntroSplashScreenProps> = ({ onComplete }) => {
  const [stageIndex, setStageIndex] = useState(0);
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      const quickExit = window.setTimeout(() => setIsExiting(true), 260);
      const quickDone = window.setTimeout(() => onComplete(), 520);
      return () => {
        window.clearTimeout(quickExit);
        window.clearTimeout(quickDone);
      };
    }

    const tStage1 = window.setTimeout(() => setStageIndex(1), 680);
    const tStage2 = window.setTimeout(() => setStageIndex(2), 1340);
    const tExit = window.setTimeout(() => setIsExiting(true), 2050);
    const tComplete = window.setTimeout(() => onComplete(), 2500);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        setIsExiting(true);
        window.setTimeout(onComplete, 260);
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.clearTimeout(tStage1);
      window.clearTimeout(tStage2);
      window.clearTimeout(tExit);
      window.clearTimeout(tComplete);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onComplete]);

  const handleSkip = () => {
    if (isExiting) return;
    setIsExiting(true);
    window.setTimeout(onComplete, 280);
  };

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading HIVisionary Region XII Platform"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#F4F3EE] dark:bg-[#090D16] text-slate-900 dark:text-slate-100 transition-all duration-450 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        isExiting
          ? 'opacity-0 -translate-y-3 scale-[0.99] pointer-events-none'
          : 'opacity-100 translate-y-0 scale-100'
      }`}
    >
      {/* Subtle Cartographic Contour Background (Static SVG + single gentle mount scale) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1200 800"
        fill="none"
        className="intro-contour-expand pointer-events-none absolute inset-0 h-full w-full object-cover opacity-55 dark:opacity-35"
      >
        {/* Subtle coordinate hairlines */}
        <line x1="600" y1="0" x2="600" y2="800" className="stroke-slate-300/60 dark:stroke-slate-800/80" strokeWidth="1" />
        <line x1="0" y1="400" x2="1200" y2="400" className="stroke-slate-300/60 dark:stroke-slate-800/80" strokeWidth="1" />

        {/* Concentric geospatial rings centered on Region XII emblem */}
        <circle cx="600" cy="400" r="145" className="stroke-slate-300/70 dark:stroke-slate-800" strokeWidth="1" />
        <circle cx="600" cy="400" r="245" className="stroke-slate-300/50 dark:stroke-slate-800/75" strokeWidth="1" strokeDasharray="4 6" />
        <circle cx="600" cy="400" r="355" className="stroke-slate-300/35 dark:stroke-slate-800/50" strokeWidth="1" />
        <circle cx="600" cy="400" r="475" className="stroke-slate-300/25 dark:stroke-slate-800/35" strokeWidth="1" strokeDasharray="2 8" />

        {/* Subtle topographic contour arcs */}
        <path
          d="M190 540 C310 430, 440 520, 600 400 C760 280, 910 340, 1030 220"
          className="stroke-teal-600/20 dark:stroke-teal-400/20"
          strokeWidth="1.25"
        />
        <path
          d="M150 610 C320 490, 460 570, 620 445 C785 315, 935 380, 1070 265"
          className="stroke-rose-600/20 dark:stroke-rose-400/20"
          strokeWidth="1.25"
        />
      </svg>

      {/* Top Bar: Regional coordinates & Skip action */}
      <div className="absolute top-0 left-0 right-0 flex items-center justify-between px-6 sm:px-10 py-6">
        <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 tracking-wide">
          6.22° N · 124.85° E · Region XII (SOCCSKSARGEN)
        </span>
        <button
          type="button"
          onClick={handleSkip}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800/70 transition-colors"
        >
          <span>Skip</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Center Choreographed Emblem & Brand Reveal */}
      <div className="relative z-10 flex flex-col items-center text-center px-6 max-w-md w-full">
        {/* Animated Emblem Ring */}
        <div className="relative flex items-center justify-center w-28 h-28 mb-7">
          <svg
            viewBox="0 0 120 120"
            className="absolute inset-0 w-full h-full -rotate-90"
            aria-hidden="true"
          >
            <circle
              cx="60"
              cy="60"
              r="54"
              fill="none"
              className="stroke-slate-200 dark:stroke-slate-800"
              strokeWidth="1.5"
            />
            <circle
              cx="60"
              cy="60"
              r="54"
              fill="none"
              className="intro-ring-draw stroke-rose-600 dark:stroke-rose-500"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
          <div className="w-20 h-20 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 shadow-sm flex items-center justify-center intro-contour-expand">
            <RedRibbonLogo size={46} className="w-12 h-12" />
          </div>
        </div>

        {/* Masked Wordmark Reveal */}
        <div className="overflow-hidden">
          <h1 className="intro-mask-rise text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            HIVisionary
          </h1>
        </div>

        <div className="overflow-hidden mt-2">
          <p className="intro-mask-rise-delayed text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-400">
            Spatial Risk &amp; Epidemiological Intelligence Studio
          </p>
        </div>

        {/* Precision Hairline Progress Bar */}
        <div className="w-full max-w-xs mt-8 space-y-2.5">
          <div className="h-[3px] w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div className="intro-progress-bar h-full w-full rounded-full bg-rose-600 dark:bg-rose-500" />
          </div>
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 min-h-[16px] transition-opacity duration-200">
            {LOADING_STAGES[stageIndex]}
          </p>
        </div>
      </div>

      {/* Bottom Quiet Metadata */}
      <div className="absolute bottom-6 left-0 right-0 text-center px-6">
        <p className="text-[11px] text-slate-500 dark:text-slate-500">
          46 Municipalities · 33 DOH Testing Facilities · RA 11166 Aggregated Surveillance
        </p>
      </div>
    </div>
  );
};
