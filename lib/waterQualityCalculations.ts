
export interface WaterQualityData {
  ph: number;
  turbidity: number;
  tds: number;
  temperature: number;
  do: number; // Dissolved Oxygen
  bod?: number; // Biochemical Oxygen Demand
  cod?: number; // Chemical Oxygen Demand
  nitrates?: number; // NO3 concentration
  chlorides?: number; // Cl- concentration
  hardness?: number; // Total Hardness
  alkalinity?: number; // Alkalinity
  ec?: number; // Electrical Conductivity
  totalColiform?: number; // Total Coliform Count
  fecalColiform?: number; // Fecal Coliform Count
}

export interface WaterQualityMetrics extends WaterQualityData {
  wqi: number;
  wqc: string;
  wqcColor: string;
}

export interface Alert {
  id: string;
  parameter: string;
  message: string;
  severity: 'critical' | 'warning' | 'info';
  timestamp: Date;
}

export interface PredictionData {
  parameter: string;
  current: number;
  predicted24h: number;
  trend: 'improving' | 'stable' | 'declining';
  confidence: number;
}

/**
 * Standard permissible limits and weights for WQI calculation
 * Based on Indian water quality standards (IS 10500)
 */
interface WQIParameter {
  Si: number;      // Standard permissible limit
  Vi0: number;     // Ideal value in pure water
  Wi: number;      // Weight (importance factor)
}

const WQI_STANDARDS: Record<string, WQIParameter> = {
  ph: { Si: 8.5, Vi0: 7.0, Wi: 4 },
  turbidity: { Si: 5, Vi0: 0, Wi: 2 },
  tds: { Si: 500, Vi0: 0, Wi: 4 },
  temperature: { Si: 40, Vi0: 25, Wi: 2 },
  do: { Si: 6, Vi0: 14.6, Wi: 5 },           // Higher DO is better
  bod: { Si: 5, Vi0: 0, Wi: 5 },
  cod: { Si: 10, Vi0: 0, Wi: 5 },
  nitrates: { Si: 45, Vi0: 0, Wi: 5 },
  chlorides: { Si: 250, Vi0: 0, Wi: 3 },
  hardness: { Si: 300, Vi0: 0, Wi: 2 },
  alkalinity: { Si: 200, Vi0: 120, Wi: 2 },
  ec: { Si: 750, Vi0: 0, Wi: 3 },
  totalColiform: { Si: 50, Vi0: 0, Wi: 5 },
  fecalColiform: { Si: 0, Vi0: 0, Wi: 5 }
};

/**
 * Calculate quality rating (Qi) for a single parameter
 * Formula: Qi = ((Vi - Vi0) / (Si - Vi0)) × 100
 * 
 * For DO (dissolved oxygen), we use inverse calculation since higher is better
 */
function calculateQi(paramName: string, Vi: number): number {
  const param = WQI_STANDARDS[paramName];
  if (!param) return 0;
  
  const { Si, Vi0 } = param;
  
  // Special case for Dissolved Oxygen (higher is better)
  if (paramName === 'do') {
    // If DO is above ideal, it's excellent (Qi = 0)
    if (Vi >= Vi0) return 0;
    // Otherwise calculate how far below ideal it is
    return ((Vi0 - Vi) / Vi0) * 100;
  }
  
  // Special case for fecal coliform (should be 0)
  if (paramName === 'fecalColiform') {
    if (Vi === 0) return 0;
    return Math.min(100, (Vi / 10) * 100); // Any presence is bad
  }
  
  // Standard calculation for other parameters
  const denominator = Si - Vi0;
  if (denominator === 0) return 0;
  
  const qi = ((Vi - Vi0) / denominator) * 100;
  
  // Qi should not be negative or exceed 100 for normal cases
  return Math.max(0, Math.min(200, qi)); // Allow up to 200 for exceeding standards
}

/**
 * Calculate Water Quality Index (WQI)
 * Based on research paper formula:
 * WQI = Σ(Wi × Qi) / ΣWi
 * 
 * Where:
 * - Wi = weight of each parameter
 * - Qi = quality rating of each parameter
 */
export function calculateWQI(data: WaterQualityData): number {
  let totalWeightedQi = 0;
  let totalWeight = 0;
  
  // Process each parameter if it exists
  const parameters: (keyof WaterQualityData)[] = [
    'ph', 'turbidity', 'tds', 'temperature', 'do',
    'bod', 'cod', 'nitrates', 'chlorides', 'hardness',
    'alkalinity', 'ec', 'totalColiform', 'fecalColiform'
  ];
  
  parameters.forEach(paramName => {
    const value = data[paramName];
    
    // Skip undefined optional parameters
    if (value === undefined) return;
    
    const standard = WQI_STANDARDS[paramName];
    if (!standard) return;
    
    // Calculate Qi for this parameter
    const qi = calculateQi(paramName, value);
    
    // Add to weighted sum
    totalWeightedQi += standard.Wi * qi;
    totalWeight += standard.Wi;
  });
  
  // Calculate final WQI
  if (totalWeight === 0) return 100; // Fallback
  
  const wqi = totalWeightedQi / totalWeight;
  return Math.round(wqi * 10) / 10;
}

/**
 * Get Water Quality Classification based on WQI
 * Based on research paper classification:
 * 0-25: Excellent
 * 26-50: Good
 * 51-75: Poor
 * 76-100: Very Poor
 * >100: Unsuitable for drinking
 */
export function getWQC(wqi: number): { classification: string; color: string } {
  if (wqi <= 25) {
    return { classification: 'Excellent', color: '#10b981' }; // green-500
  } else if (wqi <= 50) {
    return { classification: 'Good', color: '#3b82f6' }; // blue-500
  } else if (wqi <= 75) {
    return { classification: 'Poor', color: '#f59e0b' }; // amber-500
  } else if (wqi <= 100) {
    return { classification: 'Very Poor', color: '#f97316' }; // orange-500
  } else {
    return { classification: 'Unsuitable', color: '#ef4444' }; // red-500
  }
}

/**
 * Check for alerts based on water quality parameters
 */
export function checkAlerts(data: WaterQualityData): Alert[] {
  const alerts: Alert[] = [];
  const now = new Date();

  // pH alerts
  if (data.ph < 6.5 || data.ph > 8.5) {
    alerts.push({
      id: `ph-${now.getTime()}`,
      parameter: 'pH',
      message: `pH level ${data.ph < 6.5 ? 'too low' : 'too high'} (${data.ph.toFixed(2)})`,
      severity: data.ph < 6.0 || data.ph > 9.0 ? 'critical' : 'warning',
      timestamp: now
    });
  }

  // DO alerts
  if (data.do < 5) {
    alerts.push({
      id: `do-${now.getTime()}`,
      parameter: 'Dissolved Oxygen',
      message: `Low dissolved oxygen detected (${data.do.toFixed(2)} mg/L)`,
      severity: data.do < 3 ? 'critical' : 'warning',
      timestamp: now
    });
  }

  // Turbidity alerts
  if (data.turbidity > 10) {
    alerts.push({
      id: `turbidity-${now.getTime()}`,
      parameter: 'Turbidity',
      message: `High turbidity detected (${data.turbidity.toFixed(2)} NTU)`,
      severity: data.turbidity > 25 ? 'critical' : 'warning',
      timestamp: now
    });
  }

  // TDS alerts
  if (data.tds > 600) {
    alerts.push({
      id: `tds-${now.getTime()}`,
      parameter: 'TDS',
      message: `High TDS detected (${data.tds.toFixed(2)} mg/L)`,
      severity: data.tds > 900 ? 'critical' : 'warning',
      timestamp: now
    });
  }

  // Temperature alerts
  if (data.temperature < 15 || data.temperature > 35) {
    alerts.push({
      id: `temp-${now.getTime()}`,
      parameter: 'Temperature',
      message: `Temperature ${data.temperature < 15 ? 'too low' : 'too high'} (${data.temperature.toFixed(1)}°C)`,
      severity: data.temperature < 10 || data.temperature > 40 ? 'critical' : 'warning',
      timestamp: now
    });
  }

  // BOD alerts
  if (data.bod !== undefined && data.bod > 6) {
    alerts.push({
      id: `bod-${now.getTime()}`,
      parameter: 'BOD',
      message: `High BOD detected (${data.bod.toFixed(2)} mg/L)`,
      severity: data.bod > 12 ? 'critical' : 'warning',
      timestamp: now
    });
  }

  // COD alerts
  if (data.cod !== undefined && data.cod > 20) {
    alerts.push({
      id: `cod-${now.getTime()}`,
      parameter: 'COD',
      message: `High COD detected (${data.cod.toFixed(2)} mg/L)`,
      severity: data.cod > 40 ? 'critical' : 'warning',
      timestamp: now
    });
  }

  // Nitrates alerts
  if (data.nitrates !== undefined && data.nitrates > 20) {
    alerts.push({
      id: `nitrates-${now.getTime()}`,
      parameter: 'Nitrates',
      message: `High nitrates detected (${data.nitrates.toFixed(2)} mg/L)`,
      severity: data.nitrates > 45 ? 'critical' : 'warning',
      timestamp: now
    });
  }

  // Fecal Coliform alerts (critical if any present)
  if (data.fecalColiform !== undefined && data.fecalColiform > 0) {
    alerts.push({
      id: `fecal-${now.getTime()}`,
      parameter: 'Fecal Coliform',
      message: `Fecal coliform detected (${data.fecalColiform.toFixed(0)} MPN/100ml)`,
      severity: data.fecalColiform > 100 ? 'critical' : 'warning',
      timestamp: now
    });
  }

  // Total Coliform alerts
  if (data.totalColiform !== undefined && data.totalColiform > 500) {
    alerts.push({
      id: `coliform-${now.getTime()}`,
      parameter: 'Total Coliform',
      message: `High coliform count (${data.totalColiform.toFixed(0)} MPN/100ml)`,
      severity: data.totalColiform > 5000 ? 'critical' : 'warning',
      timestamp: now
    });
  }

  return alerts;
}

/**
 * Simple prediction based on recent trends
 * In a real system, this would use ML models
 */
export function generatePredictions(
  historicalData: WaterQualityData[]
): PredictionData[] {
  if (historicalData.length < 2) {
    return [];
  }

  const predictions: PredictionData[] = [];
  const latest = historicalData[historicalData.length - 1];
  
  // Calculate simple moving average and trend for core parameters only
  const coreParameters = ['ph', 'do', 'turbidity', 'tds', 'temperature'] as const;
  
  coreParameters.forEach(param => {
    const recentValues = historicalData.slice(-10).map(d => d[param]).filter((v): v is number => v !== undefined);
    if (recentValues.length === 0) return;
    
    const avg = recentValues.reduce((a, b) => a + b, 0) / recentValues.length;
    const currentValue = latest[param];
    if (currentValue === undefined) return;
    
    const trend = currentValue - avg;
    
    // Simple linear extrapolation
    const predicted24h = currentValue + (trend * 0.5);
    
    // Determine trend direction
    let trendDirection: 'improving' | 'stable' | 'declining';
    const optimalRanges = {
      ph: { min: 6.5, max: 8.5 },
      do: { min: 6, max: 15 },
      turbidity: { min: 0, max: 5 },
      tds: { min: 0, max: 300 },
      temperature: { min: 20, max: 30 }
    };
    
    const range = optimalRanges[param];
    const currentDeviation = Math.abs(currentValue - (range.min + range.max) / 2);
    const predictedDeviation = Math.abs(predicted24h - (range.min + range.max) / 2);
    
    if (predictedDeviation < currentDeviation * 0.9) {
      trendDirection = 'improving';
    } else if (predictedDeviation > currentDeviation * 1.1) {
      trendDirection = 'declining';
    } else {
      trendDirection = 'stable';
    }
    
    predictions.push({
      parameter: param.toUpperCase(),
      current: currentValue,
      predicted24h: Math.round(predicted24h * 100) / 100,
      trend: trendDirection,
      confidence: Math.min(95, 70 + recentValues.length * 2) // Simple confidence based on data points
    });
  });
  
  return predictions;
}

/**
 * Get parameter status and color
 */
export function getParameterStatus(
  parameter: string,
  value: number
): { status: string; color: string } {
  const ranges: Record<string, { excellent: [number, number]; good: [number, number]; fair: [number, number] }> = {
    ph: { excellent: [6.5, 8.5], good: [6.0, 9.0], fair: [5.5, 9.5] },
    do: { excellent: [6, 15], good: [5, 15], fair: [4, 15] },
    turbidity: { excellent: [0, 5], good: [0, 10], fair: [0, 25] },
    tds: { excellent: [0, 300], good: [0, 600], fair: [0, 900] },
    temperature: { excellent: [20, 30], good: [15, 35], fair: [10, 40] },
    bod: { excellent: [0, 3], good: [0, 6], fair: [0, 12] },
    cod: { excellent: [0, 10], good: [0, 20], fair: [0, 40] },
    nitrates: { excellent: [0, 10], good: [0, 20], fair: [0, 45] },
    chlorides: { excellent: [0, 250], good: [0, 500], fair: [0, 1000] },
    hardness: { excellent: [0, 150], good: [0, 300], fair: [0, 500] },
    alkalinity: { excellent: [50, 150], good: [30, 200], fair: [10, 300] },
    ec: { excellent: [0, 500], good: [0, 1000], fair: [0, 2000] },
    totalColiform: { excellent: [0, 50], good: [0, 500], fair: [0, 5000] },
    fecalColiform: { excellent: [0, 0], good: [0, 10], fair: [0, 100] }
  };

  const range = ranges[parameter];
  if (!range) {
    return { status: 'Unknown', color: '#6b7280' };
  }
  
  if (value >= range.excellent[0] && value <= range.excellent[1]) {
    return { status: 'Excellent', color: '#10b981' };
  } else if (value >= range.good[0] && value <= range.good[1]) {
    return { status: 'Good', color: '#3b82f6' };
  } else if (value >= range.fair[0] && value <= range.fair[1]) {
    return { status: 'Fair', color: '#f59e0b' };
  } else {
    return { status: 'Poor', color: '#ef4444' };
  }
}
