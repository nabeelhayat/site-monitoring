import { Pool, PoolConfig } from 'pg';
import dotenv from 'dotenv';
import logger from '../utils/logger';

dotenv.config();

const poolConfig: PoolConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'power_monitoring',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  max: 20, // Maximum number of clients in the pool
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
};

// Create connection pool
export const pool = new Pool(poolConfig);

// Test connection
pool.on('connect', () => {
  logger.info('Database connection established');
});

pool.on('error', (err) => {
  logger.error('Unexpected database error', err);
  process.exit(-1);
});

// Query helper with error handling
export const query = async (text: string, params?: any[]) => {
  const start = Date.now();
  try {
    const res = await pool.query(text, params);
    const duration = Date.now() - start;
    logger.debug('Query executed', { text, duration, rows: res.rowCount });
    return res;
  } catch (error) {
    logger.error('Database query error', { text, error });
    throw error;
  }
};

// Initialize database schema
export const initializeDatabase = async () => {
  try {
    // Create sites table
    await query(`
      CREATE TABLE IF NOT EXISTS sites (
        site_id VARCHAR(20) PRIMARY KEY,
        site_name VARCHAR(100) NOT NULL,
        location VARCHAR(100),
        region VARCHAR(50),
        capacity_kw DECIMAL(10,2),
        created_at TIMESTAMP DEFAULT NOW()
      );
    `);

    // Create power_readings table
    await query(`
      CREATE TABLE IF NOT EXISTS power_readings (
        id SERIAL PRIMARY KEY,
        time TIMESTAMPTZ NOT NULL,
        site_id VARCHAR(20) NOT NULL,
        load_current DECIMAL(10,2) NOT NULL,
        voltage DECIMAL(10,2),
        frequency DECIMAL(5,2),
        power_source VARCHAR(20) NOT NULL,
        CONSTRAINT fk_site FOREIGN KEY (site_id) REFERENCES sites(site_id)
      );
    `);

    // Create indexes for performance
    await query(`
      CREATE INDEX IF NOT EXISTS idx_site_time 
      ON power_readings (site_id, time DESC);
    `);

    await query(`
      CREATE INDEX IF NOT EXISTS idx_power_source 
      ON power_readings (power_source, time DESC);
    `);

    // Create anomalies table
    await query(`
      CREATE TABLE IF NOT EXISTS anomalies (
        id SERIAL PRIMARY KEY,
        time TIMESTAMPTZ NOT NULL,
        site_id VARCHAR(20) NOT NULL,
        anomaly_score DECIMAL(5,3),
        anomaly_type VARCHAR(50),
        severity VARCHAR(20),
        detected_at TIMESTAMPTZ DEFAULT NOW(),
        CONSTRAINT fk_site_anom FOREIGN KEY (site_id) REFERENCES sites(site_id)
      );
    `);

    await query(`
      CREATE INDEX IF NOT EXISTS idx_anomaly_site_time 
      ON anomalies (site_id, time DESC);
    `);

    logger.info('Database schema initialized successfully');
  } catch (error) {
    logger.error('Database initialization failed', error);
    throw error;
  }
};

export default pool;
