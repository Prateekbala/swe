/**
 * Integration Tests for Dashboard Workflow
 * Tests the complete flow from data fetching to rendering
 */

import {
  calculateWQI,
  getWQC,
  checkAlerts,
  generatePredictions,
  type WaterQualityData,
} from '@/lib/waterQualityCalculations';

describe('Dashboard Workflow - Integration Tests', () => {
  const sampleWaterQualityData: WaterQualityData = {
    ph: 7.2,
    turbidity: 3.5,
    tds: 250,
    temperature: 26,
    do: 6.8,
    bod: 3,
    cod: 8,
    nitrates: 12,
    chlorides: 120,
    hardness: 140,
    alkalinity: 110,
    ec: 450,
    totalColiform: 30,
    fecalColiform: 0,
  };

  describe('Complete water quality assessment workflow', () => {
    it('should perform complete water quality analysis for excellent water', () => {
      const excellentData: WaterQualityData = {
        ph: 7.0,
        turbidity: 2,
        tds: 150,
        temperature: 25,
        do: 8,
        bod: 1,
        cod: 3,
        nitrates: 5,
        chlorides: 100,
        hardness: 100,
        alkalinity: 100,
        ec: 300,
        totalColiform: 10,
        fecalColiform: 0,
      };

      // Calculate WQI
      const wqi = calculateWQI(excellentData);
      expect(wqi).toBeLessThan(50);

      // Get classification
      const wqc = getWQC(wqi);
      expect(['Excellent', 'Good']).toContain(wqc.classification);

      // Check alerts
      const alerts = checkAlerts(excellentData);
      expect(alerts.length).toBe(0);

      // Generate predictions (needs historical data)
      const historicalData = [excellentData, excellentData, excellentData];
      const predictions = generatePredictions(historicalData);
      expect(predictions.length).toBeGreaterThan(0);
    });

    it('should perform complete water quality analysis for poor water', () => {
      const poorData: WaterQualityData = {
        ph: 9.2,
        turbidity: 20,
        tds: 700,
        temperature: 35,
        do: 3.5,
        bod: 10,
        cod: 35,
        nitrates: 40,
        chlorides: 450,
        hardness: 450,
        alkalinity: 250,
        ec: 1500,
        totalColiform: 4000,
        fecalColiform: 50,
      };

      // Calculate WQI
      const wqi = calculateWQI(poorData);
      expect(wqi).toBeGreaterThan(50);

      // Get classification
      const wqc = getWQC(wqi);
      expect(['Poor', 'Very Poor', 'Unsuitable']).toContain(wqc.classification);

      // Check alerts - should have multiple
      const alerts = checkAlerts(poorData);
      expect(alerts.length).toBeGreaterThan(3);

      // Verify critical alerts
      const criticalAlerts = alerts.filter(a => a.severity === 'critical');
      expect(criticalAlerts.length).toBeGreaterThan(0);
    });

    it('should handle mixed water quality with some good and some poor parameters', () => {
      const mixedData: WaterQualityData = {
        ph: 7.5,           // Good
        turbidity: 15,     // Warning
        tds: 300,          // Good
        temperature: 28,   // Good
        do: 4.5,           // Warning
        bod: 2,            // Excellent
        cod: 6,            // Good
        nitrates: 8,       // Excellent
      };

      const wqi = calculateWQI(mixedData);
      const wqc = getWQC(wqi);
      const alerts = checkAlerts(mixedData);

      expect(wqi).toBeGreaterThanOrEqual(0);
      expect(wqc.classification).toBeDefined();
      expect(alerts.length).toBeGreaterThan(0); // Should have some warnings
    });
  });

  describe('Trend analysis and predictions', () => {
    it('should detect improving water quality trend', () => {
      const improvingTrend: WaterQualityData[] = [
        { ph: 8.5, turbidity: 15, tds: 500, temperature: 32, do: 4 },
        { ph: 8.0, turbidity: 12, tds: 450, temperature: 30, do: 5 },
        { ph: 7.5, turbidity: 10, tds: 400, temperature: 28, do: 6 },
        { ph: 7.2, turbidity: 8, tds: 350, temperature: 26, do: 7 },
        { ph: 7.0, turbidity: 5, tds: 300, temperature: 25, do: 8 },
      ];

      const predictions = generatePredictions(improvingTrend);
      expect(predictions.length).toBeGreaterThan(0);

      // At least some parameters should show improvement
      const improvingParams = predictions.filter(p => p.trend === 'improving');
      expect(improvingParams.length).toBeGreaterThan(0);
    });

    it('should detect declining water quality trend', () => {
      const decliningTrend: WaterQualityData[] = [
        { ph: 7.0, turbidity: 3, tds: 200, temperature: 24, do: 8 },
        { ph: 7.3, turbidity: 5, tds: 250, temperature: 26, do: 7 },
        { ph: 7.6, turbidity: 8, tds: 300, temperature: 28, do: 6 },
        { ph: 8.0, turbidity: 12, tds: 400, temperature: 30, do: 5 },
        { ph: 8.5, turbidity: 15, tds: 500, temperature: 32, do: 4 },
      ];

      const predictions = generatePredictions(decliningTrend);
      expect(predictions.length).toBeGreaterThan(0);

      // Should detect declining trend in some parameters
      const decliningParams = predictions.filter(p => p.trend === 'declining');
      expect(decliningParams.length).toBeGreaterThan(0);
    });

    it('should detect stable water quality', () => {
      const stableTrend: WaterQualityData[] = [
        { ph: 7.2, turbidity: 3, tds: 200, temperature: 25, do: 7 },
        { ph: 7.2, turbidity: 3, tds: 200, temperature: 25, do: 7 },
        { ph: 7.2, turbidity: 3, tds: 200, temperature: 25, do: 7 },
        { ph: 7.2, turbidity: 3, tds: 200, temperature: 25, do: 7 },
      ];

      const predictions = generatePredictions(stableTrend);
      const stableParams = predictions.filter(p => p.trend === 'stable');
      
      // Most parameters should be stable
      expect(stableParams.length).toBeGreaterThan(0);
    });
  });

  describe('Edge cases and boundary conditions', () => {
    it('should handle extreme values correctly', () => {
      const extremeData: WaterQualityData = {
        ph: 14,
        turbidity: 1000,
        tds: 5000,
        temperature: 60,
        do: 0,
      };

      const wqi = calculateWQI(extremeData);
      const wqc = getWQC(wqi);
      const alerts = checkAlerts(extremeData);

      expect(wqi).toBeGreaterThan(100);
      expect(wqc.classification).toBe('Unsuitable');
      expect(alerts.length).toBeGreaterThan(4);
    });

    it('should handle minimum values correctly', () => {
      const minData: WaterQualityData = {
        ph: 0,
        turbidity: 0,
        tds: 0,
        temperature: 0,
        do: 0,
      };

      const wqi = calculateWQI(minData);
      const alerts = checkAlerts(minData);

      expect(typeof wqi).toBe('number');
      expect(alerts.length).toBeGreaterThan(0);
    });

    it('should handle boundary WQI values', () => {
      // Test exact boundary values
      expect(getWQC(25).classification).toBe('Excellent');
      expect(getWQC(25.1).classification).toBe('Good');
      expect(getWQC(50).classification).toBe('Good');
      expect(getWQC(50.1).classification).toBe('Poor');
      expect(getWQC(75).classification).toBe('Poor');
      expect(getWQC(75.1).classification).toBe('Very Poor');
      expect(getWQC(100).classification).toBe('Very Poor');
      expect(getWQC(100.1).classification).toBe('Unsuitable');
    });
  });

  describe('Data consistency and validation', () => {
    it('should maintain consistency between WQI calculation and alerts', () => {
      const testData: WaterQualityData = {
        ph: 7.2,
        turbidity: 3,
        tds: 200,
        temperature: 25,
        do: 7,
      };

      const wqi = calculateWQI(testData);
      const wqc = getWQC(wqi);
      const alerts = checkAlerts(testData);

      // If WQI is excellent, there should be no critical alerts
      if (wqc.classification === 'Excellent') {
        const criticalAlerts = alerts.filter(a => a.severity === 'critical');
        expect(criticalAlerts.length).toBe(0);
      }
    });

    it('should produce consistent results for same input', () => {
      const data: WaterQualityData = {
        ph: 7.5,
        turbidity: 4,
        tds: 250,
        temperature: 26,
        do: 6.5,
      };

      const wqi1 = calculateWQI(data);
      const wqi2 = calculateWQI(data);
      const alerts1 = checkAlerts(data);
      const alerts2 = checkAlerts(data);

      expect(wqi1).toBe(wqi2);
      expect(alerts1.length).toBe(alerts2.length);
    });
  });
});
