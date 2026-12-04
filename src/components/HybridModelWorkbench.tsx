import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
} from 'recharts';
import { Sliders, CheckCircle2, Layers, Calendar } from 'lucide-react';
import { TimePointForecast, ModelMetrics, HybridForecastConfig } from '../types';
import { useAnimatedNumber } from '../services/useAnimatedNumber';

interface HybridModelWorkbenchProps {
  timeSeries: TimePointForecast[];
  metrics: ModelMetrics;
  config: HybridForecastConfig;
  setConfig: React.Dispatch<React.SetStateAction<HybridForecastConfig>>;
  isDark?: boolean;
}

export const HybridModelWorkbench: React.FC<HybridModelWorkbenchProps> = ({
  timeSeries,
  metrics,
  config,
  setConfig,
  isDark = false,
}) => {
  const [activeModelView, setActiveModelView] = useState<'ensemble' | 'all_models' | 'backtest'>(
    'all_models'
  );
  const [timeWindow, setTimeWindow] = useState<'recent' | '10yr' | 'full'>('recent');

  const handleWeightChange = (
    model: 'prophetWeight' | 'sarimaWeight' | 'xgboostWeight',
    val: number
  ) => {
    const remaining = 1 - val;
    const otherModels = (['prophetWeight', 'sarimaWeight', 'xgboostWeight'] as const).filter(
      (m) => m !== model
    );

    const currentOtherSum = config[otherModels[0]] + config[otherModels[1]];
    let newOther0 = remaining / 2;
    let newOther1 = remaining / 2;

    if (currentOtherSum > 0) {
      newOther0 = Number(((config[otherModels[0]] / currentOtherSum) * remaining).toFixed(2));
      newOther1 = Number((remaining - newOther0).toFixed(2));
    }

    setConfig({
      ...config,
      [model]: val,
      [otherModels[0]]: Math.max(0, newOther0),
      [otherModels[1]]: Math.max(0, newOther1),
    });
  };

  const firstForecastDate = timeSeries.find((t) => t.isForecast)?.date;

  const visibleSeries = useMemo(() => {
    if (timeWindow === 'recent') {
      return timeSeries.filter((t) => parseInt(t.date.substring(0, 4), 10) >= 2020);
    }
    if (timeWindow === '10yr') {
      return timeSeries.filter((t) => parseInt(t.date.substring(0, 4), 10) >= 2016);
    }
    return timeSeries;
  }, [timeSeries, timeWindow]);

  const animAccuracy = useAnimatedNumber(100 - metrics.mape);
  const animR2 = useAnimatedNumber(metrics.r2);
  const animRmse = useAnimatedNumber(metrics.rmse);

  const chartGridColor = isDark ? '#1E293B' : '#E2E8F0';
  const chartAxisStroke = isDark ? '#334155' : '#CBD5E1';
  const chartTickColor = isDark ? '#94A3B8' : '#64748B';
  const chartActualLineColor = isDark ? '#F8FAFC' : '#0F172A';
  const tooltipStyle = {
    backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
    borderRadius: '12px',
    border: isDark ? '1px solid #334155' : '1px solid #CBD5E1',
    color: isDark ? '#F8FAFC' : '#0F172A',
    fontSize: '12px',
    fontFamily: 'JetBrains Mono',
    boxShadow: isDark
      ? '0 12px 24px -4px rgba(0, 0, 0, 0.5)'
      : '0 12px 24px -4px rgba(15, 23, 42, 0.12)',
  };

  return (
    <div className="studio-card p-5 sm:p-6 space-y-6">
      {/* Top Header & View Switchers */}
      <div className="flex flex-col xl:flex-row items-start xl:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
            <span className="text-blue-600 dark:text-blue-400 font-bold">
              Hybrid Forecasting Engine
            </span>
            <span aria-hidden="true">·</span>
            <span>Prophet + SARIMA + XGBoost</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">95% Confidence Bounds</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Epidemiological Trajectory &amp; Ensemble Validation Lab
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Time Window Selector */}
          <div className="flex items-center bg-[#F4F3EE] dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-800">
            <span className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold px-2 flex items-center gap-1">
              <Calendar className="w-3 h-3 text-slate-500 dark:text-slate-400" />
              <span>Window:</span>
            </span>
            {(
              [
                { id: 'recent', label: '2020–Forecast' },
                { id: '10yr', label: '10-Yr View' },
                { id: 'full', label: 'Full (1998–2026)' },
              ] as const
            ).map((w) => (
              <button
                key={w.id}
                type="button"
                onClick={() => setTimeWindow(w.id)}
                className={`px-2.5 py-1.5 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${
                  timeWindow === w.id
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs border border-slate-200/80 dark:border-slate-700'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {w.label}
              </button>
            ))}
          </div>

          {/* Model Layer Mode */}
          <div className="flex items-center bg-[#F4F3EE] dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setActiveModelView('all_models')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${
                activeModelView === 'all_models'
                  ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              All Sub-Models + Hybrid
            </button>
            <button
              type="button"
              onClick={() => setActiveModelView('ensemble')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${
                activeModelView === 'ensemble'
                  ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Hybrid Focus Only
            </button>
            <button
              type="button"
              onClick={() => setActiveModelView('backtest')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${
                activeModelView === 'backtest'
                  ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Backtest Validation
            </button>
          </div>
        </div>
      </div>

      {/* Main Chart + Ensemble Weight Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 8 Cols: Time-Series Chart */}
        <div className="lg:col-span-8 flex flex-col justify-between studio-panel p-4 sm:p-5">
          <div className="h-[390px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={visibleSeries}
                margin={{ top: 12, right: 20, left: 0, bottom: 5 }}
              >
                <defs>
                  <linearGradient id="studioConfidenceFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#E11D48" stopOpacity={isDark ? 0.28 : 0.18} />
                    <stop offset="95%" stopColor="#E11D48" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={chartGridColor} vertical={false} />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11, fill: chartTickColor, fontFamily: 'JetBrains Mono' }}
                  tickMargin={10}
                  minTickGap={28}
                  stroke={chartAxisStroke}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: chartTickColor, fontFamily: 'JetBrains Mono' }}
                  stroke={chartAxisStroke}
                  label={{
                    value: 'Reported / Forecasted Cases',
                    angle: -90,
                    position: 'insideLeft',
                    style: { fontSize: 11, fill: chartTickColor },
                  }}
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  itemStyle={{ color: isDark ? '#F8FAFC' : '#0F172A', padding: '1px 0' }}
                />
                <Legend
                  wrapperStyle={{
                    fontSize: '12px',
                    paddingTop: '12px',
                    color: isDark ? '#CBD5E1' : '#334155',
                  }}
                />

                {firstForecastDate && (
                  <ReferenceLine
                    x={firstForecastDate}
                    stroke="#F43F5E"
                    strokeDasharray="4 4"
                    label={{
                      position: 'top',
                      value: 'Forecast Horizon Start',
                      fill: isDark ? '#FB7185' : '#E11D48',
                      fontSize: 11,
                      fontWeight: 700,
                    }}
                  />
                )}

                <Area
                  type="monotone"
                  dataKey="upperBound"
                  name="95% Confidence Bound"
                  stroke="none"
                  fill="url(#studioConfidenceFill)"
                  isAnimationActive={false}
                />

                <Line
                  type="monotone"
                  dataKey="historical"
                  name="Actual Surveillance Cases"
                  stroke={chartActualLineColor}
                  strokeWidth={2.4}
                  dot={{ r: 2, fill: chartActualLineColor }}
                  activeDot={{ r: 5 }}
                  isAnimationActive={false}
                />

                {activeModelView === 'all_models' && (
                  <>
                    <Line
                      type="monotone"
                      dataKey="prophet"
                      name="Prophet (Macro Trend)"
                      stroke="#3B82F6"
                      strokeWidth={1.6}
                      strokeDasharray="4 4"
                      dot={false}
                      isAnimationActive={false}
                    />
                    <Line
                      type="monotone"
                      dataKey="sarima"
                      name="SARIMA (Seasonality)"
                      stroke="#A855F7"
                      strokeWidth={1.6}
                      strokeDasharray="3 3"
                      dot={false}
                      isAnimationActive={false}
                    />
                    <Line
                      type="monotone"
                      dataKey="xgboost"
                      name="XGBoost (Non-Linear)"
                      stroke="#F59E0B"
                      strokeWidth={1.6}
                      strokeDasharray="2 2"
                      dot={false}
                      isAnimationActive={false}
                    />
                  </>
                )}

                <Line
                  type="monotone"
                  dataKey="hybrid"
                  name="Hybrid Ensemble Forecast"
                  stroke="#F43F5E"
                  strokeWidth={3}
                  dot={false}
                  activeDot={{
                    r: 6,
                    fill: '#F43F5E',
                    stroke: isDark ? '#0F172A' : '#FFFFFF',
                    strokeWidth: 2,
                  }}
                  isAnimationActive={false}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          {/* Bottom Validation Strip */}
          <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800 grid grid-cols-2 sm:grid-cols-5 gap-3 font-mono tabular-nums text-xs">
            <div className="bg-white dark:bg-[#111827] p-2.5 rounded-xl border border-slate-200 dark:border-slate-800">
              <span className="text-[10px] font-sans font-semibold text-slate-500 dark:text-slate-400 block">
                Ensemble Accuracy
              </span>
              <strong className="text-teal-700 dark:text-teal-400 text-sm">
                {animAccuracy.toFixed(1)}%
              </strong>
            </div>
            <div className="bg-white dark:bg-[#111827] p-2.5 rounded-xl border border-slate-200 dark:border-slate-800">
              <span className="text-[10px] font-sans font-semibold text-slate-500 dark:text-slate-400 block">
                Hybrid MAPE
              </span>
              <strong className="text-slate-900 dark:text-white text-sm">{metrics.mape}%</strong>
            </div>
            <div className="bg-white dark:bg-[#111827] p-2.5 rounded-xl border border-slate-200 dark:border-slate-800">
              <span className="text-[10px] font-sans font-semibold text-slate-500 dark:text-slate-400 block">
                Symmetric sMAPE
              </span>
              <strong className="text-slate-900 dark:text-white text-sm">{metrics.smape}%</strong>
            </div>
            <div className="bg-white dark:bg-[#111827] p-2.5 rounded-xl border border-slate-200 dark:border-slate-800">
              <span className="text-[10px] font-sans font-semibold text-slate-500 dark:text-slate-400 block">
                RMSE Error
              </span>
              <strong className="text-slate-900 dark:text-white text-sm">
                {animRmse.toFixed(2)}
              </strong>
            </div>
            <div className="bg-white dark:bg-[#111827] p-2.5 rounded-xl border border-slate-200 dark:border-slate-800">
              <span className="text-[10px] font-sans font-semibold text-slate-500 dark:text-slate-400 block">
                R² Variance Fit
              </span>
              <strong className="text-blue-700 dark:text-blue-400 text-sm">
                {animR2.toFixed(3)}
              </strong>
            </div>
          </div>
        </div>

        {/* Right 4 Cols: Ensemble Weighting & Architecture Controls */}
        <div className="lg:col-span-4 studio-panel p-5 flex flex-col justify-between space-y-5">
          <div>
            <div className="flex items-center justify-between mb-3 pb-3 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Sliders className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                <h4 className="font-extrabold text-slate-900 dark:text-white text-sm">
                  Ensemble Weight Allocation
                </h4>
              </div>
              <span className="text-[11px] font-mono font-bold text-slate-500 dark:text-slate-400">
                Sum = 100%
              </span>
            </div>

            {/* Stacked Proportion Bar */}
            <div className="w-full h-2.5 rounded-full overflow-hidden flex mb-4 bg-slate-200 dark:bg-slate-800">
              <div
                style={{ width: `${Math.round(config.prophetWeight * 100)}%` }}
                className="bg-blue-600 transition-all duration-200"
                title={`Prophet: ${Math.round(config.prophetWeight * 100)}%`}
              />
              <div
                style={{ width: `${Math.round(config.sarimaWeight * 100)}%` }}
                className="bg-purple-600 transition-all duration-200"
                title={`SARIMA: ${Math.round(config.sarimaWeight * 100)}%`}
              />
              <div
                style={{ width: `${Math.round(config.xgboostWeight * 100)}%` }}
                className="bg-amber-500 transition-all duration-200"
                title={`XGBoost: ${Math.round(config.xgboostWeight * 100)}%`}
              />
            </div>

            <div className="space-y-4">
              {/* Prophet Weight */}
              <div className="p-3 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800">
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="font-bold text-blue-700 dark:text-blue-400 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-blue-500" />
                    Prophet (Trend + Changepoints)
                  </span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                    {Math.round(config.prophetWeight * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="0.8"
                  step="0.05"
                  value={config.prophetWeight}
                  onChange={(e) => handleWeightChange('prophetWeight', parseFloat(e.target.value))}
                  className="w-full"
                />
                <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400 mt-1 font-mono tabular-nums">
                  <span>Piecewise logistic trend</span>
                  <span>Acc: {(100 - metrics.prophetMape).toFixed(1)}%</span>
                </div>
              </div>

              {/* SARIMA Weight */}
              <div className="p-3 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800">
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="font-bold text-purple-700 dark:text-purple-400 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-purple-500" />
                    SARIMA (1,1,1)(1,1,0)₁₂
                  </span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                    {Math.round(config.sarimaWeight * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="0.8"
                  step="0.05"
                  value={config.sarimaWeight}
                  onChange={(e) => handleWeightChange('sarimaWeight', parseFloat(e.target.value))}
                  className="w-full"
                />
                <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400 mt-1 font-mono tabular-nums">
                  <span>12-month cyclic memory</span>
                  <span>Acc: {(100 - metrics.sarimaMape).toFixed(1)}%</span>
                </div>
              </div>

              {/* XGBoost Weight */}
              <div className="p-3 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800">
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="font-bold text-amber-700 dark:text-amber-400 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-amber-500" />
                    XGBoost (Residual Trees)
                  </span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                    {Math.round(config.xgboostWeight * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="0.8"
                  step="0.05"
                  value={config.xgboostWeight}
                  onChange={(e) => handleWeightChange('xgboostWeight', parseFloat(e.target.value))}
                  className="w-full"
                />
                <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400 mt-1 font-mono tabular-nums">
                  <span>Lag-feature residual learner</span>
                  <span>Acc: {(100 - metrics.xgboostMape).toFixed(1)}%</span>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
            <div className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-400">
              <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
              <span>
                Hybrid weighting reduces single-model variance and improves out-of-sample stability
                across Region XII cohorts.
              </span>
            </div>

            <button
              type="button"
              onClick={() =>
                setConfig({
                  ...config,
                  prophetWeight: 0.4,
                  sarimaWeight: 0.35,
                  xgboostWeight: 0.25,
                })
              }
              className="w-full py-2 text-xs font-bold text-slate-700 dark:text-slate-200 bg-white dark:bg-[#111827] hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 transition flex items-center justify-center gap-1.5"
            >
              <Layers className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
              <span>Restore Optimal Weights (40 / 35 / 25)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
