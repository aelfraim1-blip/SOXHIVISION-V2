import React from 'react';
import { X, Sliders, CheckCircle2, RotateCcw } from 'lucide-react';
import { TimePointForecast, ModelMetrics, HybridForecastConfig } from '../types';
import { DEFAULT_FORECAST_CONFIG } from '../services/hybridModelEngine';
import { HybridModelWorkbench } from './HybridModelWorkbench';

interface ModelTuningModalProps {
  isOpen: boolean;
  onClose: () => void;
  timeSeries: TimePointForecast[];
  metrics: ModelMetrics;
  config: HybridForecastConfig;
  setConfig: React.Dispatch<React.SetStateAction<HybridForecastConfig>>;
  isDark?: boolean;
}

export const ModelTuningModal: React.FC<ModelTuningModalProps> = ({
  isOpen,
  onClose,
  timeSeries,
  metrics,
  config,
  setConfig,
  isDark = false,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm overflow-y-auto">
      <div className="bg-[#F4F3EE] dark:bg-[#090D16] rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-6xl overflow-hidden my-8 max-h-[92vh] flex flex-col animate-modal-in">
        {/* Modal Header */}
        <div className="bg-white dark:bg-[#111827] border-b border-slate-200 dark:border-slate-800 px-6 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-blue-50 dark:bg-blue-950/50 rounded-xl border border-blue-200 dark:border-blue-800/70">
              <Sliders className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                Hybrid Prophet + SARIMA + XGBoost Hyperparameter Studio
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Calibrate ensemble sub-model weights, seasonal harmonics, and tree depth parameters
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

        {/* Scrollable Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* Sub-Model Hyperparameter Controls */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Prophet Parameters */}
            <div className="studio-card p-4 space-y-3">
              <div className="text-xs font-extrabold text-blue-700 dark:text-blue-400">
                1. Prophet Trend Decomposition
              </div>
              <div>
                <div className="flex justify-between text-xs text-slate-600 dark:text-slate-400 mb-1">
                  <span>Seasonality Fourier Order</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">
                    {config.prophetFourierOrder}
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={5}
                  step={1}
                  value={config.prophetFourierOrder}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      prophetFourierOrder: parseInt(e.target.value, 10),
                    })
                  }
                  className="w-full"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs text-slate-600 dark:text-slate-400 mb-1">
                  <span>Seasonal Period (Months)</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">
                    {config.seasonalityPeriod}M
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Annual harmonic Fourier basis for monthly surveillance data.
                </div>
              </div>
            </div>

            {/* SARIMA Parameters */}
            <div className="studio-card p-4 space-y-3">
              <div className="text-xs font-extrabold text-purple-700 dark:text-purple-400">
                2. SARIMA Seasonal Autoregression
              </div>
              <div>
                <div className="flex justify-between text-xs text-slate-600 dark:text-slate-400 mb-1">
                  <span>AR Order (p)</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">
                    {config.sarimaARLag}
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={3}
                  step={1}
                  value={config.sarimaARLag}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      sarimaARLag: parseInt(e.target.value, 10),
                    })
                  }
                  className="w-full"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs text-slate-600 dark:text-slate-400 mb-1">
                  <span>MA Order (q)</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">
                    {config.sarimaMALag}
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={3}
                  step={1}
                  value={config.sarimaMALag}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      sarimaMALag: parseInt(e.target.value, 10),
                    })
                  }
                  className="w-full"
                />
              </div>
            </div>

            {/* XGBoost Parameters */}
            <div className="studio-card p-4 space-y-3">
              <div className="text-xs font-extrabold text-amber-700 dark:text-amber-400">
                3. XGBoost Residual Gradient Trees
              </div>
              <div>
                <div className="flex justify-between text-xs text-slate-600 dark:text-slate-400 mb-1">
                  <span>Max Tree Depth</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">
                    {config.xgboostMaxDepth}
                  </span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={6}
                  step={1}
                  value={config.xgboostMaxDepth}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      xgboostMaxDepth: parseInt(e.target.value, 10),
                    })
                  }
                  className="w-full"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs text-slate-600 dark:text-slate-400 mb-1">
                  <span>Learning Rate (η)</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">
                    {config.xgboostLearningRate}
                  </span>
                </div>
                <input
                  type="range"
                  min={0.02}
                  max={0.4}
                  step={0.02}
                  value={config.xgboostLearningRate}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      xgboostLearningRate: parseFloat(e.target.value),
                    })
                  }
                  className="w-full"
                />
              </div>
            </div>
          </div>

          <HybridModelWorkbench
            timeSeries={timeSeries}
            metrics={metrics}
            config={config}
            setConfig={setConfig}
            isDark={isDark}
          />
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-white dark:bg-[#111827] border-t border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
          <button
            type="button"
            onClick={() =>
              setConfig({
                ...DEFAULT_FORECAST_CONFIG,
                forecastMonths: config.forecastMonths,
              })
            }
            className="px-3.5 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Default Parameters</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl transition flex items-center gap-1.5 shadow-sm"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Apply &amp; Return to Studio</span>
          </button>
        </div>
      </div>
    </div>
  );
};
