const { Pool } = require('pg');
require('dotenv').config();

// Only create pool if not in demo mode
let pool = null;

if (process.env.DEMO_MODE !== 'true') {
  try {
    pool = new Pool({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 5432,
      database: process.env.DB_NAME || 'recipes_db',
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || 'password',
      max: 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 2000,
    });

    // Test the connection
    pool.on('connect', () => {
      console.log('Connected to PostgreSQL database');
    });

    pool.on('error', (err) => {
      console.error('Database connection error:', err.message);
      // Don't exit in demo mode
      if (process.env.DEMO_MODE !== 'true') {
        console.log('Switching to demo mode due to database error');
      }
    });
  } catch (error) {
    console.log('Database pool creation failed, demo mode will be used');
  }
} else {
  console.log('Demo mode enabled - skipping database connection');
}

module.exports = pool;
