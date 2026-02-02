import { useState, useEffect } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import { apiService } from '../services/api';
import { downloadBlob, formatDateTime } from '../utils/helpers';
import type { DateRange, LoadCurrentDataPoint } from '../types';

interface Props {
  siteId: string;
  dateRange: DateRange;
}

export default function LoadCurrentChart({ siteId, dateRange }: Props) {
  const [data, setData] = useState<LoadCurrentDataPoint[]>([]);
  const [loading, setLoading] = useState(false);
  const [anomalyInfo, setAnomalyInfo] = useState<any>(null);

  useEffect(() => {
    loadData();
  }, [siteId, dateRange]);

  const loadData = async () => {
    setLoading(true);
    try {
      const response = await apiService.getLoadCurrent(
        siteId,
        `${dateRange.startDate}T00:00:00Z`,
        `${dateRange.endDate}T23:59:59Z`,
        true
      );
      setData(response.data);
      setAnomalyInfo(response.anomaly_info);
    } catch (err) {
      console.error('Failed to load data', err);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    try {
      const blob = await apiService.exportLoadCurrent(
        siteId,
        `${dateRange.startDate}T00:00:00Z`,
        `${dateRange.endDate}T23:59:59Z`
      );
      downloadBlob(blob, `load-current-${siteId}.csv`);
    } catch (err) {
      console.error('Export failed', err);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-6 mb-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold">Site Load Current</h2>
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
        <>
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="time"
                tickFormatter={(time) => new Date(time).toLocaleTimeString()}
              />
              <YAxis label={{ value: 'Current (A)', angle: -90, position: 'insideLeft' }} />
              <Tooltip
                labelFormatter={(time) => formatDateTime(time)}
                formatter={(value: number) => [`${value.toFixed(2)} A`, 'Current']}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="current"
                stroke="#3b82f6"
                strokeWidth={2}
                dot={(props: any) => {
                  const { cx, cy, payload } = props;
                  if (payload?.is_anomaly) {
                    return (
                      <circle
                        key={`anomaly-${cx}-${cy}`}
                        cx={cx}
                        cy={cy}
                        r={6}
                        fill="#ef4444"
                        stroke="#dc2626"
                        strokeWidth={2}
                      />
                    );
                  }
                  // Return empty circle for non-anomalies (invisible but valid)
                  return (
                    <circle
                      key={`normal-${cx}-${cy}`}
                      cx={cx}
                      cy={cy}
                      r={0}
                      fill="transparent"
                    />
                  );
                }}
                name="Load Current"
              />
              {anomalyInfo && (
                <ReferenceLine
                  y={anomalyInfo.threshold}
                  stroke="#ef4444"
                  strokeDasharray="5 5"
                  label="Anomaly Threshold"
                />
              )}
            </LineChart>
          </ResponsiveContainer>

          {anomalyInfo && anomalyInfo.count > 0 && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-md">
              <p className="text-sm text-red-800">
                <strong>{anomalyInfo.count} anomalies detected</strong> - 
                Mean: {anomalyInfo.mean.toFixed(2)} A, 
                Std Dev: {anomalyInfo.std_dev.toFixed(2)} A, 
                Threshold: {anomalyInfo.threshold.toFixed(2)} A
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
