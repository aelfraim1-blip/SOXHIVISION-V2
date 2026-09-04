export type GenderType = 'Male' | 'Female' | 'Transgender/Non-Binary';

export type AgeGroupType = '0-14' | '15-24' | '25-34' | '35-49' | '50-64' | '65+';

export type TransmissionModeType =
  | 'Male to Male (MSM)'
  | 'Female to Female (WSW)'
  | 'Male to Female / Female to Male'
  | 'Mother to Child'
  | 'Blood / Injection Safety';

export interface SurveillanceRecord {
  id: string;
  date: string; // YYYY-MM
  year: number;
  month: number;
  municipality: string;
  gender: GenderType;
  ageGroup: AgeGroupType;
  transmissionMode: TransmissionModeType;
  cases: number;
}

export interface MunicipalityInfo {
  id: string;
  name: string;
  region: string;
  province: string;
  lat: number;
  lng: number;
  population: number;
  riskLevel: 'High' | 'Moderate' | 'Low';
  historicalTotal: number;
  forecastedTotal: number;
}

export interface HybridForecastConfig {
  prophetWeight: number; // 0..1
  sarimaWeight: number; // 0..1
  xgboostWeight: number; // 0..1
  forecastMonths: number; // 6, 12, 18, 24
  seasonalityPeriod: number; // 12
  prophetFourierOrder: number; // 1..5
  sarimaARLag: number; // 1..3
  sarimaMALag: number; // 1..3
  xgboostLearningRate: number; // 0.01..0.5
  xgboostMaxDepth: number; // 2..6
}

export interface TimePointForecast {
  date: string;
  historical: number | null;
  prophet: number;
  sarima: number;
  xgboost: number;
  hybrid: number;
  lowerBound: number;
  upperBound: number;
  isForecast: boolean;
}

export interface ModelMetrics {
  mape: number; // Mean Absolute Percentage Error (%)
  rmse: number; // Root Mean Square Error
  mae: number;  // Mean Absolute Error
  smape: number; // Symmetric Mean Absolute Percentage Error
  r2: number;   // R-squared score
  prophetMape: number;
  sarimaMape: number;
  xgboostMape: number;
}

export interface DemographicBreakdownItem {
  name: string;
  historical: number;
  forecasted: number;
  percentageChange: number;
  color?: string;
}

export interface TransmissionMatrixCell {
  sourceGender: string;
  targetGender: string;
  mode: TransmissionModeType;
  historicalCases: number;
  forecastedCases: number;
  percentageOfTotal: number;
}

export interface DashboardFilterState {
  municipality: string;
  gender: string;
  ageGroup: string;
  transmissionMode: string;
  startYear: number;
  endYear: number;
  forecastHorizon: number;
}

export interface DriveSourceInfo {
  url: string;
  folderId: string;
  loadedAt: string;
  recordCount: number;
  status: 'default_dataset' | 'drive_connected' | 'custom_csv';
  fileName: string;
}

export interface AIAnalysisReport {
  summary: string;
  keyOutbreaks: string[];
  genderTransmissionInsights: string[];
  municipalityHotspots: string[];
  forecastRiskAlerts: string[];
  recommendations: string[];
}
