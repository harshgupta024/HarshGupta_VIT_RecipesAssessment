const pool = require('../config/database');

// If pool is null (demo mode), redirect to demo controller
if (!pool) {
  console.log('Database pool not available, delegating to demo controller');
  module.exports = require('./demoRecipeController');
  return;
}

class RecipeController {
  /**
   * Get all recipes with pagination and sorting
   * GET /api/recipes
   */
  static async getAllRecipes(req, res) {
    try {
      const page = Math.max(1, parseInt(req.query.page) || 1);
      const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 10));
      const offset = (page - 1) * limit;

      // Get total count for pagination
      const countQuery = 'SELECT COUNT(*) as total FROM recipes';
      const countResult = await pool.query(countQuery);
      const total = parseInt(countResult.rows[0].total);

      // Get recipes with pagination, sorted by rating descending
      const recipesQuery = `
        SELECT 
          id, cuisine, title, rating, prep_time, cook_time, 
          total_time, description, nutrients, serves
        FROM recipes 
        ORDER BY 
          rating DESC NULLS LAST,
          id ASC
        LIMIT $1 OFFSET $2
      `;

      const recipesResult = await pool.query(recipesQuery, [limit, offset]);
      const recipes = recipesResult.rows;

      // Calculate pagination metadata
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
        data: recipes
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

      // Build dynamic query
      let baseQuery = `
        SELECT 
          id, cuisine, title, rating, prep_time, cook_time, 
          total_time, description, nutrients, serves
        FROM recipes 
        WHERE 1=1
      `;

      let countQuery = 'SELECT COUNT(*) as total FROM recipes WHERE 1=1';
      const queryParams = [];
      const countParams = [];
      let paramIndex = 1;

      // Add filters
      const filters = this.buildFilters({
        calories,
        title,
        cuisine,
        total_time,
        rating
      });

      if (filters.conditions.length > 0) {
        const whereClause = ' AND ' + filters.conditions.join(' AND ');
        baseQuery += whereClause;
        countQuery += whereClause;
        
        queryParams.push(...filters.params);
        countParams.push(...filters.params);
        paramIndex += filters.params.length;
      }

      // Add sorting and pagination
      baseQuery += `
        ORDER BY 
          rating DESC NULLS LAST,
          id ASC
        LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
      `;
      queryParams.push(limitNum, offset);

      // Execute queries
      const [recipesResult, countResult] = await Promise.all([
        pool.query(baseQuery, queryParams),
        pool.query(countQuery, countParams)
      ]);

      const recipes = recipesResult.rows;
      const total = parseInt(countResult.rows[0].total);

      // Calculate pagination metadata
      const totalPages = Math.ceil(total / limitNum);

      res.json({
        page: pageNum,
        limit: limitNum,
        total,
        totalPages,
        filters: this.getAppliedFilters(req.query),
        data: recipes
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

      const query = `
        SELECT 
          id, cuisine, title, rating, prep_time, cook_time, 
          total_time, description, nutrients, serves
        FROM recipes 
        WHERE id = $1
      `;

      const result = await pool.query(query, [parseInt(id)]);

      if (result.rows.length === 0) {
        return res.status(404).json({
          error: 'Not found',
          message: 'Recipe not found'
        });
      }

      res.json(result.rows[0]);

    } catch (error) {
      console.error('Error fetching recipe:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to fetch recipe'
      });
    }
  }

  /**
   * Build filter conditions and parameters for search query
   */
  static buildFilters({ calories, title, cuisine, total_time, rating }) {
    const conditions = [];
    const params = [];
    let paramIndex = 1;

    // Title filter (partial match, case-insensitive)
    if (title && title.trim()) {
      conditions.push(`title ILIKE $${paramIndex}`);
      params.push(`%${title.trim()}%`);
      paramIndex++;
    }

    // Cuisine filter (exact match, case-insensitive)
    if (cuisine && cuisine.trim()) {
      conditions.push(`cuisine ILIKE $${paramIndex}`);
      params.push(cuisine.trim());
      paramIndex++;
    }

    // Rating filter (supports >=, <=, = operators)
    if (rating && rating.trim()) {
      const ratingCondition = this.parseNumericFilter('rating', rating.trim(), paramIndex);
      if (ratingCondition) {
        conditions.push(ratingCondition.condition);
        params.push(...ratingCondition.params);
        paramIndex += ratingCondition.params.length;
      }
    }

    // Total time filter (supports >=, <=, = operators)
    if (total_time && total_time.trim()) {
      const timeCondition = this.parseNumericFilter('total_time', total_time.trim(), paramIndex);
      if (timeCondition) {
        conditions.push(timeCondition.condition);
        params.push(...timeCondition.params);
        paramIndex += timeCondition.params.length;
      }
    }

    // Calories filter (from nutrients JSONB field)
    if (calories && calories.trim()) {
      const caloriesCondition = this.parseCaloriesFilter(calories.trim(), paramIndex);
      if (caloriesCondition) {
        conditions.push(caloriesCondition.condition);
        params.push(...caloriesCondition.params);
        paramIndex += caloriesCondition.params.length;
      }
    }

    return { conditions, params };
  }

  /**
   * Parse numeric filters like ">=4.5", "<=120", "=4.8"
   */
  static parseNumericFilter(field, value, startIndex) {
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
          return {
            condition: `${field} IS NOT NULL AND ${field} ${pattern.operator} $${startIndex}`,
            params: [numValue]
          };
        }
      }
    }

    return null;
  }

  /**
   * Parse calories filter from nutrients JSONB field
   */
  static parseCaloriesFilter(value, startIndex) {
    const patterns = [
      { regex: /^>=(\d+)$/, operator: '>=' },
      { regex: /^<=(\d+)$/, operator: '<=' },
      { regex: /^=(\d+)$/, operator: '=' },
      { regex: /^(\d+)$/, operator: '=' } // Default to equals
    ];

    for (const pattern of patterns) {
      const match = value.match(pattern.regex);
      if (match) {
        const numValue = parseInt(match[1]);
        if (!isNaN(numValue)) {
          // Extract calories from JSONB and compare
          return {
            condition: `
              nutrients IS NOT NULL 
              AND (nutrients->>'calories')::text ~ '^\\d+' 
              AND CAST(REGEXP_REPLACE(nutrients->>'calories', '[^\\d]', '', 'g') AS INTEGER) ${pattern.operator} $${startIndex}
            `,
            params: [numValue]
          };
        }
      }
    }

    return null;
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

module.exports = RecipeController;
