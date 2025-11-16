import React from 'react';
import { Card } from '@/components/ui/card';

interface WQIGaugeProps {
  wqi: number;
  classification: string;
  color: string;
}

export function WQIGauge({ wqi, classification, color }: WQIGaugeProps) {
  // Calculate the angle for the needle (0-180 degrees)
  // WQI 0 should be at -90° (left), WQI 100 should be at 90° (right)
  const angle = -90 + (wqi / 100) * 180;
  
  // Define color segments for the gauge
  const segments = [
    { color: '#ef4444', start: 0, end: 25, label: 'Very Poor' },
    { color: '#f97316', start: 25, end: 50, label: 'Poor' },
    { color: '#f59e0b', start: 50, end: 70, label: 'Fair' },
    { color: '#3b82f6', start: 70, end: 90, label: 'Good' },
    { color: '#10b981', start: 90, end: 100, label: 'Excellent' }
  ];

  return (
    <Card className="p-8 bg-gradient-to-br from-white to-blue-50/30 shadow-lg hover:shadow-xl transition-all duration-300">
      <div className="flex items-center justify-center gap-3 mb-8">
        <div className="p-2 bg-gradient-to-br from-blue-600 to-cyan-600 rounded-lg">
          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
        </div>
        <h3 className="text-xl font-bold text-gray-900">
          Water Quality Index
        </h3>
      </div>
      
      <div className="relative w-full max-w-sm mx-auto">
        {/* SVG Gauge */}
        <svg viewBox="0 0 200 120" className="w-full drop-shadow-md">
          {/* Background arc segments */}
          {segments.map((segment, idx) => {
            const startAngle = (segment.start / 100) * 180;
            const endAngle = (segment.end / 100) * 180;
            const largeArc = endAngle - startAngle > 180 ? 1 : 0;
            
            const startX = 100 + 80 * Math.cos((startAngle - 90) * Math.PI / 180);
            const startY = 100 + 80 * Math.sin((startAngle - 90) * Math.PI / 180);
            const endX = 100 + 80 * Math.cos((endAngle - 90) * Math.PI / 180);
            const endY = 100 + 80 * Math.sin((endAngle - 90) * Math.PI / 180);
            
            return (
              <path
                key={idx}
                d={`M ${startX} ${startY} A 80 80 0 ${largeArc} 1 ${endX} ${endY}`}
                fill="none"
                stroke={segment.color}
                strokeWidth="14"
                strokeLinecap="round"
                opacity="0.9"
              />
            );
          })}
          
          {/* Needle */}
          <g transform={`rotate(${angle} 100 100)`}>
            <line
              x1="100"
              y1="100"
              x2="100"
              y2="25"
              stroke="#1f2937"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <circle cx="100" cy="100" r="7" fill="#1f2937" />
          </g>
          
          {/* Center circle */}
          <circle cx="100" cy="100" r="5" fill="white" />
          
          {/* Scale markers */}
          {[0, 25, 50, 75, 100].map((value) => {
            const valueAngle = (value / 100) * 180 - 90;
            const x = 100 + 68 * Math.cos(valueAngle * Math.PI / 180);
            const y = 100 + 68 * Math.sin(valueAngle * Math.PI / 180);
            
            return (
              <text
                key={value}
                x={x}
                y={y}
                textAnchor="middle"
                dominantBaseline="middle"
                className="text-xs fill-gray-600 font-bold"
              >
                {value}
              </text>
            );
          })}
        </svg>
        
        {/* WQI Value and Classification */}
        <div className="text-center mt-6">
          <div className="inline-block px-6 py-3 bg-white rounded-2xl shadow-md">
            <div className="text-6xl font-bold mb-1" style={{ color }}>
              {wqi.toFixed(1)}
            </div>
            <div className="text-sm text-gray-500 font-medium uppercase tracking-wider">WQI Score</div>
          </div>
          <div className="mt-4 px-4 py-2 rounded-lg inline-block" style={{ backgroundColor: `${color}20` }}>
            <div className="text-xl font-bold" style={{ color }}>
              {classification}
            </div>
          </div>
          <div className="text-sm text-gray-600 mt-2 font-medium">
            Water Quality Classification
          </div>
        </div>
      </div>
      
      {/* Legend */}
      <div className="mt-8 pt-6 border-t border-gray-200">
        <div className="grid grid-cols-5 gap-3 text-xs">
          {segments.map((segment, idx) => (
            <div key={idx} className="text-center">
              <div
                className="h-2.5 rounded-full mb-2 shadow-sm"
                style={{ backgroundColor: segment.color }}
              />
              <div className="text-gray-700 font-semibold">{segment.label}</div>
              <div className="text-gray-500 text-[10px] mt-0.5">
                {segment.start}-{segment.end}
              </div>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}
