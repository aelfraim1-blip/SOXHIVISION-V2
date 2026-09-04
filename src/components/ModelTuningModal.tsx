import React, { useState } from 'react';
import {
  Sliders,
  X,
  Brain,
  RotateCcw,
  CheckCircle2,
  Sparkles,
  TrendingUp,
  Cpu,
  BarChart3,
  Layers,
  Settings2,
} from 'lucide-react';
import { TimePointForecast, ModelMetrics, HybridForecastConfig } from '../types';
import { HybridModelWorkbench } from './HybridModelWorkbench';

interface ModelTuningModalProps {
  isOpen: boolean;
  onClose: () => void;
  timeSeries: TimePointForecast[];
  metrics: ModelMetrics;
  config: HybridForecastConfig;
  setConfig: React.Dispatch<React.SetStateAction<HybridForecastConfig>>;
}

export const ModelTuningModal: React.FC<ModelTuningModalProps> = ({
  isOpen,
  onClose,
  timeSeries,
  metrics,
  config,
  setConfig,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'workbench' | 'hyperparams'>('workbench');
  const [saveSuccess, setSaveSuccess] = useState(false);

  if (!isOpen) return null;

  // Presets
  const applyPreset = (prophet: number, sarima: number, xgboost: number) => {
    setConfig((prev) => ({
      ...prev,
      prophetWeight: prophet,
      sarimaWeight: sarima,
      xgboostWeight: xgboost,
    }));
  };

  const handleResetDefaults = () => {
    setConfig({
      prophetWeight: 0.1,
      sarimaWeight: 0.4,
      xgboostWeight: 0.5,
      forecastMonths: 12,
      seasonalityPeriod: 12,
      prophetFourierOrder: 3,
      sarimaARLag: 1,
      sarimaMALag: 3,
      xgboostLearningRate: 0.2,
      xgboostMaxDepth: 2,
    });
  };

  const handleApplyAndClose = () => {
    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
      onClose();
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-[#0B0E14] border border-slate-800 rounded-2xl w-full max-w-6xl shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col">
        {/* Modal Top Header */}
        <div className="px-6 py-4 bg-[#111827] border-b border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-indigo-600/20 rounded-xl border border-indigo-500/30 text-indigo-400">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-extrabold text-white tracking-tight">
                  Hybrid Model Architecture & Tuning Workbench
                </h3>
                <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 rounded-full">
                  MAPE: {metrics.mape}%
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Fine-tune Prophet, SARIMA, and XGBoost ensemble weights and hyperparameters for municipal disease forecasting.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Tab Navigation & Quick Presets Bar */}
        <div className="px-6 py-3 bg-[#0F172A] border-b border-slate-800/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shrink-0">
          {/* Tabs */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveSubTab('workbench')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                activeSubTab === 'workbench'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'bg-slate-800/60 text-slate-400 hover:text-white'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Interactive Ensemble Visualizer</span>
            </button>

            <button
              onClick={() => setActiveSubTab('hyperparams')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                activeSubTab === 'hyperparams'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'bg-slate-800/60 text-slate-400 hover:text-white'
              }`}
            >
              <Settings2 className="w-3.5 h-3.5" />
              <span>Hyperparameter Tuning</span>
            </button>
          </div>

          {/* Presets */}
          <div className="flex items-center gap-1.5 flex-wrap text-xs">
            <span className="text-[11px] text-slate-400 font-medium">Quick Weight Presets:</span>
            <button
              onClick={() => applyPreset(0.35, 0.35, 0.3)}
              className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-[11px] font-semibold transition"
            >
              ⚖️ Balanced (35/35/30)
            </button>
            <button
              onClick={() => applyPreset(0.6, 0.2, 0.2)}
              className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 rounded-lg text-[11px] font-semibold transition"
            >
              📈 Prophet Heavy
            </button>
            <button
              onClick={() => applyPreset(0.2, 0.6, 0.2)}
              className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-purple-300 border border-slate-700 rounded-lg text-[11px] font-semibold transition"
            >
              🔄 SARIMA Heavy
            </button>
            <button
              onClick={() => applyPreset(0.2, 0.2, 0.6)}
              className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700 rounded-lg text-[11px] font-semibold transition"
            >
              ⚡ XGBoost Heavy
            </button>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {activeSubTab === 'workbench' ? (
            <HybridModelWorkbench
              timeSeries={timeSeries}
              metrics={metrics}
              config={config}
              setConfig={setConfig}
            />
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {/* Prophet Hyperparameters */}
                <div className="bg-[#111827] p-5 rounded-2xl border border-cyan-500/30 space-y-4 shadow-lg">
                  <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
                    <Brain className="w-5 h-5 text-cyan-400" />
                    <div>
                      <h4 className="font-bold text-sm text-white">Prophet Additive Model</h4>
                      <p className="text-[11px] text-slate-400">Trend & Macro Growth Decomposition</p>
                    </div>
                  </div>

                  <div className="space-y-3 text-xs">
                    <div>
                      <div className="flex justify-between text-slate-300 font-semibold mb-1">
                        <span>Fourier Order (Seasonality Smoothness)</span>
                        <span className="text-cyan-400 font-mono font-bold">{config.prophetFourierOrder}</span>
                      </div>
                      <input
                        type="range"
                        min="1"
                        max="8"
                        step="1"
                        value={config.prophetFourierOrder}
                        onChange={(e) =>
                          setConfig({ ...config, prophetFourierOrder: parseInt(e.target.value, 10) })
                        }
                        className="w-full accent-cyan-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                      />
                      <p className="text-[10px] text-slate-500 mt-1">Higher values capture complex seasonal harmonics.</p>
                    </div>

                    <div>
                      <div className="flex justify-between text-slate-300 font-semibold mb-1">
                        <span>Ensemble Weight Contribution</span>
                        <span className="text-cyan-400 font-mono font-bold">{Math.round(config.prophetWeight * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.05"
                        value={config.prophetWeight}
                        onChange={(e) =>
                          setConfig({ ...config, prophetWeight: parseFloat(e.target.value) })
                        }
                        className="w-full accent-cyan-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                      />
                    </div>
                  </div>
                </div>

                {/* SARIMA Hyperparameters */}
                <div className="bg-[#111827] p-5 rounded-2xl border border-purple-500/30 space-y-4 shadow-lg">
                  <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
                    <TrendingUp className="w-5 h-5 text-purple-400" />
                    <div>
                      <h4 className="font-bold text-sm text-white">SARIMA Seasonal Model</h4>
                      <p className="text-[11px] text-slate-400">Autoregressive (p,d,q)x(P,D,Q)₁₂</p>
                    </div>
                  </div>

                  <div className="space-y-3 text-xs">
                    <div>
                      <div className="flex justify-between text-slate-300 font-semibold mb-1">
                        <span>AR Order Lag (p)</span>
                        <span className="text-purple-400 font-mono font-bold">{config.sarimaARLag}</span>
                      </div>
                      <input
                        type="range"
                        min="1"
                        max="4"
                        step="1"
                        value={config.sarimaARLag}
                        onChange={(e) =>
                          setConfig({ ...config, sarimaARLag: parseInt(e.target.value, 10) })
                        }
                        className="w-full accent-purple-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                      />
                      <p className="text-[10px] text-slate-500 mt-1">Autoregressive term for historical autocorrelation.</p>
                    </div>

                    <div>
                      <div className="flex justify-between text-slate-300 font-semibold mb-1">
                        <span>MA Moving Average Lag (q)</span>
                        <span className="text-purple-400 font-mono font-bold">{config.sarimaMALag}</span>
                      </div>
                      <input
                        type="range"
                        min="1"
                        max="4"
                        step="1"
                        value={config.sarimaMALag}
                        onChange={(e) =>
                          setConfig({ ...config, sarimaMALag: parseInt(e.target.value, 10) })
                        }
                        className="w-full accent-purple-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between text-slate-300 font-semibold mb-1">
                        <span>Ensemble Weight Contribution</span>
                        <span className="text-purple-400 font-mono font-bold">{Math.round(config.sarimaWeight * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.05"
                        value={config.sarimaWeight}
                        onChange={(e) =>
                          setConfig({ ...config, sarimaWeight: parseFloat(e.target.value) })
                        }
                        className="w-full accent-purple-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                      />
                    </div>
                  </div>
                </div>

                {/* XGBoost Hyperparameters */}
                <div className="bg-[#111827] p-5 rounded-2xl border border-amber-500/30 space-y-4 shadow-lg">
                  <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
                    <Cpu className="w-5 h-5 text-amber-400" />
                    <div>
                      <h4 className="font-bold text-sm text-white">XGBoost Non-Linear Model</h4>
                      <p className="text-[11px] text-slate-400">Gradient Boosted Residual Trees</p>
                    </div>
                  </div>

                  <div className="space-y-3 text-xs">
                    <div>
                      <div className="flex justify-between text-slate-300 font-semibold mb-1">
                        <span>Learning Rate (Eta η)</span>
                        <span className="text-amber-400 font-mono font-bold">{config.xgboostLearningRate}</span>
                      </div>
                      <input
                        type="range"
                        min="0.01"
                        max="0.30"
                        step="0.01"
                        value={config.xgboostLearningRate}
                        onChange={(e) =>
                          setConfig({ ...config, xgboostLearningRate: parseFloat(e.target.value) })
                        }
                        className="w-full accent-amber-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                      />
                      <p className="text-[10px] text-slate-500 mt-1">Shrinkage step size used to prevent overfitting.</p>
                    </div>

                    <div>
                      <div className="flex justify-between text-slate-300 font-semibold mb-1">
                        <span>Max Tree Depth</span>
                        <span className="text-amber-400 font-mono font-bold">{config.xgboostMaxDepth}</span>
                      </div>
                      <input
                        type="range"
                        min="2"
                        max="6"
                        step="1"
                        value={config.xgboostMaxDepth}
                        onChange={(e) =>
                          setConfig({ ...config, xgboostMaxDepth: parseInt(e.target.value, 10) })
                        }
                        className="w-full accent-amber-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between text-slate-300 font-semibold mb-1">
                        <span>Ensemble Weight Contribution</span>
                        <span className="text-amber-400 font-mono font-bold">{Math.round(config.xgboostWeight * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.05"
                        value={config.xgboostWeight}
                        onChange={(e) =>
                          setConfig({ ...config, xgboostWeight: parseFloat(e.target.value) })
                        }
                        className="w-full accent-amber-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Bottom Footer Actions */}
        <div className="px-6 py-4 bg-[#111827] border-t border-slate-800 flex items-center justify-between shrink-0">
          <button
            onClick={handleResetDefaults}
            className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white bg-slate-800/80 hover:bg-slate-800 rounded-xl transition flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Default Config</span>
          </button>

          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white transition"
            >
              Cancel
            </button>

            <button
              onClick={handleApplyAndClose}
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl transition shadow-lg shadow-indigo-600/30 flex items-center gap-2"
            >
              {saveSuccess ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                  <span>Ensemble Parameters Saved!</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Apply & Save Tuning</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
