import { Request, Response, NextFunction } from 'express';
import { SiteModel } from '../models/Site';
import { AppError } from '../middleware/errorHandler';
import logger from '../utils/logger';

export class SiteController {
  /**
   * GET /api/sites
   * Get all sites
   */
  static async getAllSites(_req: Request, res: Response, next: NextFunction) {
    try {
      const sites = await SiteModel.findAll();
      
      logger.info('Sites retrieved', { count: sites.length });
      
      res.json({
        success: true,
        data: sites,
        count: sites.length,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/sites/:site_id
   * Get site by ID
   */
  static async getSiteById(req: Request, res: Response, next: NextFunction) {
    try {
      const { site_id } = req.params;
      const site = await SiteModel.findById(site_id);

      if (!site) {
        throw new AppError(`Site ${site_id} not found`, 404);
      }

      res.json({
        success: true,
        data: site,
      });
    } catch (error) {
      next(error);
    }
  }
}
