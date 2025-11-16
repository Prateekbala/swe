import React from 'react';
import { render, screen } from '@testing-library/react';
import { WQIGauge } from '@/components/WQIGauge';

describe('WQIGauge Component - Unit Tests', () => {
  it('should render WQI gauge with excellent classification', () => {
    render(
      <WQIGauge
        wqi={20}
        classification="Excellent"
        color="#10b981"
      />
    );

    expect(screen.getByText('20')).toBeDefined();
    expect(screen.getByText('Excellent')).toBeDefined();
  });

  it('should render WQI gauge with good classification', () => {
    render(
      <WQIGauge
        wqi={40}
        classification="Good"
        color="#3b82f6"
      />
    );

    expect(screen.getByText('40')).toBeDefined();
    expect(screen.getByText('Good')).toBeDefined();
  });

  it('should render WQI gauge with poor classification', () => {
    render(
      <WQIGauge
        wqi={65}
        classification="Poor"
        color="#f59e0b"
      />
    );

    expect(screen.getByText('65')).toBeDefined();
    expect(screen.getByText('Poor')).toBeDefined();
  });

  it('should render WQI gauge with unsuitable classification', () => {
    render(
      <WQIGauge
        wqi={120}
        classification="Unsuitable"
        color="#ef4444"
      />
    );

    expect(screen.getByText('120')).toBeDefined();
    expect(screen.getByText('Unsuitable')).toBeDefined();
  });

  it('should display decimal WQI values', () => {
    render(
      <WQIGauge
        wqi={45.5}
        classification="Good"
        color="#3b82f6"
      />
    );

    expect(screen.getByText('45.5')).toBeDefined();
  });
});
