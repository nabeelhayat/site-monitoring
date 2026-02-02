import { query } from '../config/database';
import { Site } from '../types';

export class SiteModel {
  // Get all sites
  static async findAll(): Promise<Site[]> {
    const result = await query('SELECT * FROM sites ORDER BY site_name');
    return result.rows;
  }

  // Get site by ID
  static async findById(siteId: string): Promise<Site | null> {
    const result = await query(
      'SELECT * FROM sites WHERE site_id = $1',
      [siteId]
    );
    return result.rows[0] || null;
  }

  // Create new site
  static async create(site: Site): Promise<Site> {
    const result = await query(
      `INSERT INTO sites (site_id, site_name, location, region, capacity_kw)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [site.site_id, site.site_name, site.location, site.region, site.capacity_kw]
    );
    return result.rows[0];
  }

  // Check if site exists
  static async exists(siteId: string): Promise<boolean> {
    const result = await query(
      'SELECT 1 FROM sites WHERE site_id = $1',
      [siteId]
    );
    return result.rows.length > 0;
  }
}
