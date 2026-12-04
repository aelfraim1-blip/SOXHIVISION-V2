import { TestingCenter } from './data/region12TestingCenters';

export type GenderType = 'Male' | 'Female' | 'Transgender/Non-Binary';

export type AgeGroupType = '0-14' | '15-24' | '25-34' | '35-49' | '50-64' | '65+';

export type TransmissionModeType =
  | 'Male to Male (MSM)'
  | 'Female to Female (WSW)'
  | 'Male to Female / Female to Male'
  | 'Mother to Child'
  | 'Blood / Injection Safety';

export type FourTierLevel = 'Low' | 'Moderate' | 'High' | 'Very High';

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

export interface JenksClassBreak {
  classIndex: 0 | 1 | 2 | 3;
  tier: FourTierLevel;
  min: number;
  max: number;
  count: number;
  color: string;
  description: string;
}

export interface JenksAnalysisResult {
  breaks: JenksClassBreak[];
  gvf: number; // Goodness of Variance Fit (0..1)
  metricMode: 'Forecasted' | 'Historical';
}

export interface RiskFactorWeights {
  caseVolumeWeight: number; // 0..100
  incidenceGrowthWeight: number; // 0..100
  testingAccessWeight: number; // 0..100
  mitigationPreparednessWeight: number; // 0..100
}

export type CoverageStatusType =
  | 'Full Treatment Hub Coverage'
  | 'Local Screening Facility'
  | 'Underserved / Referral Dependent';

export type RiskDivergenceType =
  | 'High Cases · Mitigated Risk'
  | 'Moderate Cases · Elevated Risk'
  | 'High Cases · Unmitigated Risk'
  | 'Aligned Low / Controlled';

export interface MunicipalityRiskProfile extends MunicipalityInfo {
  activeCases: number;
  jenksTier: FourTierLevel;
  jenksClassIndex: 0 | 1 | 2 | 3;
  jenksColor: string;
  netRiskTier: FourTierLevel;
  netRiskScore: number; // 0..100
  netRiskColor: string;
  burdenScore: number; // 0..100
  mitigationScore: number; // 0..100
  factors: {
    caseConcentrationScore: number; // 0..100
    incidencePer100k: number;
    incidenceScore: number; // 0..100
    growthRatePct: number;
    growthVelocityScore: number; // 0..100
    testingAccessibilityScore: number; // 0..100
    preparednessCapacityScore: number; // 0..100
    mitigationProgramScore: number; // 0..100
  };
  testingCoverage: {
    localCenterCount: number;
    localCenters: TestingCenter[];
    hasTreatmentHub: boolean;
    hasSocialHygieneClinic: boolean;
    nearestCenterName: string;
    nearestCenterDistanceKm: number;
    nearestCenterCoords: [number, number];
    nearestHubName: string;
    nearestHubDistanceKm: number;
    nearestHubCoords: [number, number];
    coverageStatus: CoverageStatusType;
    availableServiceCount: number;
  };
  divergenceType: RiskDivergenceType;
  transparentRationale: string;
  mitigationImpactSummary: string;
  recommendedAction: string;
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
  mae: number; // Mean Absolute Error
  smape: number; // Symmetric Mean Absolute Percentage Error
  r2: number; // R-squared score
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
  province?: string;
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
