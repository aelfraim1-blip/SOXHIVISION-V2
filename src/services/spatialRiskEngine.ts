import {
  MunicipalityInfo,
  FourTierLevel,
  JenksClassBreak,
  JenksAnalysisResult,
  RiskFactorWeights,
  MunicipalityRiskProfile,
  CoverageStatusType,
  RiskDivergenceType,
} from '../types';
import { REGION_12_TESTING_CENTERS, TestingCenter } from '../data/region12TestingCenters';

export const DEFAULT_RISK_WEIGHTS: RiskFactorWeights = {
  caseVolumeWeight: 45,
  incidenceGrowthWeight: 55,
  testingAccessWeight: 60,
  mitigationPreparednessWeight: 65,
};

export const TIER_COLORS: Record<FourTierLevel, string> = {
  'Low': '#10B981',       // Emerald
  'Moderate': '#0EA5E9',  // Sky Cyan
  'High': '#F59E0B',      // Amber
  'Very High': '#E11D48', // Crimson
};

const TIER_ORDER: FourTierLevel[] = ['Low', 'Moderate', 'High', 'Very High'];

const TIER_DESCRIPTIONS: Record<FourTierLevel, string> = {
  'Low': 'Baseline surveillance cluster with low relative case concentration',
  'Moderate': 'Intermediate cluster with emerging localized transmission',
  'High': 'Major regional transmission cluster requiring active surveillance',
  'Very High': 'Primary regional epidemic hotspot with highest case concentration',
};

/**
 * Normalize municipality names to match between surveillance records and testing center directory
 */
export function normalizeMuniKey(name: string): string {
  return name
    .toLowerCase()
    .replace(/\bcity\b/g, '')
    .replace(/['’.\-_]/g, '')
    .replace(/ñ/g, 'n')
    .replace(/\bsto\b/g, 'santo')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Haversine geodesic distance in kilometers between two lat/lng coordinates
 */
export function calculateHaversineKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

/**
 * Fisher-Jenks Natural Breaks Optimization Algorithm (k = 4 classes)
 * Minimizes within-class variance (SDCM) and maximizes between-class variance.
 */
export function computeJenksNaturalBreaks(
  values: number[],
  metricMode: 'Forecasted' | 'Historical' = 'Forecasted'
): {
  analysis: JenksAnalysisResult;
  classifyValue: (val: number) => { tier: FourTierLevel; classIndex: 0 | 1 | 2 | 3; color: string };
} {
  const k = 4;
  const sorted = [...values].sort((a, b) => a - b);
  const n = sorted.length;

  if (n === 0) {
    const emptyBreaks: JenksClassBreak[] = TIER_ORDER.map((tier, idx) => ({
      classIndex: idx as 0 | 1 | 2 | 3,
      tier,
      min: 0,
      max: 0,
      count: 0,
      color: TIER_COLORS[tier],
      description: TIER_DESCRIPTIONS[tier],
    }));
    return {
      analysis: { breaks: emptyBreaks, gvf: 1, metricMode },
      classifyValue: () => ({ tier: 'Low', classIndex: 0, color: TIER_COLORS['Low'] }),
    };
  }

  // Dynamic programming matrices for Fisher-Jenks (1-indexed for algorithm clarity)
  const lowerClassLimits: number[][] = Array.from({ length: n + 1 }, () =>
    new Array(k + 1).fill(0)
  );
  const varianceCombinations: number[][] = Array.from({ length: n + 1 }, () =>
    new Array(k + 1).fill(Infinity)
  );

  for (let i = 1; i <= k; i++) {
    lowerClassLimits[1][i] = 1;
    varianceCombinations[1][i] = 0;
  }

  for (let i = 1; i <= n; i++) {
    let s1 = 0;
    let s2 = 0;
    let w = 0;
    for (let m = 1; m <= i; m++) {
      const lowerClassLimit = i - m + 1;
      const val = sorted[lowerClassLimit - 1];
      w += 1;
      s1 += val;
      s2 += val * val;
      const variance = s2 - (s1 * s1) / w;

      if (lowerClassLimit === 1) {
        for (let j = 1; j <= k; j++) {
          if (j === 1) {
            varianceCombinations[i][1] = variance;
            lowerClassLimits[i][1] = 1;
          }
        }
      } else {
        for (let j = 2; j <= k; j++) {
          const candidateVariance = variance + varianceCombinations[lowerClassLimit - 1][j - 1];
          if (varianceCombinations[i][j] >= candidateVariance) {
            lowerClassLimits[i][j] = lowerClassLimit;
            varianceCombinations[i][j] = candidateVariance;
          }
        }
      }
    }
  }

  // Extract class break upper bounds
  const classUpperBounds: number[] = new Array(k).fill(0);
  const classLowerBounds: number[] = new Array(k).fill(0);

  let kTemp = n;
  for (let j = k; j >= 1; j--) {
    const lowerIdx = Math.max(1, lowerClassLimits[kTemp][j]);
    classUpperBounds[j - 1] = sorted[kTemp - 1];
    classLowerBounds[j - 1] = sorted[lowerIdx - 1];
    kTemp = Math.max(1, lowerIdx - 1);
  }
  classLowerBounds[0] = sorted[0];
  classUpperBounds[k - 1] = sorted[n - 1];

  // Ensure monotonic non-overlapping thresholds
  for (let j = 1; j < k; j++) {
    if (classUpperBounds[j] < classUpperBounds[j - 1]) {
      classUpperBounds[j] = classUpperBounds[j - 1];
    }
  }

  // Compute Goodness of Variance Fit (GVF = (SDAM - SDCM) / SDAM)
  const meanAll = sorted.reduce((acc, v) => acc + v, 0) / n;
  const sdam = sorted.reduce((acc, v) => acc + (v - meanAll) * (v - meanAll), 0);
  const sdcm = varianceCombinations[n][k];
  const gvf = sdam > 0 ? Math.max(0, Math.min(1, (sdam - sdcm) / sdam)) : 1;

  const classifyValue = (val: number): { tier: FourTierLevel; classIndex: 0 | 1 | 2 | 3; color: string } => {
    let idx: 0 | 1 | 2 | 3 = 0;
    if (val <= classUpperBounds[0]) idx = 0;
    else if (val <= classUpperBounds[1]) idx = 1;
    else if (val <= classUpperBounds[2]) idx = 2;
    else idx = 3;

    const tier = TIER_ORDER[idx];
    return { tier, classIndex: idx, color: TIER_COLORS[tier] };
  };

  // Build break metadata with counts
  const breaks: JenksClassBreak[] = TIER_ORDER.map((tier, idx) => {
    const classIndex = idx as 0 | 1 | 2 | 3;
    const matched = sorted.filter((v) => classifyValue(v).classIndex === classIndex);
    const minVal = matched.length > 0 ? matched[0] : (idx === 0 ? sorted[0] : classUpperBounds[idx - 1] + 1);
    const maxVal = matched.length > 0 ? matched[matched.length - 1] : classUpperBounds[idx];
    return {
      classIndex,
      tier,
      min: minVal,
      max: maxVal,
      count: matched.length,
      color: TIER_COLORS[tier],
      description: TIER_DESCRIPTIONS[tier],
    };
  });

  return {
    analysis: {
      breaks,
      gvf: Math.round(gvf * 1000) / 1000,
      metricMode,
    },
    classifyValue,
  };
}

/**
 * Evaluate multi-factor risk profiles across all Region XII municipalities,
 * integrating Jenks Natural Breaks, As-Is Testing Center coverage, and mitigation capacity.
 */
export function evaluateSpatialRiskProfiles(
  municipalities: MunicipalityInfo[],
  weights: RiskFactorWeights = DEFAULT_RISK_WEIGHTS,
  metricMode: 'Forecasted' | 'Historical' = 'Forecasted',
  forecastHorizonMonths: number = 12
): {
  profiles: MunicipalityRiskProfile[];
  jenks: JenksAnalysisResult;
  summaryStats: {
    veryHighHotspotCount: number;
    veryHighNetRiskCount: number;
    mitigatedHighCaseCount: number;
    underservedHighRiskCount: number;
    underservedTotalCount: number;
    averageMitigationScore: number;
  };
} {
  // 1. Extract active case values and run Fisher-Jenks Natural Breaks (k = 4)
  const caseValues = municipalities.map((m) =>
    metricMode === 'Forecasted' ? m.forecastedTotal : m.historicalTotal
  );
  const { analysis: jenks, classifyValue } = computeJenksNaturalBreaks(caseValues, metricMode);

  // 2. Identify all treatment hubs in Region XII for geodesic hub referral calculation
  const treatmentHubs = REGION_12_TESTING_CENTERS.filter((c) =>
    c.type.includes('Treatment Hub')
  );

  // 3. Precompute global statistical bounds for normalization
  const maxCases = Math.max(...caseValues, 1);

  const incidences = municipalities.map((m) => {
    const activeCases = metricMode === 'Forecasted' ? m.forecastedTotal : m.historicalTotal;
    return ((activeCases || 0) / Math.max(m.population, 1000)) * 100000;
  });
  const maxIncidence = Math.max(...incidences, 1);

  // Annualized growth rate comparison: forecasted horizon annualized vs historical 27-yr baseline
  const growthRates = municipalities.map((m) => {
    const annualHistoricalAvg = Math.max(m.historicalTotal / 28, 1);
    const annualizedForecast = m.forecastedTotal * (12 / Math.max(forecastHorizonMonths, 1));
    return ((annualizedForecast - annualHistoricalAvg) / annualHistoricalAvg) * 100;
  });
  const minGrowth = Math.min(...growthRates, 0);
  const maxGrowth = Math.max(...growthRates, 25);

  // 4. Evaluate each municipality
  const profiles: MunicipalityRiskProfile[] = municipalities.map((muni, idx) => {
    const activeCases = metricMode === 'Forecasted' ? muni.forecastedTotal : muni.historicalTotal;
    const jenksClassification = classifyValue(activeCases);

    // Match local testing centers in this municipality
    const muniNorm = normalizeMuniKey(muni.name);
    const localCenters = REGION_12_TESTING_CENTERS.filter(
      (c) => normalizeMuniKey(c.municipality) === muniNorm
    );

    const hasTreatmentHub = localCenters.some((c) => c.type.includes('Treatment Hub'));
    const hasSocialHygieneClinic = localCenters.some((c) => c.type.includes('Social Hygiene'));

    // Find nearest testing facility (any type)
    let nearestCenter = REGION_12_TESTING_CENTERS[0];
    let nearestCenterDist = Infinity;
    REGION_12_TESTING_CENTERS.forEach((center) => {
      const dist =
        normalizeMuniKey(center.municipality) === muniNorm
          ? 0
          : calculateHaversineKm(muni.lat, muni.lng, center.lat, center.lng);
      if (dist < nearestCenterDist) {
        nearestCenterDist = dist;
        nearestCenter = center;
      }
    });

    // Find nearest full ART Treatment Hub
    let nearestHub = treatmentHubs[0] || REGION_12_TESTING_CENTERS[0];
    let nearestHubDist = Infinity;
    treatmentHubs.forEach((hub) => {
      const dist =
        normalizeMuniKey(hub.municipality) === muniNorm
          ? 0
          : calculateHaversineKm(muni.lat, muni.lng, hub.lat, hub.lng);
      if (dist < nearestHubDist) {
        nearestHubDist = dist;
        nearestHub = hub;
      }
    });

    // Determine Coverage Status
    let coverageStatus: CoverageStatusType = 'Underserved / Referral Dependent';
    if (hasTreatmentHub || hasSocialHygieneClinic) {
      coverageStatus = 'Full Treatment Hub Coverage';
    } else if (localCenters.length > 0) {
      coverageStatus = 'Local Screening Facility';
    }

    // Collect distinct services offered locally
    const uniqueLocalServices = new Set<string>();
    localCenters.forEach((c) => c.services.forEach((s) => uniqueLocalServices.add(s)));
    const allLocalServiceText = Array.from(uniqueLocalServices).join(' ').toLowerCase();

    // --- FACTOR 1: Case Concentration Score (0..100) ---
    // Non-linear square-root scaling prevents a single megacity from zeroing out mid-sized cities
    const caseRatio = activeCases / maxCases;
    const caseConcentrationScore = Math.round(Math.min(100, Math.pow(caseRatio, 0.72) * 96));

    // --- FACTOR 2: Incidence & Concentration Score (0..100) ---
    const incidencePer100k = Math.round(incidences[idx] * 10) / 10;
    const incidenceRatio = incidences[idx] / maxIncidence;
    const incidenceScore = Math.round(Math.min(100, Math.pow(incidenceRatio, 0.75) * 92));

    // --- FACTOR 3: Growth Velocity Score (0..100) ---
    const growthRatePct = Math.round(growthRates[idx] * 10) / 10;
    const normalizedGrowth =
      maxGrowth > minGrowth ? (growthRatePct - minGrowth) / (maxGrowth - minGrowth) : 0.5;
    const growthVelocityScore = Math.round(Math.max(15, Math.min(98, normalizedGrowth * 90 + 10)));

    // --- FACTOR 4: Testing Center Accessibility Score (0..100, higher = better access) ---
    // Local facility availability + distance decay to nearest center and ART hub
    const localPresencePts =
      localCenters.length >= 2 ? 48 : localCenters.length === 1 ? 30 : 0;
    const centerProximityPts = Math.max(0, 24 * (1 - Math.min(nearestCenterDist, 45) / 45));
    const hubProximityPts = Math.max(0, 28 * (1 - Math.min(nearestHubDist, 75) / 75));
    const testingAccessibilityScore = Math.round(
      Math.min(100, localPresencePts + centerProximityPts + hubProximityPts)
    );

    // --- FACTOR 5: Preparedness & Response Capacity Score (0..100, higher = stronger capacity) ---
    let preparednessCapacityScore = 16; // baseline provincial emergency referral
    if (hasTreatmentHub) preparednessCapacityScore += 52;
    if (hasSocialHygieneClinic) preparednessCapacityScore += 22;
    if (!hasTreatmentHub && !hasSocialHygieneClinic && localCenters.length > 0) {
      preparednessCapacityScore += 28; // Local RHU Screening Desk
    }
    if (/24\/7|emergency|genexpert|cd4/i.test(allLocalServiceText)) {
      preparednessCapacityScore += 14;
    }
    if (nearestHubDist <= 18 && !hasTreatmentHub) {
      preparednessCapacityScore += 14; // Fast ambulance/commuter corridor to hub
    }
    preparednessCapacityScore = Math.min(98, Math.round(preparednessCapacityScore));

    // --- FACTOR 6: Existing Mitigation Measures Score (0..100, higher = stronger mitigation) ---
    let mitigationProgramScore = 18;
    if (localCenters.length > 0) mitigationProgramScore += 24;
    if (/prep|pep|antiretroviral|art/i.test(allLocalServiceText)) mitigationProgramScore += 26;
    if (/self-kit|self-test|condom|cbs|peer|youth/i.test(allLocalServiceText)) {
      mitigationProgramScore += 20;
    }
    if (localCenters.some((c) => c.walkInAccepted && c.freeServices)) {
      mitigationProgramScore += 12;
    }
    mitigationProgramScore = Math.min(98, Math.round(mitigationProgramScore));

    // --- COMPOSITE BURDEN vs MITIGATION CALCULATION ---
    const wVol = Math.max(5, weights.caseVolumeWeight);
    const wInc = Math.max(5, weights.incidenceGrowthWeight);
    const burdenWeightSum = wVol + wInc;

    const combinedGrowthIncidence = incidenceScore * 0.55 + growthVelocityScore * 0.45;
    const burdenScore = Math.round(
      (caseConcentrationScore * wVol + combinedGrowthIncidence * wInc) / burdenWeightSum
    );

    const wAccess = Math.max(5, weights.testingAccessWeight);
    const wPrep = Math.max(5, weights.mitigationPreparednessWeight);
    const mitigationWeightSum = wAccess + wPrep;

    const combinedPrepMitigation =
      preparednessCapacityScore * 0.52 + mitigationProgramScore * 0.48;
    const mitigationScore = Math.round(
      (testingAccessibilityScore * wAccess + combinedPrepMitigation * wPrep) /
        mitigationWeightSum
    );

    // Net Risk Formula:
    // High burden pushes risk up; strong mitigation/testing accessibility pulls net risk down.
    // Limited testing coverage (low mitigationScore) adds a service-gap vulnerability penalty.
    const burdenInfluence = (wVol + wInc) / 100; // normalized ~1.0 at default 45+55
    const mitigationInfluence = (wAccess + wPrep) / 125; // normalized ~1.0 at default 60+65

    const serviceGapPenalty =
      localCenters.length === 0
        ? Math.min(24, 10 + (nearestHubDist / 60) * 14)
        : !hasTreatmentHub && nearestHubDist > 30
        ? 9
        : 0;

    const rawNetRisk =
      36 +
      burdenScore * 0.72 * Math.min(1.35, Math.max(0.65, burdenInfluence)) -
      mitigationScore * 0.56 * Math.min(1.4, Math.max(0.6, mitigationInfluence)) +
      serviceGapPenalty;

    const netRiskScore = Math.round(Math.max(12, Math.min(96, rawNetRisk)));

    // Classify Net Risk into 4 transparent tiers
    let netRiskTier: FourTierLevel = 'Low';
    if (netRiskScore >= 72) netRiskTier = 'Very High';
    else if (netRiskScore >= 56) netRiskTier = 'High';
    else if (netRiskScore >= 40) netRiskTier = 'Moderate';
    else netRiskTier = 'Low';

    // Determine Divergence between Raw Case Hotspot (Jenks) and Multi-Factor Risk
    let divergenceType: RiskDivergenceType = 'Aligned Low / Controlled';
    const netRiskIdx = TIER_ORDER.indexOf(netRiskTier);
    const jenksIdx = jenksClassification.classIndex;

    if (jenksIdx >= 2 && netRiskIdx < jenksIdx) {
      divergenceType = 'High Cases · Mitigated Risk';
    } else if (jenksIdx <= 1 && netRiskIdx > jenksIdx && netRiskIdx >= 2) {
      divergenceType = 'Moderate Cases · Elevated Risk';
    } else if (jenksIdx >= 2 && netRiskIdx >= 2) {
      divergenceType = 'High Cases · Unmitigated Risk';
    }

    // Build Transparent Human-Readable Rationale ("Why is this area classified as X risk?")
    let transparentRationale = '';
    let mitigationImpactSummary = '';
    let recommendedAction = '';

    if (divergenceType === 'High Cases · Mitigated Risk') {
      transparentRationale = `${muni.name} has a ${jenksClassification.tier} raw case concentration (${activeCases.toLocaleString()} cases, Jenks Tier ${jenksIdx + 1}), but its overall epidemiological risk is reduced to ${netRiskTier} Risk (${netRiskScore}/100) due to strong local mitigation (${mitigationScore}/100) and ${localCenters.length} local facility(s) providing direct testing and ART care.`;
      mitigationImpactSummary = `Strong local mitigation reduces raw case burden by ${Math.max(12, burdenScore - netRiskScore)} risk points (${hasTreatmentHub ? 'On-site ART Treatment Hub' : 'Active Municipal Screening & Rapid Hub Access'}).`;
      recommendedAction = `Sustain high-volume PrEP/ART retention at ${localCenters[0]?.name || 'local hub'} and expand targeted key-population outreach.`;
    } else if (divergenceType === 'Moderate Cases · Elevated Risk') {
      transparentRationale = `Although ${muni.name} reports ${jenksClassification.tier} raw case counts (${activeCases.toLocaleString()} cases), it is classified as ${netRiskTier} Risk (${netRiskScore}/100) because of ${localCenters.length === 0 ? `zero local testing facilities (${nearestCenterDist} km to nearest screening; ${nearestHubDist} km to nearest ART hub)` : `referral distance (${nearestHubDist} km to full ART Treatment Hub)`} combined with a +${growthRatePct}% annualized trajectory.`;
      mitigationImpactSummary = `Limited local testing & treatment coverage (${mitigationScore}/100 mitigation capacity) elevates vulnerability despite moderate raw case counts.`;
      recommendedAction =
        localCenters.length === 0
          ? `Deploy mobile community-based HIV screening (CBS) and establish an RHU rapid testing desk linked to ${nearestHub.name}.`
          : `Strengthen confirmatory referral transport and self-test kit distribution between ${muni.name} and ${nearestHub.name} (${nearestHubDist} km).`;
    } else if (divergenceType === 'High Cases · Unmitigated Risk') {
      transparentRationale = `${muni.name} faces ${netRiskTier} Risk (${netRiskScore}/100) driven by high case concentration (${activeCases.toLocaleString()} cases; ${incidencePer100k} per 100k) that outpaces its current local clinical capacity (${hasTreatmentHub ? 'high regional patient load' : `no on-site ART Treatment Hub; ${nearestHubDist} km referral to ${nearestHub.municipality}`}).`;
      mitigationImpactSummary = `Current mitigation capacity (${mitigationScore}/100) is insufficient to offset the high epidemiological burden (${burdenScore}/100).`;
      recommendedAction = hasTreatmentHub
        ? `Augment clinical staffing, PrEP enrollment, and satellite community testing desks across ${muni.name}.`
        : `Upgrade ${localCenters[0]?.name || `${muni.name} RHU`} into a satellite Primary Treatment Hub or Social Hygiene Clinic to eliminate the ${nearestHubDist} km ART referral bottleneck.`;
    } else {
      transparentRationale = `${muni.name} is classified as ${netRiskTier} Risk (${netRiskScore}/100), reflecting ${jenksClassification.tier.toLowerCase()} case density (${activeCases.toLocaleString()} cases) balanced against ${localCenters.length > 0 ? `active local screening at ${localCenters[0].name}` : `regional referral coverage (${nearestHubDist} km to ${nearestHub.municipality})`}.`;
      mitigationImpactSummary = `Balanced epidemiological profile (Burden ${burdenScore}/100 vs. Mitigation ${mitigationScore}/100).`;
      recommendedAction =
        localCenters.length > 0
          ? `Maintain routine RHU rapid screening, maternal testing, and youth peer education in ${muni.name}.`
          : `Schedule periodic mobile HIV screening and self-test kit availability at the ${muni.name} Municipal Health Office.`;
    }

    return {
      ...muni,
      activeCases,
      jenksTier: jenksClassification.tier,
      jenksClassIndex: jenksClassification.classIndex,
      jenksColor: jenksClassification.color,
      netRiskTier,
      netRiskScore,
      netRiskColor: TIER_COLORS[netRiskTier],
      burdenScore,
      mitigationScore,
      factors: {
        caseConcentrationScore,
        incidencePer100k,
        incidenceScore,
        growthRatePct,
        growthVelocityScore,
        testingAccessibilityScore,
        preparednessCapacityScore,
        mitigationProgramScore,
      },
      testingCoverage: {
        localCenterCount: localCenters.length,
        localCenters,
        hasTreatmentHub,
        hasSocialHygieneClinic,
        nearestCenterName: nearestCenter.name,
        nearestCenterDistanceKm: nearestCenterDist,
        nearestCenterCoords: [nearestCenter.lat, nearestCenter.lng],
        nearestHubName: nearestHub.name,
        nearestHubDistanceKm: nearestHubDist,
        nearestHubCoords: [nearestHub.lat, nearestHub.lng],
        coverageStatus,
        availableServiceCount: uniqueLocalServices.size,
      },
      divergenceType,
      transparentRationale,
      mitigationImpactSummary,
      recommendedAction,
    };
  });

  // Compute summary intelligence metrics
  const veryHighHotspotCount = profiles.filter((p) => p.jenksTier === 'Very High' || p.jenksTier === 'High').length;
  const veryHighNetRiskCount = profiles.filter((p) => p.netRiskTier === 'Very High' || p.netRiskTier === 'High').length;
  const mitigatedHighCaseCount = profiles.filter((p) => p.divergenceType === 'High Cases · Mitigated Risk').length;
  const underservedHighRiskCount = profiles.filter(
    (p) =>
      p.divergenceType === 'Moderate Cases · Elevated Risk' ||
      (p.testingCoverage.localCenterCount === 0 && (p.netRiskTier === 'High' || p.netRiskTier === 'Very High'))
  ).length;
  const underservedTotalCount = profiles.filter((p) => p.testingCoverage.localCenterCount === 0).length;
  const averageMitigationScore = Math.round(
    profiles.reduce((acc, p) => acc + p.mitigationScore, 0) / Math.max(profiles.length, 1)
  );

  return {
    profiles,
    jenks,
    summaryStats: {
      veryHighHotspotCount,
      veryHighNetRiskCount,
      mitigatedHighCaseCount,
      underservedHighRiskCount,
      underservedTotalCount,
      averageMitigationScore,
    },
  };
}
