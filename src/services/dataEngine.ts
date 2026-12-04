import {
  SurveillanceRecord,
  MunicipalityInfo,
  GenderType,
  AgeGroupType,
  TransmissionModeType,
  DriveSourceInfo,
} from '../types';
import Papa from 'papaparse';

export const DEFAULT_DRIVE_FOLDER_URL =
  'https://drive.google.com/drive/u/1/folders/1kD9kXM-JNNG5SCe9wUtKbVQDeF6cA9SY';

export const MUNICIPALITIES: MunicipalityInfo[] = [
  // --- SOUTH COTABATO ---
  { id: 'm1', name: 'Koronadal', province: 'South Cotabato', region: 'Region XII', lat: 6.5028, lng: 124.8469, population: 195000, riskLevel: 'High', historicalTotal: 0, forecastedTotal: 0 },
  { id: 'm2', name: 'General Santos', province: 'South Cotabato / HUC', region: 'Region XII', lat: 6.1164, lng: 125.1716, population: 697000, riskLevel: 'High', historicalTotal: 0, forecastedTotal: 0 },
  { id: 'm3', name: 'Polomolok', province: 'South Cotabato', region: 'Region XII', lat: 6.2239, lng: 125.0633, population: 172000, riskLevel: 'High', historicalTotal: 0, forecastedTotal: 0 },
  { id: 'm4', name: 'Surallah', province: 'South Cotabato', region: 'Region XII', lat: 6.3756, lng: 124.7456, population: 89000, riskLevel: 'Moderate', historicalTotal: 0, forecastedTotal: 0 },
  { id: 'm5', name: 'Tupi', province: 'South Cotabato', region: 'Region XII', lat: 6.3333, lng: 124.9500, population: 73000, riskLevel: 'Moderate', historicalTotal: 0, forecastedTotal: 0 },
  { id: 'm6', name: 'Tboli', province: 'South Cotabato', region: 'Region XII', lat: 6.2236, lng: 124.6869, population: 101000, riskLevel: 'Moderate', historicalTotal: 0, forecastedTotal: 0 },
  { id: 'm7', name: 'Tampakan', province: 'South Cotabato', region: 'Region XII', lat: 6.4444, lng: 124.9258, population: 41000, riskLevel: 'Moderate', historicalTotal: 0, forecastedTotal: 0 },
  { id: 'm8', name: 'Banga', province: 'South Cotabato', region: 'Region XII', lat: 6.4439, lng: 124.7742, population: 88000, riskLevel: 'Low', historicalTotal: 0, forecastedTotal: 0 },
  { id: 'm9', name: 'Norala', province: 'South Cotabato', region: 'Region XII', lat: 6.4833, lng: 124.6667, population: 46000, riskLevel: 'Low', historicalTotal: 0, forecastedTotal: 0 },
  { id: 'm10', name: 'Lake Sebu', province: 'South Cotabato', region: 'Region XII', lat: 6.2289, lng: 124.7078, population: 81000, riskLevel: 'Low', historicalTotal: 0, forecastedTotal: 0 },
  { id: 'm11', name: 'Santo Nino', province: 'South Cotabato', region: 'Region XII', lat: 6.4333, lng: 124.6000, population: 41000, riskLevel: 'Low', historicalTotal: 0, forecastedTotal: 0 },
  { id: 'm12', name: 'Tantangan', province: 'South Cotabato', region: 'Region XII', lat: 6.5750, lng: 124.8111, population: 45000, riskLevel: 'Low', historicalTotal: 0, forecastedTotal: 0 },

  // --- SULTAN KUDARAT ---
  { id: 'm13', name: 'Tacurong', province: 'Sultan Kudarat', region: 'Region XII', lat: 6.6917, lng: 124.6750, population: 108000, riskLevel: 'High', historicalTotal: 0, forecastedTotal: 0 },
  { id: 'm14', name: 'Isulan', province: 'Sultan Kudarat', region: 'Region XII', lat: 6.6289, lng: 124.6000, population: 97000, riskLevel: 'High', historicalTotal: 0, forecastedTotal: 0 },
  { id: 'm15', name: 'Lebak', province: 'Sultan Kudarat', region: 'Region XII', lat: 6.6433, lng: 124.0531, population: 88000, riskLevel: 'Moderate', historicalTotal: 0, forecastedTotal: 0 },
  { id: 'm16', name: 'Kalamansig', province: 'Sultan Kudarat', region: 'Region XII', lat: 6.5583, lng: 124.0500, population: 50000, riskLevel: 'Moderate', historicalTotal: 0, forecastedTotal: 0 },
  { id: 'm17', name: 'Columbio', province: 'Sultan Kudarat', region: 'Region XII', lat: 6.7000, lng: 124.9333, population: 33000, riskLevel: 'Low', historicalTotal: 0, forecastedTotal: 0 },
  { id: 'm18', name: 'Lutayan', province: 'Sultan Kudarat', region: 'Region XII', lat: 6.5333, lng: 124.8500, population: 63000, riskLevel: 'Moderate', historicalTotal: 0, forecastedTotal: 0 },
  { id: 'm19', name: 'Esperanza', province: 'Sultan Kudarat', region: 'Region XII', lat: 6.6833, lng: 124.5167, population: 70000, riskLevel: 'Moderate', historicalTotal: 0, forecastedTotal: 0 },
  { id: 'm20', name: 'President Quirino', province: 'Sultan Kudarat', region: 'Region XII', lat: 6.7000, lng: 124.7333, population: 44000, riskLevel: 'Low', historicalTotal: 0, forecastedTotal: 0 },
  { id: 'm21', name: 'Bagumbayan', province: 'Sultan Kudarat', region: 'Region XII', lat: 6.5333, lng: 124.5667, population: 68000, riskLevel: 'Low', historicalTotal: 0, forecastedTotal: 0 },
  { id: 'm22', name: 'Sen. Ninoy Aquino', province: 'Sultan Kudarat', region: 'Region XII', lat: 6.3833, lng: 124.3333, population: 50000, riskLevel: 'Low', historicalTotal: 0, forecastedTotal: 0 },
  { id: 'm23', name: 'Palimbang', province: 'Sultan Kudarat', region: 'Region XII', lat: 6.2167, lng: 124.1833, population: 92000, riskLevel: 'Moderate', historicalTotal: 0, forecastedTotal: 0 },

  // --- COTABATO PROVINCE (NORTH COTABATO) ---
  { id: 'm24', name: 'Kidapawan', province: 'Cotabato', region: 'Region XII', lat: 7.0083, lng: 125.0889, population: 160000, riskLevel: 'High', historicalTotal: 0, forecastedTotal: 0 },
  { id: 'm25', name: 'Midsayap', province: 'Cotabato', region: 'Region XII', lat: 7.1889, lng: 124.5306, population: 165000, riskLevel: 'High', historicalTotal: 0, forecastedTotal: 0 },
  { id: 'm26', name: 'Kabacan', province: 'Cotabato', region: 'Region XII', lat: 7.1111, lng: 124.8167, population: 89000, riskLevel: 'High', historicalTotal: 0, forecastedTotal: 0 },
  { id: 'm27', name: 'Carmen', province: 'Cotabato', region: 'Region XII', lat: 7.2000, lng: 124.7833, population: 108000, riskLevel: 'Moderate', historicalTotal: 0, forecastedTotal: 0 },
  { id: 'm28', name: 'Pikit', province: 'Cotabato', region: 'Region XII', lat: 7.0500, lng: 124.6667, population: 164000, riskLevel: 'Moderate', historicalTotal: 0, forecastedTotal: 0 },
  { id: 'm29', name: 'Tulunan', province: 'Cotabato', region: 'Region XII', lat: 6.8333, lng: 124.8833, population: 60000, riskLevel: 'Low', historicalTotal: 0, forecastedTotal: 0 },
  { id: 'm30', name: 'Mlang', province: 'Cotabato', region: 'Region XII', lat: 6.9500, lng: 124.9167, population: 98000, riskLevel: 'Moderate', historicalTotal: 0, forecastedTotal: 0 },
  { id: 'm31', name: 'Makilala', province: 'Cotabato', region: 'Region XII', lat: 6.9667, lng: 125.0833, population: 87000, riskLevel: 'Moderate', historicalTotal: 0, forecastedTotal: 0 },
  { id: 'm32', name: 'President Roxas', province: 'Cotabato', region: 'Region XII', lat: 7.1500, lng: 125.0500, population: 52000, riskLevel: 'Low', historicalTotal: 0, forecastedTotal: 0 },
  { id: 'm33', name: 'Antipas', province: 'Cotabato', region: 'Region XII', lat: 7.2333, lng: 125.0667, population: 30000, riskLevel: 'Low', historicalTotal: 0, forecastedTotal: 0 },
  { id: 'm34', name: 'Arakan', province: 'Cotabato', region: 'Region XII', lat: 7.3500, lng: 125.1333, population: 50000, riskLevel: 'Low', historicalTotal: 0, forecastedTotal: 0 },
  { id: 'm35', name: 'Banisilan', province: 'Cotabato', region: 'Region XII', lat: 7.3167, lng: 124.7167, population: 43000, riskLevel: 'Low', historicalTotal: 0, forecastedTotal: 0 },
  { id: 'm36', name: 'Alamada', province: 'Cotabato', region: 'Region XII', lat: 7.3667, lng: 124.5500, population: 67000, riskLevel: 'Low', historicalTotal: 0, forecastedTotal: 0 },
  { id: 'm37', name: 'Libungan', province: 'Cotabato', region: 'Region XII', lat: 7.2333, lng: 124.5167, population: 56000, riskLevel: 'Low', historicalTotal: 0, forecastedTotal: 0 },
  { id: 'm38', name: 'Pigkawayan', province: 'Cotabato', region: 'Region XII', lat: 7.2833, lng: 124.4333, population: 66000, riskLevel: 'Moderate', historicalTotal: 0, forecastedTotal: 0 },

  // --- SARANGANI ---
  { id: 'm39', name: 'Alabel', province: 'Sarangani', region: 'Region XII', lat: 6.1022, lng: 125.2853, population: 88000, riskLevel: 'High', historicalTotal: 0, forecastedTotal: 0 },
  { id: 'm40', name: 'Glan', province: 'Sarangani', region: 'Region XII', lat: 5.8239, lng: 125.2017, population: 119000, riskLevel: 'Moderate', historicalTotal: 0, forecastedTotal: 0 },
  { id: 'm41', name: 'Kiamba', province: 'Sarangani', region: 'Region XII', lat: 6.0028, lng: 124.6294, population: 65000, riskLevel: 'Moderate', historicalTotal: 0, forecastedTotal: 0 },
  { id: 'm42', name: 'Maitum', province: 'Sarangani', region: 'Region XII', lat: 6.0392, lng: 124.4981, population: 45000, riskLevel: 'Low', historicalTotal: 0, forecastedTotal: 0 },
  { id: 'm43', name: 'Malapatan', province: 'Sarangani', region: 'Region XII', lat: 6.0333, lng: 125.2833, population: 80000, riskLevel: 'Low', historicalTotal: 0, forecastedTotal: 0 },
  { id: 'm44', name: 'Malungon', province: 'Sarangani', region: 'Region XII', lat: 6.3000, lng: 125.2667, population: 105000, riskLevel: 'Moderate', historicalTotal: 0, forecastedTotal: 0 },
  { id: 'm45', name: 'Maasim', province: 'Sarangani', region: 'Region XII', lat: 5.8611, lng: 125.0333, population: 64000, riskLevel: 'Low', historicalTotal: 0, forecastedTotal: 0 },

  // --- COTABATO CITY ---
  { id: 'm46', name: 'Cotabato City', province: 'Cotabato City', region: 'Region XII', lat: 7.2244, lng: 124.2464, population: 325000, riskLevel: 'High', historicalTotal: 0, forecastedTotal: 0 },
];

export const SOUTH_COTABATO_COORDINATES: Record<string, { lat: number; lng: number; province: string; region: string; population: number }> = {
  'KORONADAL': { lat: 6.5028, lng: 124.8469, province: 'South Cotabato', region: 'Region XII (SOCCSKSARGEN)', population: 195000 },
  'GENERAL SANTOS': { lat: 6.1164, lng: 125.1716, province: 'South Cotabato / HUC', region: 'Region XII (SOCCSKSARGEN)', population: 697000 },
  'POLOMOLOK': { lat: 6.2239, lng: 125.0633, province: 'South Cotabato', region: 'Region XII (SOCCSKSARGEN)', population: 172000 },
  'SURALLAH': { lat: 6.3756, lng: 124.7456, province: 'South Cotabato', region: 'Region XII (SOCCSKSARGEN)', population: 89000 },
  'TUPI': { lat: 6.3333, lng: 124.9500, province: 'South Cotabato', region: 'Region XII (SOCCSKSARGEN)', population: 73000 },
  'TBOLI': { lat: 6.2236, lng: 124.6869, province: 'South Cotabato', region: 'Region XII (SOCCSKSARGEN)', population: 101000 },
  "T'BOLI": { lat: 6.2236, lng: 124.6869, province: 'South Cotabato', region: 'Region XII (SOCCSKSARGEN)', population: 101000 },
  'TAMPAKAN': { lat: 6.4444, lng: 124.9258, province: 'South Cotabato', region: 'Region XII (SOCCSKSARGEN)', population: 41000 },
  'BANGA': { lat: 6.4439, lng: 124.7742, province: 'South Cotabato', region: 'Region XII (SOCCSKSARGEN)', population: 88000 },
  'NORALA': { lat: 6.4833, lng: 124.6667, province: 'South Cotabato', region: 'Region XII (SOCCSKSARGEN)', population: 46000 },
  'LAKE SEBU': { lat: 6.2289, lng: 124.7078, province: 'South Cotabato', region: 'Region XII (SOCCSKSARGEN)', population: 81000 },
  'SANTO NINO': { lat: 6.4333, lng: 124.6000, province: 'South Cotabato', region: 'Region XII (SOCCSKSARGEN)', population: 41000 },
  'STO. NINO': { lat: 6.4333, lng: 124.6000, province: 'South Cotabato', region: 'Region XII (SOCCSKSARGEN)', population: 41000 },
  'TANTANGAN': { lat: 6.5750, lng: 124.8111, province: 'South Cotabato', region: 'Region XII (SOCCSKSARGEN)', population: 45000 },
  'TACURONG': { lat: 6.6917, lng: 124.6750, province: 'Sultan Kudarat', region: 'Region XII (SOCCSKSARGEN)', population: 108000 },
  'ISULAN': { lat: 6.6289, lng: 124.6000, province: 'Sultan Kudarat', region: 'Region XII (SOCCSKSARGEN)', population: 97000 },
  'KIDAPAWAN': { lat: 7.0083, lng: 125.0889, province: 'Cotabato', region: 'Region XII (SOCCSKSARGEN)', population: 160000 },
  'ALABEL': { lat: 6.1022, lng: 125.2853, province: 'Sarangani', region: 'Region XII (SOCCSKSARGEN)', population: 88000 },
  'GLAN': { lat: 5.8239, lng: 125.2017, province: 'Sarangani', region: 'Region XII (SOCCSKSARGEN)', population: 119000 },
  'KIAMBA': { lat: 6.0028, lng: 124.6294, province: 'Sarangani', region: 'Region XII (SOCCSKSARGEN)', population: 65000 },
  'MAITUM': { lat: 6.0392, lng: 124.4981, province: 'Sarangani', region: 'Region XII (SOCCSKSARGEN)', population: 45000 },
  'MALAPATAN': { lat: 6.0333, lng: 125.2833, province: 'Sarangani', region: 'Region XII (SOCCSKSARGEN)', population: 80000 },
  'MALUNGON': { lat: 6.3000, lng: 125.2667, province: 'Sarangani', region: 'Region XII (SOCCSKSARGEN)', population: 105000 },
  'LEBAK': { lat: 6.6433, lng: 124.0531, province: 'Sultan Kudarat', region: 'Region XII (SOCCSKSARGEN)', population: 88000 },
  'KALAMANSIG': { lat: 6.5583, lng: 124.0500, province: 'Sultan Kudarat', region: 'Region XII (SOCCSKSARGEN)', population: 50000 },
  'MIDSAYAP': { lat: 7.1889, lng: 124.5306, province: 'Cotabato', region: 'Region XII (SOCCSKSARGEN)', population: 165000 },
  'KABACAN': { lat: 7.1111, lng: 124.8167, province: 'Cotabato', region: 'Region XII (SOCCSKSARGEN)', population: 89000 },
  'CARMEN': { lat: 7.2000, lng: 124.7833, province: 'Cotabato', region: 'Region XII (SOCCSKSARGEN)', population: 108000 },
  'PIKIT': { lat: 7.0500, lng: 124.6667, province: 'Cotabato', region: 'Region XII (SOCCSKSARGEN)', population: 164000 },
  'TULUNAN': { lat: 6.8333, lng: 124.8833, province: 'Cotabato', region: 'Region XII (SOCCSKSARGEN)', population: 60000 },
  'MLANG': { lat: 6.9500, lng: 124.9167, province: 'Cotabato', region: 'Region XII (SOCCSKSARGEN)', population: 98000 },
  'MAKILALA': { lat: 6.9667, lng: 125.0833, province: 'Cotabato', region: 'Region XII (SOCCSKSARGEN)', population: 87000 },
  'PRESIDENT ROXAS': { lat: 7.1500, lng: 125.0500, province: 'Cotabato', region: 'Region XII (SOCCSKSARGEN)', population: 52000 },
  'ANTIPAS': { lat: 7.2333, lng: 125.0667, province: 'Cotabato', region: 'Region XII (SOCCSKSARGEN)', population: 30000 },
  'ARAKAN': { lat: 7.3500, lng: 125.1333, province: 'Cotabato', region: 'Region XII (SOCCSKSARGEN)', population: 50000 },
  'BANISILAN': { lat: 7.3167, lng: 124.7167, province: 'Cotabato', region: 'Region XII (SOCCSKSARGEN)', population: 43000 },
  'ALAMADA': { lat: 7.3667, lng: 124.5500, province: 'Cotabato', region: 'Region XII (SOCCSKSARGEN)', population: 67000 },
  'LIBUNGAN': { lat: 7.2333, lng: 124.5167, province: 'Cotabato', region: 'Region XII (SOCCSKSARGEN)', population: 56000 },
  'PIGKAWAYAN': { lat: 7.2833, lng: 124.4333, province: 'Cotabato', region: 'Region XII (SOCCSKSARGEN)', population: 66000 },
  'COLUMBIO': { lat: 6.7000, lng: 124.9333, province: 'Sultan Kudarat', region: 'Region XII (SOCCSKSARGEN)', population: 33000 },
  'LUTAYAN': { lat: 6.5333, lng: 124.8500, province: 'Sultan Kudarat', region: 'Region XII (SOCCSKSARGEN)', population: 63000 },
  'ESPERANZA': { lat: 6.6833, lng: 124.5167, province: 'Sultan Kudarat', region: 'Region XII (SOCCSKSARGEN)', population: 70000 },
  'PRESIDENT QUIRINO': { lat: 6.7000, lng: 124.7333, province: 'Sultan Kudarat', region: 'Region XII (SOCCSKSARGEN)', population: 44000 },
  'BAGUMBAYAN': { lat: 6.5333, lng: 124.5667, province: 'Sultan Kudarat', region: 'Region XII (SOCCSKSARGEN)', population: 68000 },
  'SEN. NINOY AQUINO': { lat: 6.3833, lng: 124.3333, province: 'Sultan Kudarat', region: 'Region XII (SOCCSKSARGEN)', population: 50000 },
  'PALIMBANG': { lat: 6.2167, lng: 124.1833, province: 'Sultan Kudarat', region: 'Region XII (SOCCSKSARGEN)', population: 92000 },
  'MAASIM': { lat: 5.8611, lng: 125.0333, province: 'Sarangani', region: 'Region XII (SOCCSKSARGEN)', population: 64000 },
  'COTABATO': { lat: 7.2244, lng: 124.2464, province: 'Maguindanao / Cotabato City', region: 'BARMM / Region XII', population: 325000 },
};

export const GENDERS: GenderType[] = ['Male', 'Female', 'Transgender/Non-Binary'];

export const AGE_GROUPS: AgeGroupType[] = [
  '0-14',
  '15-24',
  '25-34',
  '35-49',
  '50-64',
  '65+',
];

export const TRANSMISSION_MODES: TransmissionModeType[] = [
  'Male to Male (MSM)',
  'Female to Female (WSW)',
  'Male to Female / Female to Male',
  'Mother to Child',
  'Blood / Injection Safety',
];

// Generate robust realistic 1998-2025 epidemiological surveillance dataset
export function generateDefaultSurveillanceData(): SurveillanceRecord[] {
  const records: SurveillanceRecord[] = [];
  const startYear = 1998;
  const endYear = 2025;
  const totalYears = endYear - startYear; // 27 years
  let recordCounter = 1;

  for (let year = startYear; year <= endYear; year++) {
    for (let month = 1; month <= 12; month++) {
      const monthStr = month < 10 ? `0${month}` : `${month}`;
      const dateKey = `${year}-${monthStr}`;

      // Trend multiplier (growing over 1998-2025 with acceleration in 2010s+)
      const yearIndex = year - startYear; // 0..27
      const progress = yearIndex / totalYears;
      const trendBase = 0.12 + progress * 1.8 + Math.pow(progress, 2.2) * 2.0;
      
      // Seasonal factor (higher in rainy season July-October, months 7-10)
      const seasonalFactor = 1.0 + 0.25 * Math.sin((month - 3) * (Math.PI / 6));

      MUNICIPALITIES.forEach((muni) => {
        const populationWeight = muni.population / 1000000;

        // Realistic municipal epidemiological concentration & corridor dynamics
        let muniIncidenceFactor = 1.0;
        if (muni.name === 'General Santos' || muni.name === 'Koronadal' || muni.name === 'Cotabato City') {
          muniIncidenceFactor = 1.35; // High urban case volume, strong hub coverage
        } else if (muni.name === 'Polomolok' || muni.name === 'Midsayap' || muni.name === 'Kabacan' || muni.name === 'Alabel') {
          muniIncidenceFactor = 1.55 + (progress * 0.45); // High agro-industrial/university corridor growth, RHU-only coverage
        } else if (muni.name === 'Palimbang' || muni.name === 'Malapatan' || muni.name === 'Tulunan' || muni.name === 'Alamada' || muni.name === 'Lutayan' || muni.name === 'President Roxas' || muni.name === 'Pigkawayan') {
          muniIncidenceFactor = 1.45 + (progress * 0.65); // Rising incidence in underserved municipalities without local testing centers
        } else if (muni.name === 'Tacurong' || muni.name === 'Kidapawan' || muni.name === 'Isulan') {
          muniIncidenceFactor = 1.25;
        } else if (muni.riskLevel === 'Moderate') {
          muniIncidenceFactor = 1.1;
        } else {
          muniIncidenceFactor = 0.82;
        }

        GENDERS.forEach((gender) => {
          let genderWeight = 0.55;
          if (gender === 'Female') genderWeight = 0.38;
          if (gender === 'Transgender/Non-Binary') genderWeight = 0.07;

          AGE_GROUPS.forEach((age) => {
            let ageWeight = 0.1;
            if (age === '15-24') ageWeight = 0.32;
            if (age === '25-34') ageWeight = 0.41;
            if (age === '35-49') ageWeight = 0.16;
            if (age === '50-64') ageWeight = 0.07;
            if (age === '0-14') ageWeight = 0.02;
            if (age === '65+') ageWeight = 0.02;

            TRANSMISSION_MODES.forEach((mode) => {
              // Mode compatibility filter with gender
              let modeWeight = 0.2;
              if (gender === 'Male' && mode === 'Male to Male (MSM)') modeWeight = 0.58;
              else if (gender === 'Female' && mode === 'Female to Female (WSW)') modeWeight = 0.12;
              else if (mode === 'Male to Female / Female to Male') modeWeight = 0.35;
              else if (mode === 'Mother to Child') modeWeight = 0.03;
              else if (mode === 'Blood / Injection Safety') modeWeight = 0.05;
              else modeWeight = 0.08;

              // Calculate expected mean cases
              const baseMean =
                populationWeight *
                muniIncidenceFactor *
                trendBase *
                seasonalFactor *
                genderWeight *
                ageWeight *
                modeWeight *
                14.5;

              // Pseudo-random deterministic noise
              const noiseSeed = (year * 1000 + month * 100 + recordCounter) % 997;
              const noiseFactor = 0.8 + (noiseSeed / 997) * 0.4;
              const cases = Math.max(0, Math.round(baseMean * noiseFactor));

              if (cases > 0 || recordCounter % 3 === 0) {
                records.push({
                  id: `rec_${recordCounter++}`,
                  date: dateKey,
                  year,
                  month,
                  municipality: muni.name,
                  gender,
                  ageGroup: age,
                  transmissionMode: mode,
                  cases,
                });
              }
            });
          });
        });
      });
    }
  }

  return records;
}

// Parse CSV text uploaded by user or loaded from server/drive
export function parseCSVData(csvContent: string): SurveillanceRecord[] {
  const parsed = Papa.parse<Record<string, any>>(csvContent, {
    header: true,
    skipEmptyLines: true,
  });

  if (!parsed.data || parsed.data.length === 0) {
    return [];
  }

  const records: SurveillanceRecord[] = [];
  let idCounter = 1;

  parsed.data.forEach((row) => {
    const municipality =
      row.Municipality || row.municipality || row.City || row.city || 'Unknown Municipality';
    const dateStr = row.Date || row.date || row.Month || row.month || '2023-01';
    
    // Parse date YYYY-MM
    let year = 2023;
    let month = 1;
    if (typeof dateStr === 'string' && dateStr.includes('-')) {
      const parts = dateStr.split('-');
      year = parseInt(parts[0], 10) || 2023;
      month = parseInt(parts[1], 10) || 1;
    } else if (row.Year || row.year) {
      year = parseInt(row.Year || row.year, 10) || 2023;
      month = parseInt(row.Month || row.month, 10) || 1;
    }

    const monthPadded = month < 10 ? `0${month}` : `${month}`;
    const dateFormatted = `${year}-${monthPadded}`;

    const genderRaw = (row.Gender || row.gender || 'Male').toString().trim();
    let gender: GenderType = 'Male';
    if (/female/i.test(genderRaw)) gender = 'Female';
    else if (/trans/i.test(genderRaw) || /non-binary/i.test(genderRaw)) gender = 'Transgender/Non-Binary';

    const ageRaw = (row.AgeGroup || row.age_group || row.Age || '25-34').toString().trim();
    let ageGroup: AgeGroupType = '25-34';
    if (/0-14/i.test(ageRaw) || /child/i.test(ageRaw)) ageGroup = '0-14';
    else if (/15-24/i.test(ageRaw) || /youth/i.test(ageRaw)) ageGroup = '15-24';
    else if (/25-34/i.test(ageRaw)) ageGroup = '25-34';
    else if (/35-49/i.test(ageRaw)) ageGroup = '35-49';
    else if (/50-64/i.test(ageRaw)) ageGroup = '50-64';
    else if (/65/i.test(ageRaw)) ageGroup = '65+';

    const modeRaw = (row.TransmissionMode || row.mode || row.Transmission || 'Male to Male (MSM)').toString().trim();
    let transmissionMode: TransmissionModeType = 'Male to Male (MSM)';
    if (/msm|male to male/i.test(modeRaw)) transmissionMode = 'Male to Male (MSM)';
    else if (/wsw|female to female/i.test(modeRaw)) transmissionMode = 'Female to Female (WSW)';
    else if (/hetero|female to male|male to female/i.test(modeRaw)) transmissionMode = 'Male to Female / Female to Male';
    else if (/mother|perinatal|child/i.test(modeRaw)) transmissionMode = 'Mother to Child';
    else if (/blood|injection|needle/i.test(modeRaw)) transmissionMode = 'Blood / Injection Safety';

    const cases = parseInt(row.Cases || row.cases || row.Count || row.count || '1', 10) || 0;

    records.push({
      id: `csv_${idCounter++}`,
      date: dateFormatted,
      year,
      month,
      municipality,
      gender,
      ageGroup,
      transmissionMode,
      cases,
    });
  });

  return records;
}

export function extractDriveFolderId(url: string): string {
  if (!url) return '';
  const match = url.match(/folders\/([a-zA-Z0-9_-]+)/);
  if (match && match[1]) {
    return match[1];
  }
  return '1kD9kXM-JNNG5SCe9wUtKbVQDeF6cA9SY';
}
