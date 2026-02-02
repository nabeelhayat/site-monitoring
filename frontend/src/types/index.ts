// Site types
export interface Site {
  site_id: string;
  site_name: string;
  location?: string;
  region?: string;
  capacity_kw?: number;
  created_at?: string;
}

// Power source types
export type PowerSource = 'grid' | 'solar' | 'battery' | 'generator';

// Chart data types
export interface LoadCurrentDataPoint {
  time: string;
  current: number;
  is_anomaly?: boolean;
}

export interface PowerSourceDataPoint {
  date: string;
  time_slot: string;
  power_source: PowerSource;
  duration_minutes: number;
}

// API response types
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  count?: number;
  anomaly_info?: AnomalyInfo;
}

export interface AnomalyInfo {
  count: number;
  threshold: number;
  mean: number;
  std_dev: number;
}

// Date range type
export interface DateRange {
  startDate: string;
  endDate: string;
}

// Filter state
export interface FilterState {
  siteId: string;
  dateRange: DateRange;
}
