const DemoRecipeController = require('./controllers/demoRecipeController');

// Test the demo data loading
try {
  console.log('Testing demo data loading...');
  const recipes = DemoRecipeController.loadDemoData();
  console.log(`Loaded ${recipes.length} recipes`);
  console.log('Sample recipe:', JSON.stringify(recipes[0], null, 2));
} catch (error) {
  console.error('Error:', error);
}
