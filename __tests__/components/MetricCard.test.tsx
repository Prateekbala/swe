import React from 'react';
import { render, screen } from '@testing-library/react';
import { MetricCard } from '@/components/MetricCard';
import { Activity } from 'lucide-react';

describe('MetricCard Component - Unit Tests', () => {
  it('should render metric card with all props', () => {
    render(
      <MetricCard
        title="pH Level"
        value={7.2}
        unit="pH"
        status="Excellent"
        statusColor="#10b981"
        icon={<Activity className="w-5 h-5" />}
      />
    );

    expect(screen.getByText('pH Level')).toBeDefined();
    expect(screen.getByText('7.20')).toBeDefined();
    expect(screen.getByText('pH')).toBeDefined();
  });

  it('should render with fair status', () => {
    render(
      <MetricCard
        title="Turbidity"
        value={15.5}
        unit="NTU"
        status="Fair"
        statusColor="#f59e0b"
        icon={<Activity className="w-5 h-5" />}
      />
    );

    expect(screen.getByText('Turbidity')).toBeDefined();
    expect(screen.getByText('15.50')).toBeDefined();
  });

  it('should render with poor status', () => {
    render(
      <MetricCard
        title="Dissolved Oxygen"
        value={2.1}
        unit="mg/L"
        status="Poor"
        statusColor="#ef4444"
        icon={<Activity className="w-5 h-5" />}
      />
    );

    expect(screen.getByText('Dissolved Oxygen')).toBeDefined();
    expect(screen.getByText('2.10')).toBeDefined();
  });

  it('should handle decimal values correctly', () => {
    render(
      <MetricCard
        title="Temperature"
        value={25.67}
        unit="°C"
        status="Excellent"
        statusColor="#10b981"
        icon={<Activity className="w-5 h-5" />}
      />
    );

    expect(screen.getByText('25.67')).toBeDefined();
  });

  it('should render icon when provided', () => {
    render(
      <MetricCard
        title="TDS"
        value={200}
        unit="mg/L"
        status="Excellent"
        statusColor="#10b981"
        icon={<Activity data-testid="metric-icon" className="w-5 h-5" />}
      />
    );

    expect(screen.getByTestId('metric-icon')).toBeDefined();
  });
});
