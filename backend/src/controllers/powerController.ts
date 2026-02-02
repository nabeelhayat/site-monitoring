import { Request, Response, NextFunction } from 'express';
import { PowerReadingModel } from '../models/PowerReading';
import { AnomalyDetectionService } from '../services/anomalyService';
import { ExportService } from '../services/exportService';
import { AppError } from '../middleware/errorHandler';
import { SiteModel } from '../models/Site';
import logger from '../utils/logger';

export class PowerController {
  /**
   * GET /api/sites/:site_id/load-current
   * Get load current data with optional anomaly detection
   */
  static async getLoadCurrent(req: Request, res: Response, next: NextFunction) {
    try {
      const { site_id } = req.params;
      const { start_date, end_date, detect_anomalies } = req.query;

      // Verify site exists
      const siteExists = await SiteModel.exists(site_id);
      if (!siteExists) {
        throw new AppError(`Site ${site_id} not found`, 404);
      }

      // Get load current data
      let data = await PowerReadingModel.getLoadCurrentData(
        site_id,
        start_date as string,
        end_date as string
      );

      let anomalyInfo = null;

      // Detect anomalies if requested
      if (detect_anomalies === 'true') {
        const result = await AnomalyDetectionService.detectAnomalies(
          site_id,
          start_date as string,
          end_date as string
        );

        // Mark anomalies in data
        data = AnomalyDetectionService.markAnomaliesInData(data, result.anomalies);

        anomalyInfo = {
          count: result.anomalies.length,
          threshold: result.threshold,
          mean: result.mean,
          std_dev: result.std_dev,
        };
      }

      logger.info('Load current data retrieved', {
        site_id,
        data_points: data.length,
        anomalies: anomalyInfo?.count || 0,
      });

      res.json({
        success: true,
        data,
        anomaly_info: anomalyInfo,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/sites/:site_id/power-sources
   * Get power source utilization data
   */
  static async getPowerSources(req: Request, res: Response, next: NextFunction) {
    try {
      const { site_id } = req.params;
      const { start_date, end_date } = req.query;

      // Verify site exists
      const siteExists = await SiteModel.exists(site_id);
      if (!siteExists) {
        throw new AppError(`Site ${site_id} not found`, 404);
      }

      const data = await PowerReadingModel.getPowerSourceData(
        site_id,
        start_date as string,
        end_date as string
      );

      logger.info('Power source data retrieved', {
        site_id,
        data_points: data.length,
      });

      res.json({
        success: true,
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/sites/:site_id/anomalies
   * Get detected anomalies
   */
  static async getAnomalies(req: Request, res: Response, next: NextFunction) {
    try {
      const { site_id } = req.params;
      const { start_date, end_date } = req.query;

      const anomalies = await AnomalyDetectionService.getAnomalies(
        site_id,
        start_date as string,
        end_date as string
      );

      res.json({
        success: true,
        data: anomalies,
        count: anomalies.length,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/export/load-current
   * Export load current data as CSV
   */
  static async exportLoadCurrent(req: Request, res: Response, next: NextFunction) {
    try {
      const { site_id, start_date, end_date } = req.query;

      if (!site_id || !start_date || !end_date) {
        throw new AppError('Missing required parameters', 400);
      }

      const csv = await ExportService.exportLoadCurrentCSV(
        site_id as string,
        start_date as string,
        end_date as string
      );

      const filename = `load-current-${site_id}-${start_date}-${end_date}.csv`;

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.send(csv);

      logger.info('Load current CSV exported', { site_id, filename });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/export/power-sources
   * Export power source data as CSV
   */
  static async exportPowerSources(req: Request, res: Response, next: NextFunction) {
    try {
      const { site_id, start_date, end_date } = req.query;

      if (!site_id || !start_date || !end_date) {
        throw new AppError('Missing required parameters', 400);
      }

      const csv = await ExportService.exportPowerSourceCSV(
        site_id as string,
        start_date as string,
        end_date as string
      );

      const filename = `power-sources-${site_id}-${start_date}-${end_date}.csv`;

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.send(csv);

      logger.info('Power source CSV exported', { site_id, filename });
    } catch (error) {
      next(error);
    }
  }
}
