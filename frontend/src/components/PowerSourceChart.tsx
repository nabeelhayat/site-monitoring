import { useState, useEffect } from 'react';
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { apiService } from '../services/api';
import { downloadBlob, getPowerSourceColor } from '../utils/helpers';
import type { DateRange, PowerSourceDataPoint } from '../types';

interface Props {
  siteId: string;
  dateRange: DateRange;
}

export default function PowerSourceChart({ siteId, dateRange }: Props) {
  const [data, setData] = useState<PowerSourceDataPoint[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, [siteId, dateRange]);

  const loadData = async () => {
    setLoading(true);
    try {
      const result = await apiService.getPowerSources(
        siteId,
        `${dateRange.startDate}T00:00:00Z`,
        `${dateRange.endDate}T23:59:59Z`
      );
      setData(result);
    } catch (err) {
      console.error('Failed to load power source data', err);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    try {
      const blob = await apiService.exportPowerSources(
        siteId,
        `${dateRange.startDate}T00:00:00Z`,
        `${dateRange.endDate}T23:59:59Z`
      );
      downloadBlob(blob, `power-sources-${siteId}.csv`);
    } catch (err) {
      console.error('Export failed', err);
    }
  };

  // Transform data for heatmap visualization
  const transformedData = data.map((item) => ({
    ...item,
    x: item.time_slot,
    y: item.date,
  }));

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h2 className="text-lg font-semibold">Power Sources Utilization</h2>
          <div className="flex gap-4 mt-2 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-[#3b82f6] rounded"></div>
              <span>Grid</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-[#10b981] rounded"></div>
              <span>Solar</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-[#eab308] rounded"></div>
              <span>Battery</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-[#1f2937] rounded"></div>
              <span>Generator</span>
            </div>
          </div>
        </div>
        <button
          onClick={handleExport}
          className="px-4 py-2 bg-primary text-white rounded-md hover:bg-primary/90"
        >
          Download CSV
        </button>
      </div>

      {loading ? (
        <div className="h-96 flex items-center justify-center">
          <div className="text-gray-500">Loading chart data...</div>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={400}>
          <ScatterChart>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="x" name="Time" />
            <YAxis dataKey="y" name="Date" />
            <Tooltip
              cursor={{ strokeDasharray: '3 3' }}
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload as PowerSourceDataPoint;
                  return (
                    <div className="bg-white p-3 border border-gray-300 rounded shadow-lg">
                      <p className="font-semibold">{data.power_source}</p>
                      <p className="text-sm">Date: {data.date}</p>
                      <p className="text-sm">Time: {data.time_slot}</p>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Legend />
            <Scatter name="Power Source" data={transformedData} fill="#8884d8">
              {transformedData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={getPowerSourceColor(entry.power_source)} />
              ))}
            </Scatter>
          </ScatterChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
