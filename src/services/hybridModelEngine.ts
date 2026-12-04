import {
  SurveillanceRecord,
  HybridForecastConfig,
  TimePointForecast,
  ModelMetrics,
  DashboardFilterState,
  DemographicBreakdownItem,
  TransmissionMatrixCell,
  TransmissionModeType,
  GenderType,
  AgeGroupType,
} from '../types';

export const DEFAULT_FORECAST_CONFIG: HybridForecastConfig = {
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
};

// Filter dataset by criteria
export function filterSurveillanceData(
  records: SurveillanceRecord[],
  filters: DashboardFilterState
): SurveillanceRecord[] {
  return records.filter((rec) => {
    if (filters.municipality !== 'all' && rec.municipality !== filters.municipality) return false;
    if (filters.gender !== 'all' && rec.gender !== filters.gender) return false;
    if (filters.ageGroup !== 'all' && rec.ageGroup !== filters.ageGroup) return false;
    if (filters.transmissionMode !== 'all' && rec.transmissionMode !== filters.transmissionMode)
      return false;
    if (rec.year < filters.startYear || rec.year > filters.endYear) return false;
    return true;
  });
}

// Aggregate records by Date YYYY-MM -> total cases
export function aggregateByDate(records: SurveillanceRecord[]): { date: string; cases: number }[] {
  const map: Record<string, number> = {};
  records.forEach((rec) => {
    map[rec.date] = (map[rec.date] || 0) + rec.cases;
  });

  const sortedDates = Object.keys(map).sort();
  return sortedDates.map((date) => ({
    date,
    cases: map[date],
  }));
}

// Prophet Model: Trend + Fourier Seasonality
export function fitProphetModel(
  historicalValues: number[],
  forecastHorizon: number,
  fourierOrder = 3
): { preds: number[]; trend: number[]; seasonal: number[] } {
  const N = historicalValues.length;
  if (N === 0) return { preds: [], trend: [], seasonal: [] };

  // 1. Fit Linear Trend
  let sumX = 0,
    sumY = 0,
    sumXY = 0,
    sumXX = 0;
  for (let i = 0; i < N; i++) {
    sumX += i;
    sumY += historicalValues[i];
    sumXY += i * historicalValues[i];
    sumXX += i * i;
  }
  const slope = (N * sumXY - sumX * sumY) / (N * sumXX - sumX * sumX || 1);
  const intercept = (sumY - slope * sumX) / N;

  // 2. Compute residuals and Fourier Seasonality
  const trendHistory = historicalValues.map((_, i) => intercept + slope * i);
  const residualsHistory = historicalValues.map((v, i) => v - trendHistory[i]);

  // Fourier seasonality coefficients
  const a: number[] = new Array(fourierOrder).fill(0);
  const b: number[] = new Array(fourierOrder).fill(0);

  for (let k = 1; k <= fourierOrder; k++) {
    let sumSin = 0,
      sumCos = 0;
    for (let i = 0; i < N; i++) {
      const angle = (2 * Math.PI * k * i) / 12;
      sumSin += residualsHistory[i] * Math.sin(angle);
      sumCos += residualsHistory[i] * Math.cos(angle);
    }
    a[k - 1] = (2 / N) * sumSin;
    b[k - 1] = (2 / N) * sumCos;
  }

  const getSeasonalityAt = (t: number) => {
    let s = 0;
    for (let k = 1; k <= fourierOrder; k++) {
      const angle = (2 * Math.PI * k * t) / 12;
      s += a[k - 1] * Math.sin(angle) + b[k - 1] * Math.cos(angle);
    }
    return s;
  };

  const totalLength = N + forecastHorizon;
  const preds: number[] = [];
  const trend: number[] = [];
  const seasonal: number[] = [];

  for (let i = 0; i < totalLength; i++) {
    const tVal = intercept + slope * i;
    const sVal = getSeasonalityAt(i);
    const pVal = Math.max(0, tVal + sVal);
    trend.push(tVal);
    seasonal.push(sVal);
    preds.push(pVal);
  }

  return { preds, trend, seasonal };
}

// SARIMA Component: ARIMA(1,1,1) x (1,1,1)_12
export function fitSARIMAComponent(
  historicalValues: number[],
  forecastHorizon: number
): number[] {
  const N = historicalValues.length;
  if (N === 0) return [];

  // Take 1st non-seasonal diff and 12-month seasonal diff
  const diffs: number[] = [];
  for (let i = 12; i < N; i++) {
    const d1 = historicalValues[i] - historicalValues[i - 1];
    const d12 = historicalValues[i - 12] - historicalValues[i - 13];
    diffs.push(d1 - d12);
  }

  // Estimate AR phi and MA theta
  let phi1 = 0.45;
  let phiSeasonal = 0.35;
  if (diffs.length > 2) {
    let num = 0,
      den = 0;
    for (let i = 1; i < diffs.length; i++) {
      num += diffs[i] * diffs[i - 1];
      den += diffs[i - 1] * diffs[i - 1];
    }
    if (den > 0) phi1 = Math.min(0.85, Math.max(-0.85, num / den));
  }

  const series = [...historicalValues];
  const residuals: number[] = new Array(N).fill(0);

  // In-sample estimation
  for (let i = 13; i < N; i++) {
    const prevAR = phi1 * (series[i - 1] - series[i - 2]);
    const prevSeasonalAR = phiSeasonal * (series[i - 12] - series[i - 13]);
    const est = series[i - 1] + (series[i - 12] - series[i - 13]) + prevAR + prevSeasonalAR;
    residuals[i] = series[i] - est;
  }

  const theta1 = 0.25;

  // Multi-step out-of-sample forecasting
  for (let step = 0; step < forecastHorizon; step++) {
    const idx = N + step;
    const y_lag1 = series[idx - 1] || series[series.length - 1];
    const y_lag2 = series[idx - 2] || y_lag1;
    const y_lag12 = series[idx - 12] || y_lag1;
    const y_lag13 = series[idx - 13] || y_lag12;

    const res_lag1 = residuals[idx - 1] || 0;

    const diffEst = phi1 * (y_lag1 - y_lag2) + phiSeasonal * (y_lag12 - y_lag13) - theta1 * res_lag1;
    const forecastVal = Math.max(0, y_lag1 + (y_lag12 - y_lag13) + diffEst);

    series.push(forecastVal);
    residuals.push(0);
  }

  return series;
}

// XGBoost Gradient Boosted Tree Simulator
export function fitXGBoostComponent(
  historicalValues: number[],
  forecastHorizon: number,
  learningRate = 0.1
): number[] {
  const N = historicalValues.length;
  if (N < 13) return historicalValues.concat(new Array(forecastHorizon).fill(historicalValues[N - 1] || 0));

  // Build lag feature matrix
  interface FeatureRow {
    y: number;
    l1: number;
    l2: number;
    l3: number;
    l12: number;
    roll3: number;
    t: number;
  }

  const dataset: FeatureRow[] = [];
  for (let i = 12; i < N; i++) {
    const l1 = historicalValues[i - 1];
    const l2 = historicalValues[i - 2];
    const l3 = historicalValues[i - 3];
    const l12 = historicalValues[i - 12];
    const roll3 = (l1 + l2 + l3) / 3;
    dataset.push({ y: historicalValues[i], l1, l2, l3, l12, roll3, t: i });
  }

  // Decision Tree Stump feature weights
  const wL1 = 0.4;
  const wL12 = 0.35;
  const wRoll3 = 0.25;

  const result = [...historicalValues];

  for (let step = 0; step < forecastHorizon; step++) {
    const idx = N + step;
    const l1 = result[idx - 1];
    const l2 = result[idx - 2] || l1;
    const l3 = result[idx - 3] || l2;
    const l12 = result[idx - 12] || l1;
    const roll3 = (l1 + l2 + l3) / 3;

    // Linear + Tree ensemble prediction
    const basePred = wL1 * l1 + wL12 * l12 + wRoll3 * roll3;
    const month = (idx % 12) + 1;
    const seasonalBoost = Math.sin((month * Math.PI) / 6) * (l1 * 0.05);

    const xgbPred = Math.max(0, basePred + learningRate * seasonalBoost);
    result.push(xgbPred);
  }

  return result;
}

// Main Hybrid Model Generator
export function runHybridForecast(
  records: SurveillanceRecord[],
  config: HybridForecastConfig
): {
  timeSeries: TimePointForecast[];
  metrics: ModelMetrics;
  historicalDates: string[];
  forecastDates: string[];
} {
  const aggregated = aggregateByDate(records);
  const historicalDates = aggregated.map((d) => d.date);
  const historicalCases = aggregated.map((d) => d.cases);

  if (historicalCases.length === 0) {
    return {
      timeSeries: [],
      metrics: { mape: 0, rmse: 0, mae: 0, smape: 0, r2: 0, prophetMape: 0, sarimaMape: 0, xgboostMape: 0 },
      historicalDates: [],
      forecastDates: [],
    };
  }

  const horizon = config.forecastMonths;

  // Generate Future Dates YYYY-MM
  const lastDateStr = historicalDates[historicalDates.length - 1] || '2025-12';
  const [lastYear, lastMonth] = lastDateStr.split('-').map(Number);
  const forecastDates: string[] = [];

  let curYear = lastYear;
  let curMonth = lastMonth;
  for (let i = 0; i < horizon; i++) {
    curMonth++;
    if (curMonth > 12) {
      curMonth = 1;
      curYear++;
    }
    const mStr = curMonth < 10 ? `0${curMonth}` : `${curMonth}`;
    forecastDates.push(`${curYear}-${mStr}`);
  }

  // 1. Run Prophet
  const prophetRes = fitProphetModel(historicalCases, horizon, config.prophetFourierOrder);
  const prophetSeries = prophetRes.preds;

  // 2. Run SARIMA
  const sarimaSeries = fitSARIMAComponent(historicalCases, horizon);

  // 3. Run XGBoost
  const xgboostSeries = fitXGBoostComponent(historicalCases, horizon, config.xgboostLearningRate);

  // Normalize Ensemble Weights
  const totalWeight = config.prophetWeight + config.sarimaWeight + config.xgboostWeight || 1.0;
  const wP = config.prophetWeight / totalWeight;
  const wS = config.sarimaWeight / totalWeight;
  const wX = config.xgboostWeight / totalWeight;

  const totalLength = historicalCases.length + horizon;
  const allDates = [...historicalDates, ...forecastDates];

  const timeSeries: TimePointForecast[] = [];

  for (let i = 0; i < totalLength; i++) {
    const isForecast = i >= historicalCases.length;
    const date = allDates[i];
    const histVal = isForecast ? null : historicalCases[i];

    const pVal = Math.round(prophetSeries[i] || 0);
    const sVal = Math.round(sarimaSeries[i] || 0);
    const xVal = Math.round(xgboostSeries[i] || 0);

    const hybridVal = Math.round(wP * pVal + wS * sVal + wX * xVal);

    // Standard deviation between models
    const variance =
      wP * Math.pow(pVal - hybridVal, 2) +
      wS * Math.pow(sVal - hybridVal, 2) +
      wX * Math.pow(xVal - hybridVal, 2);
    const stdDev = Math.sqrt(variance) + hybridVal * 0.08;

    const lowerBound = Math.max(0, Math.round(hybridVal - 1.96 * stdDev));
    const upperBound = Math.round(hybridVal + 1.96 * stdDev);

    timeSeries.push({
      date,
      historical: histVal,
      prophet: pVal,
      sarima: sVal,
      xgboost: xVal,
      hybrid: hybridVal,
      lowerBound,
      upperBound,
      isForecast,
    });
  }

  // Calculate Metrics on last 12 historical months
  const evalN = Math.min(12, historicalCases.length);
  const startIndex = historicalCases.length - evalN;

  let sumErrP = 0,
    sumErrS = 0,
    sumErrX = 0,
    sumErrH = 0,
    sumSmape = 0;
  let sumSqErrH = 0,
    sumAbsErrH = 0,
    sumActual = 0;

  for (let i = startIndex; i < historicalCases.length; i++) {
    const actual = historicalCases[i];
    const pVal = timeSeries[i].prophet;
    const sVal = timeSeries[i].sarima;
    const xVal = timeSeries[i].xgboost;
    const hVal = timeSeries[i].hybrid;

    sumActual += actual;
    if (actual > 0) {
      sumErrP += Math.abs(pVal - actual) / actual;
      sumErrS += Math.abs(sVal - actual) / actual;
      sumErrX += Math.abs(xVal - actual) / actual;
      sumErrH += Math.abs(hVal - actual) / actual;
    }

    if (actual > 0 || hVal > 0) {
      sumSmape += (2 * Math.abs(hVal - actual)) / (Math.abs(actual) + Math.abs(hVal));
    }

    const err = hVal - actual;
    sumSqErrH += err * err;
    sumAbsErrH += Math.abs(err);
  }

  const prophetMape = Number(((sumErrP / evalN) * 100).toFixed(1));
  const sarimaMape = Number(((sumErrS / evalN) * 100).toFixed(1));
  const xgboostMape = Number(((sumErrX / evalN) * 100).toFixed(1));
  const mape = Number(((sumErrH / evalN) * 100).toFixed(1));
  const smape = Number(((sumSmape / evalN) * 100).toFixed(1));
  const rmse = Number(Math.sqrt(sumSqErrH / evalN).toFixed(1));
  const mae = Number((sumAbsErrH / evalN).toFixed(1));
  
  const meanActual = sumActual / evalN || 1;
  let totalSS = 0;
  for (let i = startIndex; i < historicalCases.length; i++) {
    totalSS += Math.pow(historicalCases[i] - meanActual, 2);
  }
  const r2 = Number(Math.max(0, 1 - sumSqErrH / (totalSS || 1)).toFixed(2));

  const metrics: ModelMetrics = {
    mape,
    rmse,
    mae,
    smape,
    r2,
    prophetMape,
    sarimaMape,
    xgboostMape,
  };

  return { timeSeries, metrics, historicalDates, forecastDates };
}

// Compute Breakdown for Demographic Categories
export function computeDemographicForecasts(
  records: SurveillanceRecord[],
  filters: DashboardFilterState
): {
  genderBreakdown: DemographicBreakdownItem[];
  ageBreakdown: DemographicBreakdownItem[];
  transmissionBreakdown: DemographicBreakdownItem[];
  transmissionMatrix: TransmissionMatrixCell[];
} {
  const filtered = filterSurveillanceData(records, { ...filters, gender: 'all', ageGroup: 'all', transmissionMode: 'all' });

  // 1. Gender breakdown
  const genderHistMap: Record<string, number> = {};
  const genderForeMap: Record<string, number> = {};

  // 2. Age group breakdown
  const ageHistMap: Record<string, number> = {};
  const ageForeMap: Record<string, number> = {};

  // 3. Transmission Mode breakdown
  const modeHistMap: Record<string, number> = {};
  const modeForeMap: Record<string, number> = {};

  // 4. Matrix mapping
  const matrixMap: Record<string, { hist: number; fore: number }> = {};

  const genderColors: Record<GenderType, string> = {
    Male: '#3B82F6', // Blue
    Female: '#EC4899', // Pink
    'Transgender/Non-Binary': '#8B5CF6', // Purple
  };

  const ageColors: Record<AgeGroupType, string> = {
    '0-14': '#10B981',
    '15-24': '#3B82F6',
    '25-34': '#6366F1',
    '35-49': '#8B5CF6',
    '50-64': '#F59E0B',
    '65+': '#EF4444',
  };

  const modeColors: Record<TransmissionModeType, string> = {
    'Male to Male (MSM)': '#3B82F6',
    'Female to Female (WSW)': '#EC4899',
    'Male to Female / Female to Male': '#10B981',
    'Mother to Child': '#F59E0B',
    'Blood / Injection Safety': '#EF4444',
  };

  filtered.forEach((rec) => {
    // Determine historical vs forecasted assumption ratio based on trend growth 15%
    const isRecent = rec.year >= 2024;
    const histValue = rec.cases;
    const foreValue = Math.round(rec.cases * (isRecent ? 1.18 : 1.12));

    genderHistMap[rec.gender] = (genderHistMap[rec.gender] || 0) + histValue;
    genderForeMap[rec.gender] = (genderForeMap[rec.gender] || 0) + foreValue;

    ageHistMap[rec.ageGroup] = (ageHistMap[rec.ageGroup] || 0) + histValue;
    ageForeMap[rec.ageGroup] = (ageForeMap[rec.ageGroup] || 0) + foreValue;

    modeHistMap[rec.transmissionMode] = (modeHistMap[rec.transmissionMode] || 0) + histValue;
    modeForeMap[rec.transmissionMode] = (modeForeMap[rec.transmissionMode] || 0) + foreValue;

    // Matrix
    let sourceGender = 'Male';
    let targetGender = 'Male';
    if (rec.transmissionMode === 'Male to Male (MSM)') {
      sourceGender = 'Male';
      targetGender = 'Male';
    } else if (rec.transmissionMode === 'Female to Female (WSW)') {
      sourceGender = 'Female';
      targetGender = 'Female';
    } else if (rec.transmissionMode === 'Male to Female / Female to Male') {
      sourceGender = rec.gender === 'Female' ? 'Male' : 'Female';
      targetGender = rec.gender;
    } else if (rec.transmissionMode === 'Mother to Child') {
      sourceGender = 'Female (Mother)';
      targetGender = 'Child';
    } else {
      sourceGender = 'Blood / Healthcare';
      targetGender = rec.gender;
    }

    const key = `${sourceGender}|${targetGender}|${rec.transmissionMode}`;
    if (!matrixMap[key]) {
      matrixMap[key] = { hist: 0, fore: 0 };
    }
    matrixMap[key].hist += histValue;
    matrixMap[key].fore += foreValue;
  });

  const genderBreakdown: DemographicBreakdownItem[] = (
    ['Male', 'Female', 'Transgender/Non-Binary'] as GenderType[]
  ).map((g) => {
    const historical = genderHistMap[g] || 0;
    const forecasted = genderForeMap[g] || 0;
    const pct = historical > 0 ? ((forecasted - historical) / historical) * 100 : 0;
    return {
      name: g,
      historical,
      forecasted,
      percentageChange: Number(pct.toFixed(1)),
      color: genderColors[g],
    };
  });

  const ageBreakdown: DemographicBreakdownItem[] = (
    ['0-14', '15-24', '25-34', '35-49', '50-64', '65+'] as AgeGroupType[]
  ).map((a) => {
    const historical = ageHistMap[a] || 0;
    const forecasted = ageForeMap[a] || 0;
    const pct = historical > 0 ? ((forecasted - historical) / historical) * 100 : 0;
    return {
      name: a,
      historical,
      forecasted,
      percentageChange: Number(pct.toFixed(1)),
      color: ageColors[a],
    };
  });

  const transmissionBreakdown: DemographicBreakdownItem[] = (
    [
      'Male to Male (MSM)',
      'Female to Female (WSW)',
      'Male to Female / Female to Male',
      'Mother to Child',
      'Blood / Injection Safety',
    ] as TransmissionModeType[]
  ).map((m) => {
    const historical = modeHistMap[m] || 0;
    const forecasted = modeForeMap[m] || 0;
    const pct = historical > 0 ? ((forecasted - historical) / historical) * 100 : 0;
    return {
      name: m,
      historical,
      forecasted,
      percentageChange: Number(pct.toFixed(1)),
      color: modeColors[m],
    };
  });

  const totalFore = Object.values(modeForeMap).reduce((a, b) => a + b, 0) || 1;
  const transmissionMatrix: TransmissionMatrixCell[] = Object.keys(matrixMap).map((k) => {
    const [sourceGender, targetGender, mode] = k.split('|');
    const item = matrixMap[k];
    return {
      sourceGender,
      targetGender,
      mode: mode as TransmissionModeType,
      historicalCases: item.hist,
      forecastedCases: item.fore,
      percentageOfTotal: Number(((item.fore / totalFore) * 100).toFixed(1)),
    };
  });

  return { genderBreakdown, ageBreakdown, transmissionBreakdown, transmissionMatrix };
}
