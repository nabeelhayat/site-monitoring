import { initializeDatabase } from '../config/database';
import { SiteModel } from '../models/Site';
import { PowerReadingModel } from '../models/PowerReading';
import logger from '../utils/logger';
import * as fs from 'fs';
import * as path from 'path';
import { parse } from 'csv-parse/sync';

interface CSVRow {
  'Site Code': string;
  'Time Interval': string;
  'Source': string;
  'dc_ana_load_curr': string;
}

async function seedDatabase() {
  try {
    logger.info('Starting database seed...');

    // Initialize database schema
    await initializeDatabase();

    // Insert sample sites
    const sites = [
      {
        site_id: 'KK5472',
        site_name: 'Telecom Site KK5472',
        location: 'Rawalpindi, Punjab',
        region: 'North',
        capacity_kw: 50.0,
      },
      {
        site_id: 'AB1234',
        site_name: 'Telecom Site AB1234',
        location: 'Islamabad, ICT',
        region: 'North',
        capacity_kw: 75.0,
      },
      {
        site_id: 'ASI808',
        site_name: 'Telecom Site ASI808',
        location: 'Lahore, Punjab',
        region: 'Central',
        capacity_kw: 60.0,
      },
    ];

    for (const site of sites) {
      const exists = await SiteModel.exists(site.site_id);
      if (!exists) {
        await SiteModel.create(site);
        logger.info(`Created site: ${site.site_id}`);
      }
    }

    // Try to read CSV file if available
    const csvPath = path.join(__dirname, '../../data/Sites_Realtime_Data.csv');
    
    if (fs.existsSync(csvPath)) {
      logger.info('Reading CSV file...');
      const csvContent = fs.readFileSync(csvPath, 'utf-8');
      const records = parse(csvContent, {
        columns: true,
        skip_empty_lines: true,
        trim: true,
      }) as CSVRow[];

      logger.info(`Found ${records.length} records in CSV`);

      // Filter and transform records
      const validReadings = records
        .filter(row => {
          // Skip rows with empty load current
          const loadCurrent = row['dc_ana_load_curr'];
          if (!loadCurrent || loadCurrent.trim() === '') {
            return false;
          }
          
          // Skip rows with invalid dates
          const date = new Date(row['Time Interval']);
          if (isNaN(date.getTime())) {
            return false;
          }
          
          return true;
        })
        .map(row => {
          const loadCurrent = parseFloat(row['dc_ana_load_curr']);
          const source = row['Source'].toLowerCase();
          
          // Map source names
          let powerSource = 'grid';
          if (source.includes('battery')) {
            powerSource = 'battery';
          } else if (source.includes('solar')) {
            powerSource = 'solar';
          } else if (source.includes('generator') || source.includes('gen')) {
            powerSource = 'generator';
          }
          
          return {
            time: new Date(row['Time Interval']),
            site_id: row['Site Code'],
            load_current: loadCurrent,
            voltage: 220.0,
            frequency: 50.0,
            power_source: powerSource as any,
          };
        });

      logger.info(`Filtered to ${validReadings.length} valid records`);

      // Insert in batches of 1000
      const batchSize = 1000;
      for (let i = 0; i < validReadings.length; i += batchSize) {
        const batch = validReadings.slice(i, i + batchSize);
        
        try {
          await PowerReadingModel.bulkCreate(batch);
          logger.info(`Inserted batch ${i / batchSize + 1} (${batch.length} records)`);
        } catch (error) {
          logger.error(`Error inserting batch ${i / batchSize + 1}:`, error);
          // Continue with next batch
        }
      }
      
      logger.info('CSV data seeded successfully');
    } else {
      // Generate sample data
      logger.info('CSV not found, generating sample data...');
      
      const startDate = new Date('2024-07-01T00:00:00Z');
      const endDate = new Date('2024-07-08T23:59:59Z');
      const readings = [];

      // Generate data every 15 minutes
      for (let d = new Date(startDate); d <= endDate; d.setMinutes(d.getMinutes() + 15)) {
        const hour = d.getHours();
        
        // Simulate power source switching
        let powerSource = 'grid';
        if (hour >= 6 && hour < 18) {
          powerSource = 'solar';
        } else if (hour >= 14 && hour < 16) {
          powerSource = 'generator';
        } else if (hour >= 12 && hour < 14) {
          powerSource = 'battery';
        }

        // Simulate load current with patterns
        let baseCurrent = 20;
        if (hour === 5 || hour === 11 || hour === 21) {
          baseCurrent = 45; // Peak hours
        }
        
        const noise = (Math.random() - 0.5) * 5;
        const loadCurrent = baseCurrent + noise;

        readings.push({
          time: new Date(d),
          site_id: 'KK5472',
          load_current: parseFloat(loadCurrent.toFixed(2)),
          voltage: 220.0,
          frequency: 50.0,
          power_source: powerSource as any,
        });
      }

      await PowerReadingModel.bulkCreate(readings);
      logger.info(`Generated ${readings.length} sample records`);
    }

    logger.info('Database seeding completed successfully');
    process.exit(0);
  } catch (error) {
    logger.error('Database seeding failed', error);
    process.exit(1);
  }
}

seedDatabase();
