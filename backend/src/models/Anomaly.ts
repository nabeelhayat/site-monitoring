import { query } from '../config/database';
import { Anomaly } from '../types';

export class AnomalyModel {
  // Get anomalies for date range
  static async findByDateRange(
    siteId: string,
    startDate: string,
    endDate: string
  ): Promise<Anomaly[]> {
    const result = await query(
      `SELECT * FROM anomalies
       WHERE site_id = $1
         AND time >= $2::timestamptz
         AND time <= $3::timestamptz
       ORDER BY time`,
      [siteId, startDate, endDate]
    );
    return result.rows;
  }

  // Create anomaly record
  static async create(anomaly: Anomaly): Promise<Anomaly> {
    const result = await query(
      `INSERT INTO anomalies (time, site_id, anomaly_score, anomaly_type, severity)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [
        anomaly.time,
        anomaly.site_id,
        anomaly.anomaly_score,
        anomaly.anomaly_type,
        anomaly.severity,
      ]
    );
    return result.rows[0];
  }

  // Bulk insert anomalies
  static async bulkCreate(anomalies: Anomaly[]): Promise<number> {
    if (anomalies.length === 0) return 0;

    const values = anomalies
      .map(
        (_a, i) =>
          `($${i * 5 + 1}, $${i * 5 + 2}, $${i * 5 + 3}, $${i * 5 + 4}, $${i * 5 + 5})`
      )
      .join(',');

    const params = anomalies.flatMap(a => [
      a.time,
      a.site_id,
      a.anomaly_score,
      a.anomaly_type,
      a.severity,
    ]);

    const result = await query(
      `INSERT INTO anomalies (time, site_id, anomaly_score, anomaly_type, severity)
       VALUES ${values}`,
      params
    );

    return result.rowCount || 0;
  }

  // Delete old anomalies (cleanup)
  static async deleteOlderThan(days: number): Promise<number> {
    const result = await query(
      `DELETE FROM anomalies
       WHERE detected_at < NOW() - INTERVAL '${days} days'`
    );
    return result.rowCount || 0;
  }
}
