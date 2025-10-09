"use client";

import { useEffect, useState } from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

interface WaterQualityData {
  id: number;
  location: string;
  ph: number;
  turbidity: number;
  tds: number;
  temperature: number;
  do: number;
  createdAt: string;
}

export default function Dashboard() {
  const [data, setData] = useState<WaterQualityData[]>([]);
  const [filteredData, setFilteredData] = useState<WaterQualityData[]>([]);
  const [locations, setLocations] = useState<string[]>([]);
  const [selectedLocation, setSelectedLocation] = useState<string | null>(null);

  // Standard water quality thresholds
  const thresholds = {
    ph: { min: 6.5, max: 8.5 }, // WHO standards
    turbidity: { max: 1.0 }, // NTU - WHO standards
    tds: { max: 500 }, // mg/L - WHO standards
    temperature: { min: 15, max: 25 }, // °C - optimal range
    do: { min: 6.0 } // mg/L - minimum for aquatic life
  };

  // Function to check if value is within safe range
  const isValueSafe = (parameter: string, value: number): boolean => {
    switch (parameter) {
      case 'ph':
        return value >= thresholds.ph.min && value <= thresholds.ph.max;
      case 'turbidity':
        return value <= thresholds.turbidity.max;
      case 'tds':
        return value <= thresholds.tds.max;
      case 'temperature':
        return value >= thresholds.temperature.min && value <= thresholds.temperature.max;
      case 'do':
        return value >= thresholds.do.min;
      default:
        return true;
    }
  };

  // Function to get color based on safety
  const getStatusColor = (parameter: string, value: number): string => {
    return isValueSafe(parameter, value) ? '#22C55E' : '#EF4444'; // green : red
  };

  useEffect(() => {
    const fetchData = async () => {
      const res = await fetch('/api/water-quality');
      const json = await res.json();
      setData(json);
      setFilteredData(json);
      const uniqueLocations = Array.from(new Set(json.map((d: WaterQualityData) => d.location)));
      setLocations(uniqueLocations as string[]);
    };
    fetchData();
  }, []);

  useEffect(() => {
    if (selectedLocation) {
      setFilteredData(data.filter((d) => d.location === selectedLocation));
    } else {
      setFilteredData(data);
    }
  }, [selectedLocation, data]);

  const phChartData = {
    labels: filteredData.map((d) => new Date(d.createdAt).toLocaleDateString()),
    datasets: [
      {
        label: 'pH Level',
        data: filteredData.map((d) => d.ph),
        borderColor: filteredData.map((d) => getStatusColor('ph', d.ph)),
        backgroundColor: filteredData.map((d) => getStatusColor('ph', d.ph) + '20'),
        pointBackgroundColor: filteredData.map((d) => getStatusColor('ph', d.ph)),
        fill: false,
        tension: 0.4,
      },
    ],
  };

  const turbidityChartData = {
    labels: filteredData.map((d) => new Date(d.createdAt).toLocaleDateString()),
    datasets: [
      {
        label: 'Turbidity (NTU)',
        data: filteredData.map((d) => d.turbidity),
        borderColor: filteredData.map((d) => getStatusColor('turbidity', d.turbidity)),
        backgroundColor: filteredData.map((d) => getStatusColor('turbidity', d.turbidity) + '20'),
        pointBackgroundColor: filteredData.map((d) => getStatusColor('turbidity', d.turbidity)),
        fill: false,
        tension: 0.4,
      },
    ],
  };

  const temperatureChartData = {
    labels: filteredData.map((d) => new Date(d.createdAt).toLocaleDateString()),
    datasets: [
      {
        label: 'Temperature (°C)',
        data: filteredData.map((d) => d.temperature),
        borderColor: filteredData.map((d) => getStatusColor('temperature', d.temperature)),
        backgroundColor: filteredData.map((d) => getStatusColor('temperature', d.temperature) + '20'),
        pointBackgroundColor: filteredData.map((d) => getStatusColor('temperature', d.temperature)),
        fill: false,
        tension: 0.4,
      },
    ],
  };

  const doChartData = {
    labels: filteredData.map((d) => new Date(d.createdAt).toLocaleDateString()),
    datasets: [
      {
        label: 'Dissolved Oxygen (mg/L)',
        data: filteredData.map((d) => d.do),
        borderColor: filteredData.map((d) => getStatusColor('do', d.do)),
        backgroundColor: filteredData.map((d) => getStatusColor('do', d.do) + '20'),
        pointBackgroundColor: filteredData.map((d) => getStatusColor('do', d.do)),
        fill: false,
        tension: 0.4,
      },
    ],
  };

  const avgTds = filteredData.length > 0 ? (filteredData.reduce((acc, d) => acc + d.tds, 0) / filteredData.length).toFixed(2) : 0;
  const avgTemp = filteredData.length > 0 ? (filteredData.reduce((acc, d) => acc + d.temperature, 0) / filteredData.length).toFixed(2) : 0;
  const avgDo = filteredData.length > 0 ? (filteredData.reduce((acc, d) => acc + d.do, 0) / filteredData.length).toFixed(2) : 0;
  const avgPh = filteredData.length > 0 ? (filteredData.reduce((acc, d) => acc + d.ph, 0) / filteredData.length).toFixed(2) : 0;
  const avgTurbidity = filteredData.length > 0 ? (filteredData.reduce((acc, d) => acc + d.turbidity, 0) / filteredData.length).toFixed(2) : 0;
  const totalReadings = filteredData.length;

  // Calculate overall status for each parameter
  const phStatus = isValueSafe('ph', typeof avgPh === 'string' ? parseFloat(avgPh) : avgPh);
  const turbidityStatus = isValueSafe('turbidity', typeof avgTurbidity === 'string' ? parseFloat(avgTurbidity) : avgTurbidity);
  const tdsStatus = isValueSafe('tds', typeof avgTds === 'string' ? parseFloat(avgTds) : avgTds);
  const temperatureStatus = isValueSafe('temperature', typeof avgTemp === 'string' ? parseFloat(avgTemp) : avgTemp);
  const doStatus = isValueSafe('do', typeof avgDo === 'string' ? parseFloat(avgDo) : avgDo);

  return (
    <div className="bg-white text-black min-h-screen">
      <header className="p-6 border-b border-gray-300 bg-black text-white">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold text-white">
              💧 AquaMonitor Dashboard
            </h1>
            <p className="text-gray-300 mt-2">Real-time water quality monitoring with safety indicators</p>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-gray-300">Filter by location:</span>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="bg-white text-black hover:bg-gray-100 border-gray-300">
                  📍 {selectedLocation || 'All Locations'}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="bg-white text-black border-gray-300">
                <DropdownMenuItem onSelect={() => setSelectedLocation(null)} className="hover:bg-gray-100">
                  🌍 All Locations
                </DropdownMenuItem>
                {locations.map((location) => (
                  <DropdownMenuItem key={location} onSelect={() => setSelectedLocation(location)} className="hover:bg-gray-100">
                    📍 {location}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>
      <main className="p-6 space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
          <Card className="bg-gray-100 border-gray-300">
            <CardHeader className="pb-2">
              <CardTitle className="text-gray-700 text-sm">Total Readings</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-black">{totalReadings}</p>
            </CardContent>
          </Card>
          <Card className={`border-2 ${phStatus ? 'bg-green-50 border-green-500' : 'bg-red-50 border-red-500'}`}>
            <CardHeader className="pb-2">
              <CardTitle className="text-gray-700 text-sm flex items-center gap-2">
                Avg. pH
                <span className={`w-3 h-3 rounded-full ${phStatus ? 'bg-green-500' : 'bg-red-500'}`}></span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className={`text-3xl font-bold ${phStatus ? 'text-green-700' : 'text-red-700'}`}>{avgPh}</p>
              <p className="text-xs text-gray-500 mt-1">Safe: 6.5-8.5</p>
            </CardContent>
          </Card>
          <Card className={`border-2 ${turbidityStatus ? 'bg-green-50 border-green-500' : 'bg-red-50 border-red-500'}`}>
            <CardHeader className="pb-2">
              <CardTitle className="text-gray-700 text-sm flex items-center gap-2">
                Avg. Turbidity
                <span className={`w-3 h-3 rounded-full ${turbidityStatus ? 'bg-green-500' : 'bg-red-500'}`}></span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className={`text-3xl font-bold ${turbidityStatus ? 'text-green-700' : 'text-red-700'}`}>{avgTurbidity}</p>
              <p className="text-xs text-gray-500 mt-1">Safe: ≤1.0 NTU</p>
            </CardContent>
          </Card>
          <Card className={`border-2 ${tdsStatus ? 'bg-green-50 border-green-500' : 'bg-red-50 border-red-500'}`}>
            <CardHeader className="pb-2">
              <CardTitle className="text-gray-700 text-sm flex items-center gap-2">
                Avg. TDS
                <span className={`w-3 h-3 rounded-full ${tdsStatus ? 'bg-green-500' : 'bg-red-500'}`}></span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className={`text-3xl font-bold ${tdsStatus ? 'text-green-700' : 'text-red-700'}`}>{avgTds}</p>
              <p className="text-xs text-gray-500 mt-1">Safe: ≤500 mg/L</p>
            </CardContent>
          </Card>
          <Card className={`border-2 ${temperatureStatus ? 'bg-green-50 border-green-500' : 'bg-red-50 border-red-500'}`}>
            <CardHeader className="pb-2">
              <CardTitle className="text-gray-700 text-sm flex items-center gap-2">
                Avg. Temp
                <span className={`w-3 h-3 rounded-full ${temperatureStatus ? 'bg-green-500' : 'bg-red-500'}`}></span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className={`text-3xl font-bold ${temperatureStatus ? 'text-green-700' : 'text-red-700'}`}>{avgTemp}°C</p>
              <p className="text-xs text-gray-500 mt-1">Safe: 15-25°C</p>
            </CardContent>
          </Card>
          <Card className={`border-2 ${doStatus ? 'bg-green-50 border-green-500' : 'bg-red-50 border-red-500'}`}>
            <CardHeader className="pb-2">
              <CardTitle className="text-gray-700 text-sm flex items-center gap-2">
                Avg. DO
                <span className={`w-3 h-3 rounded-full ${doStatus ? 'bg-green-500' : 'bg-red-500'}`}></span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className={`text-3xl font-bold ${doStatus ? 'text-green-700' : 'text-red-700'}`}>{avgDo}</p>
              <p className="text-xs text-gray-500 mt-1">Safe: ≥6.0 mg/L</p>
            </CardContent>
          </Card>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
          <Card className="bg-gray-50 border-gray-300">
            <CardHeader>
              <CardTitle className="text-black">pH Levels</CardTitle>
            </CardHeader>
            <CardContent>
              <Line data={phChartData} options={{
                responsive: true,
                plugins: {
                  legend: {
                    labels: {
                      color: 'black'
                    }
                  }
                },
                scales: {
                  x: {
                    ticks: {
                      color: 'black'
                    }
                  },
                  y: {
                    ticks: {
                      color: 'black'
                    }
                  }
                }
              }} />
            </CardContent>
          </Card>
          <Card className="bg-gray-50 border-gray-300">
            <CardHeader>
              <CardTitle className="text-black">Turbidity Levels</CardTitle>
            </CardHeader>
            <CardContent>
              <Line data={turbidityChartData} options={{
                responsive: true,
                plugins: {
                  legend: {
                    labels: {
                      color: 'black'
                    }
                  }
                },
                scales: {
                  x: {
                    ticks: {
                      color: 'black'
                    }
                  },
                  y: {
                    ticks: {
                      color: 'black'
                    }
                  }
                }
              }} />
            </CardContent>
          </Card>
          <Card className="bg-gray-50 border-gray-300">
            <CardHeader>
              <CardTitle className="text-black">Temperature</CardTitle>
            </CardHeader>
            <CardContent>
              <Line data={temperatureChartData} options={{
                responsive: true,
                plugins: {
                  legend: {
                    labels: {
                      color: 'black'
                    }
                  }
                },
                scales: {
                  x: {
                    ticks: {
                      color: 'black'
                    }
                  },
                  y: {
                    ticks: {
                      color: 'black'
                    }
                  }
                }
              }} />
            </CardContent>
          </Card>
          <Card className="bg-gray-50 border-gray-300">
            <CardHeader>
              <CardTitle className="text-black">Dissolved Oxygen</CardTitle>
            </CardHeader>
            <CardContent>
              <Line data={doChartData} options={{
                responsive: true,
                plugins: {
                  legend: {
                    labels: {
                      color: 'black'
                    }
                  }
                },
                scales: {
                  x: {
                    ticks: {
                      color: 'black'
                    }
                  },
                  y: {
                    ticks: {
                      color: 'black'
                    }
                  }
                }
              }} />
            </CardContent>
          </Card>
        </div>
        <Card className="bg-gray-50 border-gray-300">
          <CardHeader>
            <CardTitle className="text-black">Water Quality Data Table</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-gray-400">
                    <th className="p-2 text-gray-700 font-semibold">Location</th>
                    <th className="p-2 text-gray-700 font-semibold">pH</th>
                    <th className="p-2 text-gray-700 font-semibold">Turbidity</th>
                    <th className="p-2 text-gray-700 font-semibold">TDS</th>
                    <th className="p-2 text-gray-700 font-semibold">Temp</th>
                    <th className="p-2 text-gray-700 font-semibold">DO</th>
                    <th className="p-2 text-gray-700 font-semibold">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredData.slice(0, 10).map((d) => (
                    <tr key={d.id} className="border-b border-gray-300 hover:bg-gray-100 transition-colors">
                      <td className="p-2 text-black font-medium">{d.location}</td>
                      <td className={`p-2 font-medium ${isValueSafe('ph', d.ph) ? 'text-green-600' : 'text-red-600'}`}>
                        {d.ph}
                      </td>
                      <td className={`p-2 font-medium ${isValueSafe('turbidity', d.turbidity) ? 'text-green-600' : 'text-red-600'}`}>
                        {d.turbidity}
                      </td>
                      <td className={`p-2 font-medium ${isValueSafe('tds', d.tds) ? 'text-green-600' : 'text-red-600'}`}>
                        {d.tds}
                      </td>
                      <td className={`p-2 font-medium ${isValueSafe('temperature', d.temperature) ? 'text-green-600' : 'text-red-600'}`}>
                        {d.temperature}°C
                      </td>
                      <td className={`p-2 font-medium ${isValueSafe('do', d.do) ? 'text-green-600' : 'text-red-600'}`}>
                        {d.do}
                      </td>
                      <td className="p-2 text-gray-600">{new Date(d.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filteredData.length > 10 && (
                <p className="text-gray-600 text-sm mt-2">Showing first 10 entries of {filteredData.length} total</p>
              )}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
