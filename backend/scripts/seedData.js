const path = require('path');
const pool = require('../config/database');
const DataParser = require('../utils/dataParser');

const seedDatabase = async () => {
  const client = await pool.connect();
  
  try {
    console.log('Starting database seeding process...');
    
    // Clear existing data (optional - comment out if you want to keep existing data)
    console.log('Clearing existing recipes...');
    await client.query('DELETE FROM recipes');
    await client.query('ALTER SEQUENCE recipes_id_seq RESTART WITH 1');
    
    // Find the US_recipes.json file
    const jsonFilePath = path.join(__dirname, '../../US_recipes.json');
    
    if (!require('fs').existsSync(jsonFilePath)) {
      throw new Error(`US_recipes.json file not found at: ${jsonFilePath}`);
    }
    
    // Parse the data
    console.log('Parsing recipe data...');
    const recipes = DataParser.parseRecipesData(jsonFilePath);
    
    if (recipes.length === 0) {
      throw new Error('No recipes found in the JSON file');
    }
    
    // Get statistics about the data
    const stats = DataParser.getDataStatistics(recipes);
    console.log('Data Statistics:', stats);
    
    // Prepare the insert query
    const insertQuery = `
      INSERT INTO recipes (
        cuisine, title, rating, prep_time, cook_time, 
        total_time, description, nutrients, serves
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
    `;
    
    // Insert recipes in batches for better performance
    const batchSize = 100;
    let insertedCount = 0;
    let skippedCount = 0;
    
    console.log(`Inserting ${recipes.length} recipes in batches of ${batchSize}...`);
    
    for (let i = 0; i < recipes.length; i += batchSize) {
      const batch = recipes.slice(i, i + batchSize);
      
      for (const recipe of batch) {
        try {
          // Validate the recipe
          const validation = DataParser.validateRecipe(recipe);
          
          if (!validation.isValid) {
            console.warn(`Skipping invalid recipe "${recipe.title}":`, validation.errors);
            skippedCount++;
            continue;
          }
          
          if (validation.warnings.length > 0) {
            console.warn(`Warnings for recipe "${recipe.title}":`, validation.warnings);
          }
          
          // Insert the recipe
          await client.query(insertQuery, [
            recipe.cuisine,
            recipe.title,
            recipe.rating,
            recipe.prep_time,
            recipe.cook_time,
            recipe.total_time,
            recipe.description,
            recipe.nutrients ? JSON.stringify(recipe.nutrients) : null,
            recipe.serves
          ]);
          
          insertedCount++;
          
        } catch (error) {
          console.error(`Error inserting recipe "${recipe.title}":`, error.message);
          skippedCount++;
        }
      }
      
      // Progress update
      if ((i + batchSize) % 1000 === 0 || (i + batchSize) >= recipes.length) {
        console.log(`Progress: ${Math.min(i + batchSize, recipes.length)}/${recipes.length} processed`);
      }
    }
    
    console.log('\\n=== Seeding Results ===');
    console.log(`Total recipes processed: ${recipes.length}`);
    console.log(`Successfully inserted: ${insertedCount}`);
    console.log(`Skipped (invalid/errors): ${skippedCount}`);
    
    // Verify the data was inserted
    const countResult = await client.query('SELECT COUNT(*) as count FROM recipes');
    const actualCount = parseInt(countResult.rows[0].count);
    
    console.log(`\\n=== Verification ===`);
    console.log(`Records in database: ${actualCount}`);
    
    if (actualCount === insertedCount) {
      console.log('✅ Database seeding completed successfully!');
    } else {
      console.warn('⚠️  Mismatch between inserted and actual count');
    }
    
    // Show some sample data
    const sampleResult = await client.query(`
      SELECT title, cuisine, rating, total_time 
      FROM recipes 
      WHERE rating IS NOT NULL 
      ORDER BY rating DESC 
      LIMIT 5
    `);
    
    console.log('\\n=== Sample Top Rated Recipes ===');
    sampleResult.rows.forEach((recipe, index) => {
      console.log(`${index + 1}. ${recipe.title} (${recipe.cuisine}) - ${recipe.rating}⭐ - ${recipe.total_time || 'N/A'} min`);
    });
    
  } catch (error) {
    console.error('Error seeding database:', error);
    throw error;
  } finally {
    client.release();
  }
};

// Run the seeding if this file is executed directly
if (require.main === module) {
  seedDatabase()
    .then(() => {
      console.log('\\nDatabase seeding completed successfully');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\\nDatabase seeding failed:', error);
      process.exit(1);
    });
}

module.exports = seedDatabase;
