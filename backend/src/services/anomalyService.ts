import { PowerReadingModel } from '../models/PowerReading';
import { AnomalyModel } from '../models/Anomaly';
import { LoadCurrentDataPoint, Anomaly, AnomalyDetectionResult } from '../types';
import logger from '../utils/logger';

/**
 * Anomaly Detection Service
 * Uses Z-score method to detect anomalies in power readings
 * Z-score = (value - mean) / standard_deviation
 * Values with |Z-score| > threshold are considered anomalies
 */
export class AnomalyDetectionService {
  private static readonly Z_SCORE_THRESHOLD = 2.5; // 2.5 standard deviations

  /**
   * Detect anomalies in load current data using Z-score method
   */
  static async detectAnomalies(
    siteId: string,
    startDate: string,
    endDate: string
  ): Promise<AnomalyDetectionResult> {
    try {
      // Get load current data
      const data = await PowerReadingModel.getLoadCurrentData(
        siteId,
        startDate,
        endDate
      );

      if (data.length === 0) {
        return {
          anomalies: [],
          threshold: 0,
          mean: 0,
          std_dev: 0,
        };
      }

      // Calculate statistics
      const stats = await PowerReadingModel.getStatistics(
        siteId,
        startDate,
        endDate
      );

      const { mean, std_dev } = stats;

      // If standard deviation is too low, no meaningful anomalies
      if (std_dev < 0.01) {
        logger.info('Standard deviation too low for anomaly detection', {
          site_id: siteId,
          std_dev,
        });
        return {
          anomalies: [],
          threshold: mean + this.Z_SCORE_THRESHOLD * std_dev,
          mean,
          std_dev,
        };
      }

      // Detect anomalies using Z-score
      const anomalies: Anomaly[] = [];
      const threshold = mean + this.Z_SCORE_THRESHOLD * std_dev;

      for (const point of data) {
        const zScore = Math.abs((point.current - mean) / std_dev);

        if (zScore > this.Z_SCORE_THRESHOLD) {
          const severity = this.calculateSeverity(zScore);
          const anomalyType = point.current > mean ? 'spike' : 'drop';

          anomalies.push({
            time: new Date(point.time),
            site_id: siteId,
            anomaly_score: zScore,
            anomaly_type: anomalyType,
            severity: severity,
          });
        }
      }

      // Store anomalies in database
      if (anomalies.length > 0) {
        await AnomalyModel.bulkCreate(anomalies);
        logger.info('Anomalies detected and stored', {
          site_id: siteId,
          count: anomalies.length,
        });
      }

      return {
        anomalies,
        threshold,
        mean,
        std_dev,
      };
    } catch (error) {
      logger.error('Anomaly detection failed', { site_id: siteId, error });
      throw error;
    }
  }

  /**
   * Mark anomalies in load current data
   */
  static markAnomaliesInData(
    data: LoadCurrentDataPoint[],
    anomalies: Anomaly[]
  ): LoadCurrentDataPoint[] {
    const anomalyTimes = new Set(
      anomalies.map(a => new Date(a.time).toISOString())
    );

    return data.map(point => ({
      ...point,
      is_anomaly: anomalyTimes.has(point.time),
    }));
  }

  /**
   * Calculate severity based on Z-score
   */
  private static calculateSeverity(zScore: number): 'low' | 'medium' | 'high' | 'critical' {
    if (zScore > 4) return 'critical';
    if (zScore > 3.5) return 'high';
    if (zScore > 3) return 'medium';
    return 'low';
  }

  /**
   * Get existing anomalies from database
   */
  static async getAnomalies(
    siteId: string,
    startDate: string,
    endDate: string
  ): Promise<Anomaly[]> {
    return await AnomalyModel.findByDateRange(siteId, startDate, endDate);
  }
}
