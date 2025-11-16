import {
  calculateWQI,
  getWQC,
  checkAlerts,
  generatePredictions,
  getParameterStatus,
  type WaterQualityData,
} from '@/lib/waterQualityCalculations';

describe('Water Quality Calculations - Unit Tests', () => {
  describe('calculateWQI', () => {
    it('should calculate WQI for excellent water quality', () => {
      const data: WaterQualityData = {
        ph: 7.2,
        turbidity: 2,
        tds: 150,
        temperature: 25,
        do: 8,
      };
      
      const wqi = calculateWQI(data);
      expect(wqi).toBeGreaterThanOrEqual(0);
      expect(wqi).toBeLessThan(50);
    });

    it('should calculate WQI for poor water quality', () => {
      const data: WaterQualityData = {
        ph: 9.5,
        turbidity: 30,
        tds: 800,
        temperature: 38,
        do: 3,
      };
      
      const wqi = calculateWQI(data);
      expect(wqi).toBeGreaterThan(50);
    });

    it('should handle optional parameters when provided', () => {
      const data: WaterQualityData = {
        ph: 7.0,
        turbidity: 3,
        tds: 200,
        temperature: 25,
        do: 7,
        bod: 2,
        cod: 5,
        nitrates: 8,
        chlorides: 100,
        hardness: 120,
        alkalinity: 100,
        ec: 400,
        totalColiform: 20,
        fecalColiform: 0,
      };
      
      const wqi = calculateWQI(data);
      expect(wqi).toBeGreaterThanOrEqual(0);
      expect(typeof wqi).toBe('number');
    });

    it('should handle missing optional parameters', () => {
      const data: WaterQualityData = {
        ph: 7.5,
        turbidity: 4,
        tds: 250,
        temperature: 26,
        do: 6.5,
      };
      
      const wqi = calculateWQI(data);
      expect(wqi).toBeGreaterThanOrEqual(0);
      expect(typeof wqi).toBe('number');
    });
  });

  describe('getWQC', () => {
    it('should return Excellent for WQI 0-25', () => {
      const result = getWQC(20);
      expect(result.classification).toBe('Excellent');
      expect(result.color).toBe('#10b981');
    });

    it('should return Good for WQI 26-50', () => {
      const result = getWQC(40);
      expect(result.classification).toBe('Good');
      expect(result.color).toBe('#3b82f6');
    });

    it('should return Poor for WQI 51-75', () => {
      const result = getWQC(60);
      expect(result.classification).toBe('Poor');
      expect(result.color).toBe('#f59e0b');
    });

    it('should return Very Poor for WQI 76-100', () => {
      const result = getWQC(85);
      expect(result.classification).toBe('Very Poor');
      expect(result.color).toBe('#f97316');
    });

    it('should return Unsuitable for WQI > 100', () => {
      const result = getWQC(120);
      expect(result.classification).toBe('Unsuitable');
      expect(result.color).toBe('#ef4444');
    });

    it('should handle boundary values correctly', () => {
      expect(getWQC(25).classification).toBe('Excellent');
      expect(getWQC(26).classification).toBe('Good');
      expect(getWQC(50).classification).toBe('Good');
      expect(getWQC(51).classification).toBe('Poor');
    });
  });

  describe('checkAlerts', () => {
    it('should not generate alerts for normal water quality', () => {
      const data: WaterQualityData = {
        ph: 7.2,
        turbidity: 3,
        tds: 200,
        temperature: 25,
        do: 7,
      };
      
      const alerts = checkAlerts(data);
      expect(alerts).toHaveLength(0);
    });

    it('should generate pH alert for low pH', () => {
      const data: WaterQualityData = {
        ph: 5.5,
        turbidity: 3,
        tds: 200,
        temperature: 25,
        do: 7,
      };
      
      const alerts = checkAlerts(data);
      expect(alerts.length).toBeGreaterThan(0);
      expect(alerts[0].parameter).toBe('pH');
      expect(alerts[0].severity).toBe('critical');
    });

    it('should generate pH alert for high pH', () => {
      const data: WaterQualityData = {
        ph: 9.2,
        turbidity: 3,
        tds: 200,
        temperature: 25,
        do: 7,
      };
      
      const alerts = checkAlerts(data);
      const phAlert = alerts.find(a => a.parameter === 'pH');
      expect(phAlert).toBeDefined();
      expect(phAlert?.severity).toBe('warning');
    });

    it('should generate DO alert for low dissolved oxygen', () => {
      const data: WaterQualityData = {
        ph: 7.2,
        turbidity: 3,
        tds: 200,
        temperature: 25,
        do: 2.5,
      };
      
      const alerts = checkAlerts(data);
      const doAlert = alerts.find(a => a.parameter === 'Dissolved Oxygen');
      expect(doAlert).toBeDefined();
      expect(doAlert?.severity).toBe('critical');
    });

    it('should generate turbidity alert for high turbidity', () => {
      const data: WaterQualityData = {
        ph: 7.2,
        turbidity: 30,
        tds: 200,
        temperature: 25,
        do: 7,
      };
      
      const alerts = checkAlerts(data);
      const turbidityAlert = alerts.find(a => a.parameter === 'Turbidity');
      expect(turbidityAlert).toBeDefined();
      expect(turbidityAlert?.severity).toBe('critical');
    });

    it('should generate multiple alerts for multiple issues', () => {
      const data: WaterQualityData = {
        ph: 9.5,
        turbidity: 15,
        tds: 950,
        temperature: 42,
        do: 3,
      };
      
      const alerts = checkAlerts(data);
      expect(alerts.length).toBeGreaterThan(3);
    });

    it('should generate alert for fecal coliform presence', () => {
      const data: WaterQualityData = {
        ph: 7.2,
        turbidity: 3,
        tds: 200,
        temperature: 25,
        do: 7,
        fecalColiform: 50,
      };
      
      const alerts = checkAlerts(data);
      const fecalAlert = alerts.find(a => a.parameter === 'Fecal Coliform');
      expect(fecalAlert).toBeDefined();
      expect(fecalAlert?.severity).toBe('warning');
    });

    it('should include timestamp and unique ID in alerts', () => {
      const data: WaterQualityData = {
        ph: 5.0,
        turbidity: 3,
        tds: 200,
        temperature: 25,
        do: 7,
      };
      
      const alerts = checkAlerts(data);
      expect(alerts[0].id).toBeDefined();
      expect(alerts[0].timestamp).toBeInstanceOf(Date);
      expect(alerts[0].message).toBeDefined();
    });
  });

  describe('generatePredictions', () => {
    it('should return empty array for insufficient data', () => {
      const historicalData: WaterQualityData[] = [];
      const predictions = generatePredictions(historicalData);
      expect(predictions).toHaveLength(0);
    });

    it('should return empty array for single data point', () => {
      const historicalData: WaterQualityData[] = [
        { ph: 7.2, turbidity: 3, tds: 200, temperature: 25, do: 7 }
      ];
      const predictions = generatePredictions(historicalData);
      expect(predictions).toHaveLength(0);
    });

    it('should generate predictions for core parameters', () => {
      const historicalData: WaterQualityData[] = [
        { ph: 7.0, turbidity: 3, tds: 200, temperature: 24, do: 7 },
        { ph: 7.1, turbidity: 3.5, tds: 210, temperature: 25, do: 6.8 },
        { ph: 7.2, turbidity: 4, tds: 220, temperature: 26, do: 6.5 },
      ];
      
      const predictions = generatePredictions(historicalData);
      expect(predictions.length).toBeGreaterThan(0);
      
      predictions.forEach(pred => {
        expect(pred).toHaveProperty('parameter');
        expect(pred).toHaveProperty('current');
        expect(pred).toHaveProperty('predicted24h');
        expect(pred).toHaveProperty('trend');
        expect(pred).toHaveProperty('confidence');
        expect(['improving', 'stable', 'declining']).toContain(pred.trend);
        expect(pred.confidence).toBeGreaterThan(0);
        expect(pred.confidence).toBeLessThanOrEqual(100);
      });
    });

    it('should calculate trend direction correctly', () => {
      const improvingData: WaterQualityData[] = [
        { ph: 8.0, turbidity: 10, tds: 400, temperature: 30, do: 5 },
        { ph: 7.8, turbidity: 8, tds: 350, temperature: 28, do: 6 },
        { ph: 7.5, turbidity: 6, tds: 300, temperature: 26, do: 7 },
      ];
      
      const predictions = generatePredictions(improvingData);
      expect(predictions.length).toBeGreaterThan(0);
    });
  });

  describe('getParameterStatus', () => {
    it('should return Excellent for optimal pH', () => {
      const status = getParameterStatus('ph', 7.2);
      expect(status.status).toBe('Excellent');
      expect(status.color).toBe('#10b981');
    });

    it('should return Good for acceptable pH', () => {
      const status = getParameterStatus('ph', 6.2);
      expect(status.status).toBe('Good');
      expect(status.color).toBe('#3b82f6');
    });

    it('should return Poor for bad pH', () => {
      const status = getParameterStatus('ph', 5.0);
      expect(status.status).toBe('Poor');
      expect(status.color).toBe('#ef4444');
    });

    it('should return Excellent for high DO', () => {
      const status = getParameterStatus('do', 8);
      expect(status.status).toBe('Excellent');
      expect(status.color).toBe('#10b981');
    });

    it('should return Poor for low DO', () => {
      const status = getParameterStatus('do', 2);
      expect(status.status).toBe('Poor');
      expect(status.color).toBe('#ef4444');
    });

    it('should return Unknown for invalid parameter', () => {
      const status = getParameterStatus('invalid', 100);
      expect(status.status).toBe('Unknown');
      expect(status.color).toBe('#6b7280');
    });

    it('should handle all extended parameters', () => {
      const parameters = ['bod', 'cod', 'nitrates', 'chlorides', 'hardness', 'alkalinity', 'ec', 'totalColiform'];
      
      parameters.forEach(param => {
        const status = getParameterStatus(param, 5);
        expect(status).toHaveProperty('status');
        expect(status).toHaveProperty('color');
      });
    });
  });
});
