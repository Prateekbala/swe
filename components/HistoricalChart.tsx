import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { ChevronDown } from 'lucide-react';

interface DataPoint {
  timestamp: string;
  ph: number;
  turbidity: number;
  temperature: number;
  do: number;
  tds: number;
}

interface HistoricalChartProps {
  data: DataPoint[];
}

type ParameterType = 'ph' | 'turbidity' | 'temperature' | 'do' | 'tds';

export function HistoricalChart({ data }: HistoricalChartProps) {
  const [selectedParameter, setSelectedParameter] = useState<ParameterType>('ph');

  const parameterConfig: Record<ParameterType, { label: string; color: string; unit: string }> = {
    ph: { label: 'pH Level', color: '#3b82f6', unit: 'pH' },
    turbidity: { label: 'Turbidity', color: '#8b5cf6', unit: 'NTU' },
    temperature: { label: 'Temperature', color: '#f59e0b', unit: '°C' },
    do: { label: 'Dissolved Oxygen', color: '#10b981', unit: 'mg/L' },
    tds: { label: 'Total Dissolved Solids', color: '#06b6d4', unit: 'mg/L' }
  };

  const config = parameterConfig[selectedParameter];

  // Custom tooltip
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-4 border-2 border-gray-200 rounded-xl shadow-xl">
          <p className="text-sm text-gray-600 font-semibold mb-2">{payload[0].payload.timestamp}</p>
          <p className="text-xl font-bold" style={{ color: config.color }}>
            {payload[0].value.toFixed(2)} {config.unit}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <Card className="p-8 bg-gradient-to-br from-white to-purple-50/20 shadow-lg hover:shadow-xl transition-all duration-300">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-br from-purple-600 to-blue-600 rounded-lg">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900">Historical Trends</h3>
            <p className="text-sm text-gray-600 mt-0.5">Parameter analysis over time</p>
          </div>
        </div>
        
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="gap-2 font-semibold border-2 hover:border-purple-300 hover:bg-purple-50 transition-all duration-200">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: config.color }} />
              {config.label}
              <ChevronDown className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            {(Object.keys(parameterConfig) as ParameterType[]).map((param) => (
              <DropdownMenuItem
                key={param}
                onClick={() => setSelectedParameter(param)}
                className="cursor-pointer font-medium"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: parameterConfig[param].color }}
                  />
                  <span>{parameterConfig[param].label}</span>
                </div>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="w-full h-80 bg-white/50 rounded-xl p-4">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={data}
            margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis
              dataKey="timestamp"
              stroke="#6b7280"
              style={{ fontSize: '12px', fontWeight: 600 }}
            />
            <YAxis
              stroke="#6b7280"
              style={{ fontSize: '12px', fontWeight: 600 }}
              label={{
                value: config.unit,
                angle: -90,
                position: 'insideLeft',
                style: { fontSize: '12px', fill: '#6b7280', fontWeight: 600 }
              }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend
              wrapperStyle={{ fontSize: '14px', fontWeight: 600 }}
              iconType="line"
            />
            <Line
              type="monotone"
              dataKey={selectedParameter}
              stroke={config.color}
              strokeWidth={3}
              dot={{ fill: config.color, r: 5, strokeWidth: 2, stroke: '#fff' }}
              activeDot={{ r: 7, strokeWidth: 3, stroke: '#fff' }}
              name={config.label}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Quick stats */}
      <div className="mt-8 grid grid-cols-3 gap-6 pt-6 border-t border-gray-200">
        {data.length > 0 && (() => {
          const values = data.map(d => d[selectedParameter]);
          const min = Math.min(...values);
          const max = Math.max(...values);
          const avg = values.reduce((a, b) => a + b, 0) / values.length;
          
          return (
            <>
              <div className="text-center p-4 bg-blue-50 rounded-xl">
                <p className="text-xs text-blue-700 font-bold uppercase tracking-wide mb-2">Minimum</p>
                <p className="text-2xl font-bold text-blue-600">
                  {min.toFixed(2)}
                </p>
                <p className="text-xs text-blue-600 font-medium mt-1">{config.unit}</p>
              </div>
              <div className="text-center p-4 bg-green-50 rounded-xl">
                <p className="text-xs text-green-700 font-bold uppercase tracking-wide mb-2">Average</p>
                <p className="text-2xl font-bold text-green-600">
                  {avg.toFixed(2)}
                </p>
                <p className="text-xs text-green-600 font-medium mt-1">{config.unit}</p>
              </div>
              <div className="text-center p-4 bg-orange-50 rounded-xl">
                <p className="text-xs text-orange-700 font-bold uppercase tracking-wide mb-2">Maximum</p>
                <p className="text-2xl font-bold text-orange-600">
                  {max.toFixed(2)}
                </p>
                <p className="text-xs text-orange-600 font-medium mt-1">{config.unit}</p>
              </div>
            </>
          );
        })()}
      </div>
    </Card>
  );
}
