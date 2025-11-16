import React from 'react';
import { Card } from '@/components/ui/card';
import { TrendingUp, TrendingDown, Minus, Target } from 'lucide-react';
import type { PredictionData } from '@/lib/waterQualityCalculations';

interface PredictionPanelProps {
  predictions: PredictionData[];
}

export function PredictionPanel({ predictions }: PredictionPanelProps) {
  const getTrendIcon = (trend: PredictionData['trend']) => {
    switch (trend) {
      case 'improving':
        return <TrendingUp className="w-5 h-5 text-green-500" />;
      case 'declining':
        return <TrendingDown className="w-5 h-5 text-red-500" />;
      default:
        return <Minus className="w-5 h-5 text-gray-400" />;
    }
  };

  const getTrendColor = (trend: PredictionData['trend']) => {
    switch (trend) {
      case 'improving':
        return 'text-green-600';
      case 'declining':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  const getTrendBgColor = (trend: PredictionData['trend']) => {
    switch (trend) {
      case 'improving':
        return 'bg-green-50 border-green-200';
      case 'declining':
        return 'bg-red-50 border-red-200';
      default:
        return 'bg-gray-50 border-gray-200';
    }
  };

  return (
    <Card className="p-8 bg-gradient-to-br from-white to-indigo-50/20 shadow-lg hover:shadow-xl transition-all duration-300">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-2 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-lg">
          <Target className="w-5 h-5 text-white" />
        </div>
        <div>
          <h3 className="text-xl font-bold text-gray-900">
            24-Hour Predictions
          </h3>
          <p className="text-sm text-gray-600 mt-0.5">AI-powered forecasting based on trends</p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {predictions.map((prediction, idx) => (
          <div
            key={idx}
            className={`p-6 rounded-xl border-2 ${getTrendBgColor(prediction.trend)} transition-all duration-200 hover:shadow-lg hover:scale-[1.02]`}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                {getTrendIcon(prediction.trend)}
                <span className="font-bold text-gray-900 text-lg">
                  {prediction.parameter}
                </span>
              </div>
              <div className="px-3 py-1 bg-white/80 rounded-full shadow-sm">
                <span className="text-xs font-bold text-gray-700">
                  {prediction.confidence}% confidence
                </span>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="p-4 bg-white/60 rounded-lg">
                <p className="text-xs text-gray-600 font-semibold uppercase tracking-wide mb-1">Current Value</p>
                <p className="text-2xl font-bold text-gray-900">
                  {prediction.current.toFixed(2)}
                </p>
              </div>
              <div className="p-4 bg-white/80 rounded-lg border-2 border-gray-200">
                <p className="text-xs text-gray-600 font-semibold uppercase tracking-wide mb-1">Predicted (24h)</p>
                <p className={`text-2xl font-bold ${getTrendColor(prediction.trend)}`}>
                  {prediction.predicted24h.toFixed(2)}
                </p>
              </div>
            </div>
            
            {/* Progress bar showing change */}
            <div className="mt-4">
              <div className="flex items-center justify-between text-xs font-bold text-gray-700 mb-2">
                <span>Prediction Confidence</span>
                <span className={getTrendColor(prediction.trend)}>
                  {prediction.trend.charAt(0).toUpperCase() + prediction.trend.slice(1)}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3 shadow-inner">
                <div
                  className={`h-3 rounded-full transition-all duration-500 shadow-sm ${
                    prediction.trend === 'improving'
                      ? 'bg-gradient-to-r from-green-500 to-emerald-500'
                      : prediction.trend === 'declining'
                      ? 'bg-gradient-to-r from-red-500 to-orange-500'
                      : 'bg-gradient-to-r from-gray-400 to-gray-500'
                  }`}
                  style={{
                    width: `${Math.min(100, prediction.confidence)}%`
                  }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
      
      <div className="mt-8 p-5 bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-xl">
        <div className="flex items-start gap-3">
          <svg className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div>
            <p className="text-sm text-blue-900 font-semibold mb-1">About these predictions</p>
            <p className="text-xs text-blue-800 leading-relaxed">
              Predictions are generated using machine learning algorithms analyzing historical trends and current conditions. 
              Actual values may vary due to environmental factors, weather changes, and other external influences.
            </p>
          </div>
        </div>
      </div>
    </Card>
  );
}
