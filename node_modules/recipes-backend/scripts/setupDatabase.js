const { Pool } = require('pg');
require('dotenv').config();

const setupDatabase = async () => {
  // First connect to postgres database to create our recipes_db
  const adminPool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    database: 'postgres', // Connect to default postgres database
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'password',
  });

  try {
    // Create database if it doesn't exist
    const dbName = process.env.DB_NAME || 'recipes_db';
    console.log(`Creating database: ${dbName}`);
    
    await adminPool.query(`CREATE DATABASE ${dbName}`);
    console.log(`Database ${dbName} created successfully`);
  } catch (error) {
    if (error.code === '42P04') {
      console.log('Database already exists');
    } else {
      console.error('Error creating database:', error.message);
    }
  } finally {
    await adminPool.end();
  }

  // Now connect to our recipes database to create tables
  const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME || 'recipes_db',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'password',
  });

  try {
    console.log('Creating recipes table...');
    
    const createTableQuery = `
      CREATE TABLE IF NOT EXISTS recipes (
        id SERIAL PRIMARY KEY,
        cuisine VARCHAR(100),
        title VARCHAR(255),
        rating FLOAT,
        prep_time INTEGER,
        cook_time INTEGER,
        total_time INTEGER,
        description TEXT,
        nutrients JSONB,
        serves VARCHAR(50),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      -- Create indexes for better query performance
      CREATE INDEX IF NOT EXISTS idx_recipes_cuisine ON recipes(cuisine);
      CREATE INDEX IF NOT EXISTS idx_recipes_rating ON recipes(rating);
      CREATE INDEX IF NOT EXISTS idx_recipes_total_time ON recipes(total_time);
      CREATE INDEX IF NOT EXISTS idx_recipes_title ON recipes USING gin(to_tsvector('english', title));
    `;

    await pool.query(createTableQuery);
    console.log('Recipes table and indexes created successfully');

  } catch (error) {
    console.error('Error setting up database:', error);
  } finally {
    await pool.end();
  }
};

if (require.main === module) {
  setupDatabase()
    .then(() => {
      console.log('Database setup completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Database setup failed:', error);
      process.exit(1);
    });
}

module.exports = setupDatabase;
