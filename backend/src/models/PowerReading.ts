import { query } from '../config/database';
import { PowerReading, LoadCurrentDataPoint, PowerSourceDataPoint } from '../types';

export class PowerReadingModel {
  // Get load current data for date range
  static async getLoadCurrentData(
    siteId: string,
    startDate: string,
    endDate: string
  ): Promise<LoadCurrentDataPoint[]> {
    const result = await query(
      `SELECT 
        time,
        load_current as current
       FROM power_readings
       WHERE site_id = $1
         AND time >= $2::timestamptz
         AND time <= $3::timestamptz
       ORDER BY time`,
      [siteId, startDate, endDate]
    );
    
    return result.rows.map(row => ({
      time: row.time.toISOString(),
      current: parseFloat(row.current),
    }));
  }

  // Get power source utilization data
  static async getPowerSourceData(
    siteId: string,
    startDate: string,
    endDate: string
  ): Promise<PowerSourceDataPoint[]> {
    const result = await query(
      `SELECT 
        DATE(time) as date,
        TO_CHAR(time, 'HH24:MI') as time_slot,
        power_source,
        COUNT(*) as duration_minutes
       FROM power_readings
       WHERE site_id = $1
         AND time >= $2::timestamptz
         AND time <= $3::timestamptz
       GROUP BY DATE(time), TO_CHAR(time, 'HH24:MI'), power_source
       ORDER BY date, time_slot`,
      [siteId, startDate, endDate]
    );
    
    return result.rows.map(row => ({
      date: row.date.toISOString().split('T')[0],
      time_slot: row.time_slot,
      power_source: row.power_source,
      duration_minutes: parseInt(row.duration_minutes),
    }));
  }

  // Insert power reading
  static async create(reading: PowerReading): Promise<PowerReading> {
    const result = await query(
      `INSERT INTO power_readings (time, site_id, load_current, voltage, frequency, power_source)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [
        reading.time,
        reading.site_id,
        reading.load_current,
        reading.voltage,
        reading.frequency,
        reading.power_source,
      ]
    );
    return result.rows[0];
  }

  // Bulk insert power readings
  static async bulkCreate(readings: PowerReading[]): Promise<number> {
    if (readings.length === 0) return 0;

    const values = readings
      .map(
        (_r, i) =>
          `($${i * 6 + 1}, $${i * 6 + 2}, $${i * 6 + 3}, $${i * 6 + 4}, $${i * 6 + 5}, $${i * 6 + 6})`
      )
      .join(',');

    const params = readings.flatMap(r => [
      r.time,
      r.site_id,
      r.load_current,
      r.voltage,
      r.frequency,
      r.power_source,
    ]);

    const result = await query(
      `INSERT INTO power_readings (time, site_id, load_current, voltage, frequency, power_source)
       VALUES ${values}`,
      params
    );

    return result.rowCount || 0;
  }

  // Get statistics for anomaly detection
  static async getStatistics(
    siteId: string,
    startDate: string,
    endDate: string
  ): Promise<{ mean: number; std_dev: number }> {
    const result = await query(
      `SELECT 
        AVG(load_current) as mean,
        STDDEV(load_current) as std_dev
       FROM power_readings
       WHERE site_id = $1
         AND time >= $2::timestamptz
         AND time <= $3::timestamptz`,
      [siteId, startDate, endDate]
    );

    return {
      mean: parseFloat(result.rows[0].mean) || 0,
      std_dev: parseFloat(result.rows[0].std_dev) || 0,
    };
  }
}
