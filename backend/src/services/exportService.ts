import { stringify } from 'csv-stringify';
import { PowerReadingModel } from '../models/PowerReading';
import logger from '../utils/logger';

export class ExportService {
  /**
   * Export load current data to CSV
   */
  static async exportLoadCurrentCSV(
    siteId: string,
    startDate: string,
    endDate: string
  ): Promise<string> {
    try {
      const data = await PowerReadingModel.getLoadCurrentData(
        siteId,
        startDate,
        endDate
      );

      return new Promise((resolve, reject) => {
        stringify(
          data,
          {
            header: true,
            columns: ['time', 'current'],
          },
          (err, output) => {
            if (err) {
              logger.error('CSV generation failed', { error: err });
              reject(err);
            } else {
              resolve(output);
            }
          }
        );
      });
    } catch (error) {
      logger.error('Export load current CSV failed', { error });
      throw error;
    }
  }

  /**
   * Export power source data to CSV
   */
  static async exportPowerSourceCSV(
    siteId: string,
    startDate: string,
    endDate: string
  ): Promise<string> {
    try {
      const data = await PowerReadingModel.getPowerSourceData(
        siteId,
        startDate,
        endDate
      );

      return new Promise((resolve, reject) => {
        stringify(
          data,
          {
            header: true,
            columns: ['date', 'time_slot', 'power_source', 'duration_minutes'],
          },
          (err, output) => {
            if (err) {
              logger.error('CSV generation failed', { error: err });
              reject(err);
            } else {
              resolve(output);
            }
          }
        );
      });
    } catch (error) {
      logger.error('Export power source CSV failed', { error });
      throw error;
    }
  }
}
