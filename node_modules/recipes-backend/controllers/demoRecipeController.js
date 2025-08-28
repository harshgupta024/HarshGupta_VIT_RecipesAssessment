const fs = require('fs');
const path = require('path');

class DemoRecipeController {
  /**
   * Load and parse the demo data
   */
  static loadDemoData() {
    try {
      const dataPath = path.join(__dirname, '../../US_recipes.json');
      const rawData = fs.readFileSync(dataPath, 'utf8');
      const parsedData = JSON.parse(rawData);
      
      // Convert object structure to array with IDs
      const recipes = Object.keys(parsedData).map((key, index) => ({
        id: parseInt(key) + 1, // Ensure ID starts from 1
        ...parsedData[key]
      }));
      
      // Process and clean the data
      return recipes.map(recipe => ({
        id: recipe.id,
        cuisine: recipe.cuisine || null,
        title: recipe.title || null,
        rating: typeof recipe.rating === 'number' ? recipe.rating : null,
        prep_time: typeof recipe.prep_time === 'number' ? recipe.prep_time : null,
        cook_time: typeof recipe.cook_time === 'number' ? recipe.cook_time : null,
        total_time: typeof recipe.total_time === 'number' ? recipe.total_time : null,
        description: recipe.description || null,
        nutrients: recipe.nutrients || {},
        serves: recipe.serves || null
      }));
    } catch (error) {
      console.error('Error loading demo data:', error);
      return [];
    }
  }

  /**
   * Get all recipes with pagination and sorting
   * GET /api/recipes
   */
  static async getAllRecipes(req, res) {
    try {
      const recipes = DemoRecipeController.loadDemoData();
      
      const page = Math.max(1, parseInt(req.query.page) || 1);
      const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 10));
      const offset = (page - 1) * limit;

      // Sort by rating descending, then by ID
      const sortedRecipes = recipes.sort((a, b) => {
        if (b.rating !== a.rating) {
          if (a.rating === null) return 1;
          if (b.rating === null) return -1;
          return b.rating - a.rating;
        }
        return a.id - b.id;
      });

      // Apply pagination
      const paginatedRecipes = sortedRecipes.slice(offset, offset + limit);

      // Calculate pagination metadata
      const total = recipes.length;
      const totalPages = Math.ceil(total / limit);
      const hasNext = page < totalPages;
      const hasPrev = page > 1;

      res.json({
        page,
        limit,
        total,
        totalPages,
        hasNext,
        hasPrev,
        data: paginatedRecipes
      });

    } catch (error) {
      console.error('Error fetching recipes:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to fetch recipes'
      });
    }
  }

  /**
   * Search recipes with various filters
   * GET /api/recipes/search
   */
  static async searchRecipes(req, res) {
    try {
      const {
        calories,
        title,
        cuisine,
        total_time,
        rating,
        page = 1,
        limit = 10
      } = req.query;

      // Validate pagination parameters
      const pageNum = Math.max(1, parseInt(page));
      const limitNum = Math.min(50, Math.max(1, parseInt(limit)));
      const offset = (pageNum - 1) * limitNum;

      let recipes = DemoRecipeController.loadDemoData();

      // Apply filters
      if (title && title.trim()) {
        const titleSearch = title.trim().toLowerCase();
        recipes = recipes.filter(recipe => 
          recipe.title && recipe.title.toLowerCase().includes(titleSearch)
        );
      }

      if (cuisine && cuisine.trim()) {
        const cuisineFilter = cuisine.trim().toLowerCase();
        recipes = recipes.filter(recipe => 
          recipe.cuisine && recipe.cuisine.toLowerCase().includes(cuisineFilter)
        );
      }

      if (rating && rating.trim()) {
        const ratingFilter = DemoRecipeController.parseNumericFilter(rating.trim());
        if (ratingFilter) {
          recipes = recipes.filter(recipe => {
            if (recipe.rating === null) return false;
            return DemoRecipeController.applyNumericFilter(recipe.rating, ratingFilter);
          });
        }
      }

      if (total_time && total_time.trim()) {
        const timeFilter = DemoRecipeController.parseNumericFilter(total_time.trim());
        if (timeFilter) {
          recipes = recipes.filter(recipe => {
            if (recipe.total_time === null) return false;
            return DemoRecipeController.applyNumericFilter(recipe.total_time, timeFilter);
          });
        }
      }

      if (calories && calories.trim()) {
        const caloriesFilter = DemoRecipeController.parseNumericFilter(calories.trim());
        if (caloriesFilter) {
          recipes = recipes.filter(recipe => {
            if (!recipe.nutrients || !recipe.nutrients.calories) return false;
            const caloriesValue = DemoRecipeController.extractCaloriesFromString(recipe.nutrients.calories);
            return caloriesValue !== null && DemoRecipeController.applyNumericFilter(caloriesValue, caloriesFilter);
          });
        }
      }

      // Sort by rating descending, then by ID
      const sortedRecipes = recipes.sort((a, b) => {
        if (b.rating !== a.rating) {
          if (a.rating === null) return 1;
          if (b.rating === null) return -1;
          return b.rating - a.rating;
        }
        return a.id - b.id;
      });

      // Apply pagination
      const paginatedRecipes = sortedRecipes.slice(offset, offset + limitNum);

      // Calculate pagination metadata
      const total = sortedRecipes.length;
      const totalPages = Math.ceil(total / limitNum);

      res.json({
        page: pageNum,
        limit: limitNum,
        total,
        totalPages,
        filters: DemoRecipeController.getAppliedFilters(req.query),
        data: paginatedRecipes
      });

    } catch (error) {
      console.error('Error searching recipes:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to search recipes'
      });
    }
  }

  /**
   * Get a single recipe by ID
   * GET /api/recipes/:id
   */
  static async getRecipeById(req, res) {
    try {
      const { id } = req.params;
      
      if (!id || isNaN(parseInt(id))) {
        return res.status(400).json({
          error: 'Bad request',
          message: 'Invalid recipe ID'
        });
      }

      const recipes = DemoRecipeController.loadDemoData();
      const recipe = recipes.find(r => r.id === parseInt(id));

      if (!recipe) {
        return res.status(404).json({
          error: 'Not found',
          message: 'Recipe not found'
        });
      }

      res.json(recipe);

    } catch (error) {
      console.error('Error fetching recipe:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to fetch recipe'
      });
    }
  }

  /**
   * Parse numeric filters like ">=4.5", "<=120", "=4.8"
   */
  static parseNumericFilter(value) {
    const patterns = [
      { regex: /^>=(\d*\.?\d+)$/, operator: '>=' },
      { regex: /^<=(\d*\.?\d+)$/, operator: '<=' },
      { regex: /^=(\d*\.?\d+)$/, operator: '=' },
      { regex: /^(\d*\.?\d+)$/, operator: '=' } // Default to equals
    ];

    for (const pattern of patterns) {
      const match = value.match(pattern.regex);
      if (match) {
        const numValue = parseFloat(match[1]);
        if (!isNaN(numValue)) {
          return { operator: pattern.operator, value: numValue };
        }
      }
    }

    return null;
  }

  /**
   * Apply numeric filter to a value
   */
  static applyNumericFilter(fieldValue, filter) {
    switch (filter.operator) {
      case '>=':
        return fieldValue >= filter.value;
      case '<=':
        return fieldValue <= filter.value;
      case '=':
        return fieldValue === filter.value;
      default:
        return false;
    }
  }

  /**
   * Extract numeric calories from string like "389 kcal"
   */
  static extractCaloriesFromString(caloriesStr) {
    if (!caloriesStr || typeof caloriesStr !== 'string') return null;
    const match = caloriesStr.match(/(\d+)/);
    return match ? parseInt(match[1]) : null;
  }

  /**
   * Get applied filters for response metadata
   */
  static getAppliedFilters(query) {
    const appliedFilters = {};
    
    if (query.title) appliedFilters.title = query.title;
    if (query.cuisine) appliedFilters.cuisine = query.cuisine;
    if (query.rating) appliedFilters.rating = query.rating;
    if (query.total_time) appliedFilters.total_time = query.total_time;
    if (query.calories) appliedFilters.calories = query.calories;

    return appliedFilters;
  }
}

module.exports = DemoRecipeController;
