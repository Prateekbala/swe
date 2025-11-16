import React from 'react';
import { Card } from '@/components/ui/card';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: number;
  unit: string;
  status: 'Excellent' | 'Good' | 'Fair' | 'Poor';
  statusColor: string;
  trend?: 'up' | 'down' | 'stable';
  icon?: React.ReactNode;
}

export function MetricCard({
  title,
  value,
  unit,
  status,
  statusColor,
  trend = 'stable',
  icon
}: MetricCardProps) {
  const getTrendIcon = () => {
    switch (trend) {
      case 'up':
        return <TrendingUp className="w-4 h-4 text-red-500" />;
      case 'down':
        return <TrendingDown className="w-4 h-4 text-green-500" />;
      default:
        return <Minus className="w-4 h-4 text-gray-400" />;
    }
  };

  return (
    <Card className="relative overflow-hidden group hover:shadow-xl transition-all duration-300 border border-gray-200/50 bg-white/50 backdrop-blur-sm">
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 to-cyan-50/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      
      <div className="relative p-5">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            {icon && (
              <div className="p-2.5 bg-gradient-to-br from-blue-600 to-cyan-600 rounded-lg shadow-md group-hover:shadow-lg transition-shadow duration-300">
                <div className="text-white">{icon}</div>
              </div>
            )}
            <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">{title}</h3>
          </div>
          <div className="opacity-70 group-hover:opacity-100 transition-opacity duration-300">
            {getTrendIcon()}
          </div>
        </div>
        
        <div className="space-y-3">
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
              {value.toFixed(2)}
            </span>
            <span className="text-sm font-medium text-gray-500">{unit}</span>
          </div>
          
          <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
            <div
              className="h-2.5 w-2.5 rounded-full shadow-sm"
              style={{ backgroundColor: statusColor }}
            />
            <span
              className="text-sm font-semibold"
              style={{ color: statusColor }}
            >
              {status}
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
}
