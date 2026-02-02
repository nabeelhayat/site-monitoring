import express from 'express';
import { SiteController } from '../controllers/siteController';
import { PowerController } from '../controllers/powerController';
import { validate, dateRangeSchema, siteIdSchema } from '../middleware/validation';

const router = express.Router();

// Health check
router.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Site routes
router.get('/sites', SiteController.getAllSites);
router.get('/sites/:site_id', validate(siteIdSchema), SiteController.getSiteById);

// Power data routes
router.get(
  '/sites/:site_id/load-current',
  validate(dateRangeSchema),
  PowerController.getLoadCurrent
);

router.get(
  '/sites/:site_id/power-sources',
  validate(dateRangeSchema),
  PowerController.getPowerSources
);

router.get(
  '/sites/:site_id/anomalies',
  validate(dateRangeSchema),
  PowerController.getAnomalies
);

// Export routes
router.get('/export/load-current', PowerController.exportLoadCurrent);
router.get('/export/power-sources', PowerController.exportPowerSources);

export default router;
