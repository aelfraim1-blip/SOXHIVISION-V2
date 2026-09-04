import { filterSurveillanceData, runHybridForecast } from './src/services/hybridModelEngine';
import { generateDefaultSurveillanceData } from './src/services/dataEngine';
import { DashboardFilterState, HybridForecastConfig } from './src/types';

const records = generateDefaultSurveillanceData();
const filters: DashboardFilterState = {
    municipality: 'all',
    gender: 'all',
    ageGroup: 'all',
    transmissionMode: 'all',
    startYear: 1998,
    endYear: 2025,
    forecastHorizon: 12,
};
const filteredRecords = filterSurveillanceData(records, filters);

const config: HybridForecastConfig = {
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

const result = runHybridForecast(filteredRecords, config);
console.log(`MAPE: ${result.metrics.mape}% with R2: ${result.metrics.r2}`);
