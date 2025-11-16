'use client';

import React, { useEffect, useState } from 'react';
import { useUser, UserButton } from '@clerk/nextjs';
import { MetricCard } from '@/components/MetricCard';
import { WQIGauge } from '@/components/WQIGauge';
import { AlertsPanel } from '@/components/AlertsPanel';
import { PredictionPanel } from '@/components/PredictionPanel';
import { HistoricalChart } from '@/components/HistoricalChart';
import {
  calculateWQI,
  getWQC,
  checkAlerts,
  generatePredictions,
  getParameterStatus,
  type WaterQualityData,
  type Alert,
  type PredictionData
} from '@/lib/waterQualityCalculations';
import { Droplets, Wind, ThermometerSun, Activity, Gauge, Zap, Beaker, Leaf, CloudRain, Gem, Waves, Bug, User } from 'lucide-react';
import { Card } from '@/components/ui/card';

interface WaterQualityReading {
  id: number;
  location: string;
  ph: number;
  turbidity: number;
  tds: number;
  temperature: number;
  do: number;
  bod?: number;
  cod?: number;
  nitrates?: number;
  chlorides?: number;
  hardness?: number;
  alkalinity?: number;
  ec?: number;
  totalColiform?: number;
  fecalColiform?: number;
  wqi?: number;
  createdAt: string;
}

interface DashboardData {
  latest: WaterQualityReading | null;
  historical: WaterQualityReading[];
}

export default function Dashboard() {
  const { user, isLoaded } = useUser();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

  const fetchDashboardData = async () => {
    try {
      const response = await fetch('/api/dashboard');
      const result = await response.json();
      
      if (result.success) {
        setData(result.data);
        setLastUpdated(new Date());
        setError(null);
      } else {
        setError(result.error || 'Failed to fetch data');
      }
    } catch (err) {
      setError('Network error: Unable to fetch data');
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    
    // Auto-refresh every 30 seconds
    const interval = setInterval(fetchDashboardData, 30000);
    
    return () => clearInterval(interval);
  }, []);

  if (!isLoaded || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mb-4"></div>
          <p className="text-gray-600 text-lg font-medium">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error || !data || !data.latest) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 flex items-center justify-center">
        <Card className="p-8 max-w-md">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-100 mb-4">
              <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">No Data Available</h2>
            <p className="text-gray-600 mb-4">{error || 'No water quality readings found in the database.'}</p>
            <button
              onClick={fetchDashboardData}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Retry
            </button>
          </div>
        </Card>
      </div>
    );
  }

  const currentData: WaterQualityData = {
    ph: data.latest.ph,
    turbidity: data.latest.turbidity,
    tds: data.latest.tds,
    temperature: data.latest.temperature,
    do: data.latest.do,
    bod: data.latest.bod,
    cod: data.latest.cod,
    nitrates: data.latest.nitrates,
    chlorides: data.latest.chlorides,
    hardness: data.latest.hardness,
    alkalinity: data.latest.alkalinity,
    ec: data.latest.ec,
    totalColiform: data.latest.totalColiform,
    fecalColiform: data.latest.fecalColiform
  };

  const wqi = calculateWQI(currentData);
  const wqc = getWQC(wqi);
  const alerts = checkAlerts(currentData);
  
  const historicalDataForPredictions = data.historical.map(reading => ({
    ph: reading.ph,
    turbidity: reading.turbidity,
    tds: reading.tds,
    temperature: reading.temperature,
    do: reading.do
  }));
  
  const predictions = generatePredictions(historicalDataForPredictions);

  const chartData = data.historical.map(reading => ({
    timestamp: new Date(reading.createdAt).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }),
    ph: reading.ph,
    turbidity: reading.turbidity,
    temperature: reading.temperature,
    do: reading.do,
    tds: reading.tds
  }));

  const phStatus = getParameterStatus('ph', currentData.ph);
  const doStatus = getParameterStatus('do', currentData.do);
  const turbidityStatus = getParameterStatus('turbidity', currentData.turbidity);
  const temperatureStatus = getParameterStatus('temperature', currentData.temperature);
  const tdsStatus = getParameterStatus('tds', currentData.tds);
  
  // New parameter statuses
  const bodStatus = currentData.bod !== undefined ? getParameterStatus('bod', currentData.bod) : null;
  const codStatus = currentData.cod !== undefined ? getParameterStatus('cod', currentData.cod) : null;
  const nitratesStatus = currentData.nitrates !== undefined ? getParameterStatus('nitrates', currentData.nitrates) : null;
  const chloridesStatus = currentData.chlorides !== undefined ? getParameterStatus('chlorides', currentData.chlorides) : null;
  const hardnessStatus = currentData.hardness !== undefined ? getParameterStatus('hardness', currentData.hardness) : null;
  const alkalinityStatus = currentData.alkalinity !== undefined ? getParameterStatus('alkalinity', currentData.alkalinity) : null;
  const ecStatus = currentData.ec !== undefined ? getParameterStatus('ec', currentData.ec) : null;
  const totalColiformStatus = currentData.totalColiform !== undefined ? getParameterStatus('totalColiform', currentData.totalColiform) : null;
  const fecalColiformStatus = currentData.fecalColiform !== undefined ? getParameterStatus('fecalColiform', currentData.fecalColiform) : null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-cyan-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-gray-200/50 shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-2.5 bg-gradient-to-br from-blue-600 to-cyan-600 rounded-xl shadow-lg">
                <Droplets className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-900 to-cyan-700 bg-clip-text text-transparent">
                  Water Quality Monitoring
                </h1>
                <div className="flex items-center gap-2 mt-1">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <p className="text-sm text-gray-600 font-medium">
                    {data.latest.location}
                  </p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-6">
              <div className="text-right hidden md:block">
                <div className="text-xs text-gray-500 uppercase tracking-wide font-semibold">Last Updated</div>
                <div className="text-sm font-semibold text-gray-900 mt-0.5">
                  {lastUpdated.toLocaleString('en-US', { 
                    month: 'short', 
                    day: 'numeric', 
                    hour: '2-digit', 
                    minute: '2-digit' 
                  })}
                </div>
                <button
                  onClick={fetchDashboardData}
                  className="mt-2 px-3 py-1.5 text-xs font-semibold bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-lg hover:from-blue-700 hover:to-cyan-700 transition-all duration-200 shadow-md hover:shadow-lg"
                >
                  Refresh Data
                </button>
              </div>
              
              {/* User Menu with Clerk UserButton */}
              <div className="flex items-center gap-3 pl-6 border-l border-gray-200">
                <span className="text-sm text-gray-700 font-medium hidden lg:inline">
                  {user?.firstName || user?.emailAddresses[0]?.emailAddress?.split('@')[0] || "User"}
                </span>
                <UserButton 
                  appearance={{
                    elements: {
                      avatarBox: "w-10 h-10 shadow-md",
                      userButtonPopoverCard: "shadow-xl",
                    }
                  }}
                  userProfileMode="navigation"
                  userProfileUrl="/user-profile"
                />
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Key Metrics Cards */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Real-Time Sensor Readings</h2>
              <p className="text-sm text-gray-600 mt-1">Live data from monitoring sensors</p>
            </div>
            <div className="px-3 py-1.5 bg-green-100 text-green-700 text-xs font-semibold rounded-full flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              LIVE
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <MetricCard
              title="pH Level"
              value={currentData.ph}
              unit="pH"
              status={phStatus.status as any}
              statusColor={phStatus.color}
              icon={<Activity className="w-5 h-5" />}
            />
            <MetricCard
              title="Dissolved Oxygen"
              value={currentData.do}
              unit="mg/L"
              status={doStatus.status as any}
              statusColor={doStatus.color}
              icon={<Wind className="w-5 h-5" />}
            />
            <MetricCard
              title="Turbidity"
              value={currentData.turbidity}
              unit="NTU"
              status={turbidityStatus.status as any}
              statusColor={turbidityStatus.color}
              icon={<Droplets className="w-5 h-5" />}
            />
            <MetricCard
              title="Temperature"
              value={currentData.temperature}
              unit="°C"
              status={temperatureStatus.status as any}
              statusColor={temperatureStatus.color}
              icon={<ThermometerSun className="w-5 h-5" />}
            />
            <MetricCard
              title="TDS"
              value={currentData.tds}
              unit="mg/L"
              status={tdsStatus.status as any}
              statusColor={tdsStatus.color}
              icon={<Gauge className="w-5 h-5" />}
            />
          </div>
        </section>

        {/* Extended Water Quality Parameters */}
        {(currentData.bod !== undefined || currentData.cod !== undefined || currentData.nitrates !== undefined) && (
          <section>
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Extended Water Quality Parameters</h2>
              <p className="text-sm text-gray-600 mt-1">Comprehensive chemical and biological analysis</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {currentData.bod !== undefined && bodStatus && (
                <MetricCard
                  title="BOD"
                  value={currentData.bod}
                  unit="mg/L"
                  status={bodStatus.status as any}
                  statusColor={bodStatus.color}
                  icon={<Beaker className="w-5 h-5" />}
                />
              )}
              {currentData.cod !== undefined && codStatus && (
                <MetricCard
                  title="COD"
                  value={currentData.cod}
                  unit="mg/L"
                  status={codStatus.status as any}
                  statusColor={codStatus.color}
                  icon={<Beaker className="w-5 h-5" />}
                />
              )}
              {currentData.nitrates !== undefined && nitratesStatus && (
                <MetricCard
                  title="Nitrates"
                  value={currentData.nitrates}
                  unit="mg/L"
                  status={nitratesStatus.status as any}
                  statusColor={nitratesStatus.color}
                  icon={<Leaf className="w-5 h-5" />}
                />
              )}
              {currentData.chlorides !== undefined && chloridesStatus && (
                <MetricCard
                  title="Chlorides"
                  value={currentData.chlorides}
                  unit="mg/L"
                  status={chloridesStatus.status as any}
                  statusColor={chloridesStatus.color}
                  icon={<CloudRain className="w-5 h-5" />}
                />
              )}
              {currentData.hardness !== undefined && hardnessStatus && (
                <MetricCard
                  title="Hardness"
                  value={currentData.hardness}
                  unit="mg/L"
                  status={hardnessStatus.status as any}
                  statusColor={hardnessStatus.color}
                  icon={<Gem className="w-5 h-5" />}
                />
              )}
              {currentData.alkalinity !== undefined && alkalinityStatus && (
                <MetricCard
                  title="Alkalinity"
                  value={currentData.alkalinity}
                  unit="mg/L"
                  status={alkalinityStatus.status as any}
                  statusColor={alkalinityStatus.color}
                  icon={<Waves className="w-5 h-5" />}
                />
              )}
              {currentData.ec !== undefined && ecStatus && (
                <MetricCard
                  title="Conductivity"
                  value={currentData.ec}
                  unit="µS/cm"
                  status={ecStatus.status as any}
                  statusColor={ecStatus.color}
                  icon={<Zap className="w-5 h-5" />}
                />
              )}
              {currentData.totalColiform !== undefined && totalColiformStatus && (
                <MetricCard
                  title="Total Coliform"
                  value={currentData.totalColiform}
                  unit="MPN/100ml"
                  status={totalColiformStatus.status as any}
                  statusColor={totalColiformStatus.color}
                  icon={<Bug className="w-5 h-5" />}
                />
              )}
              {currentData.fecalColiform !== undefined && fecalColiformStatus && (
                <MetricCard
                  title="Fecal Coliform"
                  value={currentData.fecalColiform}
                  unit="MPN/100ml"
                  status={fecalColiformStatus.status as any}
                  statusColor={fecalColiformStatus.color}
                  icon={<Bug className="w-5 h-5" />}
                />
              )}
            </div>
          </section>
        )}

        {/* WQI Gauge and Alerts */}
        <section>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <WQIGauge
              wqi={wqi}
              classification={wqc.classification}
              color={wqc.color}
            />
            <AlertsPanel alerts={alerts} />
          </div>
        </section>

        {/* Historical Chart */}
        <section>
          <HistoricalChart data={chartData} />
        </section>

        {/* Predictions */}
        <section>
          <PredictionPanel predictions={predictions} />
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-gradient-to-br from-gray-900 to-gray-800 border-t border-gray-700 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-blue-600 to-cyan-600 rounded-lg">
                <Droplets className="w-5 h-5 text-white" />
              </div>
              <div className="text-left">
                <p className="text-white font-semibold">Water Quality Monitoring System</p>
                <p className="text-gray-400 text-xs">© 2025 All Rights Reserved</p>
              </div>
            </div>
            <div className="text-center md:text-right">
              <div className="flex items-center gap-2 text-gray-300 text-sm">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span>Auto-refresh enabled • Updates every 30 seconds</span>
              </div>
              <p className="text-gray-500 text-xs mt-1">Real-time environmental monitoring</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
