// Site types
export interface Site {
  site_id: string;
  site_name: string;
  location?: string;
  region?: string;
  capacity_kw?: number;
  created_at?: Date;
}

// Power reading types
export type PowerSource = 'grid' | 'solar' | 'battery' | 'generator';

export interface PowerReading {
  id?: number;
  time: Date;
  site_id: string;
  load_current: number;
  voltage?: number;
  frequency?: number;
  power_source: PowerSource;
}

// Anomaly types
export type AnomalyType = 'spike' | 'drop' | 'pattern' | 'missing_data';
export type Severity = 'low' | 'medium' | 'high' | 'critical';

export interface Anomaly {
  id?: number;
  time: Date;
  site_id: string;
  anomaly_score: number;
  anomaly_type: AnomalyType;
  severity: Severity;
  detected_at?: Date;
}

// API Request/Response types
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

export interface DateRangeQuery {
  site_id: string;
  start_date: string;
  end_date: string;
}

export interface AnomalyDetectionResult {
  anomalies: Anomaly[];
  threshold: number;
  mean: number;
  std_dev: number;
}

// Error response type
export interface ErrorResponse {
  error: string;
  message: string;
  statusCode: number;
}
