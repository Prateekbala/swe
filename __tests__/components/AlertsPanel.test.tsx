import React from 'react';
import { render, screen } from '@testing-library/react';
import { AlertsPanel } from '@/components/AlertsPanel';
import type { Alert } from '@/lib/waterQualityCalculations';

describe('AlertsPanel Component - Unit Tests', () => {
  it('should render "No alerts" when alerts array is empty', () => {
    render(<AlertsPanel alerts={[]} />);
    expect(screen.getByText(/no alerts/i)).toBeDefined();
  });

  it('should render critical alerts', () => {
    const alerts: Alert[] = [
      {
        id: '1',
        parameter: 'pH',
        message: 'pH level too low (5.0)',
        severity: 'critical',
        timestamp: new Date(),
      },
    ];

    render(<AlertsPanel alerts={alerts} />);
    expect(screen.getByText('pH')).toBeDefined();
    expect(screen.getByText('pH level too low (5.0)')).toBeDefined();
  });

  it('should render warning alerts', () => {
    const alerts: Alert[] = [
      {
        id: '2',
        parameter: 'Turbidity',
        message: 'High turbidity detected (15 NTU)',
        severity: 'warning',
        timestamp: new Date(),
      },
    ];

    render(<AlertsPanel alerts={alerts} />);
    expect(screen.getByText('Turbidity')).toBeDefined();
    expect(screen.getByText('High turbidity detected (15 NTU)')).toBeDefined();
  });

  it('should render multiple alerts', () => {
    const alerts: Alert[] = [
      {
        id: '1',
        parameter: 'pH',
        message: 'pH too low',
        severity: 'critical',
        timestamp: new Date(),
      },
      {
        id: '2',
        parameter: 'DO',
        message: 'Low dissolved oxygen',
        severity: 'warning',
        timestamp: new Date(),
      },
      {
        id: '3',
        parameter: 'Temperature',
        message: 'Temperature too high',
        severity: 'warning',
        timestamp: new Date(),
      },
    ];

    render(<AlertsPanel alerts={alerts} />);
    expect(screen.getByText('pH')).toBeDefined();
    expect(screen.getByText('DO')).toBeDefined();
    expect(screen.getByText('Temperature')).toBeDefined();
  });

  it('should render info severity alerts', () => {
    const alerts: Alert[] = [
      {
        id: '1',
        parameter: 'System',
        message: 'System update available',
        severity: 'info',
        timestamp: new Date(),
      },
    ];

    render(<AlertsPanel alerts={alerts} />);
    expect(screen.getByText('System')).toBeDefined();
    expect(screen.getByText('System update available')).toBeDefined();
  });
});
