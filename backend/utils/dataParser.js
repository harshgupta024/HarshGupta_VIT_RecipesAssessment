const fs = require('fs');
const path = require('path');

class DataParser {
  /**
   * Parse the US_recipes.json file and handle NaN values
   * @param {string} filePath - Path to the JSON file
   * @returns {Array} Parsed and cleaned recipe data
   */
  static parseRecipesData(filePath) {
    try {
      console.log(`Reading data from: ${filePath}`);
      
      if (!fs.existsSync(filePath)) {
        throw new Error(`File not found: ${filePath}`);
      }

      const rawData = fs.readFileSync(filePath, 'utf8');
      const data = JSON.parse(rawData);
      
      console.log(`Found ${Object.keys(data).length} recipes`);

      // Convert object to array and clean data
      const recipes = Object.values(data).map(recipe => this.cleanRecipeData(recipe));
      
      console.log(`Successfully parsed ${recipes.length} recipes`);
      return recipes;
      
    } catch (error) {
      console.error('Error parsing recipe data:', error.message);
      throw error;
    }
  }

  /**
   * Clean individual recipe data by handling NaN values and invalid data
   * @param {Object} recipe - Raw recipe object
   * @returns {Object} Cleaned recipe object
   */
  static cleanRecipeData(recipe) {
    const cleanedRecipe = {
      cuisine: this.cleanString(recipe.cuisine),
      title: this.cleanString(recipe.title),
      rating: this.cleanNumeric(recipe.rating),
      prep_time: this.cleanNumeric(recipe.prep_time),
      cook_time: this.cleanNumeric(recipe.cook_time),
      total_time: this.cleanNumeric(recipe.total_time),
      description: this.cleanString(recipe.description),
      nutrients: this.cleanNutrients(recipe.nutrients),
      serves: this.cleanString(recipe.serves)
    };

    return cleanedRecipe;
  }

  /**
   * Clean string values
   * @param {*} value - Value to clean
   * @returns {string|null} Cleaned string or null
   */
  static cleanString(value) {
    if (value === null || value === undefined || value === '') {
      return null;
    }
    
    if (typeof value !== 'string') {
      return String(value);
    }
    
    return value.trim();
  }

  /**
   * Clean numeric values and handle NaN
   * @param {*} value - Value to clean
   * @returns {number|null} Cleaned number or null
   */
  static cleanNumeric(value) {
    if (value === null || value === undefined || value === '' || isNaN(value)) {
      return null;
    }

    const numValue = Number(value);
    
    if (isNaN(numValue) || !isFinite(numValue)) {
      return null;
    }

    return numValue;
  }

  /**
   * Clean nutrients object and handle invalid values
   * @param {Object} nutrients - Nutrients object
   * @returns {Object|null} Cleaned nutrients object or null
   */
  static cleanNutrients(nutrients) {
    if (!nutrients || typeof nutrients !== 'object') {
      return null;
    }

    const cleanedNutrients = {};
    
    // Expected nutrient fields
    const expectedFields = [
      'calories', 'carbohydrateContent', 'cholesterolContent', 
      'fiberContent', 'proteinContent', 'saturatedFatContent', 
      'sodiumContent', 'sugarContent', 'fatContent', 'unsaturatedFatContent'
    ];

    expectedFields.forEach(field => {
      if (nutrients[field] !== undefined) {
        cleanedNutrients[field] = this.cleanString(nutrients[field]);
      }
    });

    // Return null if no valid nutrients found
    return Object.keys(cleanedNutrients).length > 0 ? cleanedNutrients : null;
  }

  /**
   * Validate a single recipe record
   * @param {Object} recipe - Recipe to validate
   * @returns {Object} Validation result
   */
  static validateRecipe(recipe) {
    const errors = [];
    const warnings = [];

    // Required field checks
    if (!recipe.title) {
      errors.push('Title is required');
    }

    if (!recipe.cuisine) {
      warnings.push('Cuisine is missing');
    }

    if (recipe.rating !== null && (recipe.rating < 0 || recipe.rating > 5)) {
      warnings.push('Rating should be between 0 and 5');
    }

    if (recipe.prep_time !== null && recipe.prep_time < 0) {
      warnings.push('Prep time should be positive');
    }

    if (recipe.cook_time !== null && recipe.cook_time < 0) {
      warnings.push('Cook time should be positive');
    }

    if (recipe.total_time !== null && recipe.total_time < 0) {
      warnings.push('Total time should be positive');
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }

  /**
   * Get statistics about the parsed data
   * @param {Array} recipes - Array of recipes
   * @returns {Object} Statistics object
   */
  static getDataStatistics(recipes) {
    const stats = {
      total: recipes.length,
      withRating: recipes.filter(r => r.rating !== null).length,
      withPrepTime: recipes.filter(r => r.prep_time !== null).length,
      withCookTime: recipes.filter(r => r.cook_time !== null).length,
      withTotalTime: recipes.filter(r => r.total_time !== null).length,
      withNutrients: recipes.filter(r => r.nutrients !== null).length,
      cuisineTypes: [...new Set(recipes.filter(r => r.cuisine).map(r => r.cuisine))].length,
      averageRating: null,
      averageTotalTime: null
    };

    // Calculate averages
    const validRatings = recipes.filter(r => r.rating !== null).map(r => r.rating);
    if (validRatings.length > 0) {
      stats.averageRating = (validRatings.reduce((a, b) => a + b, 0) / validRatings.length).toFixed(2);
    }

    const validTotalTimes = recipes.filter(r => r.total_time !== null).map(r => r.total_time);
    if (validTotalTimes.length > 0) {
      stats.averageTotalTime = Math.round(validTotalTimes.reduce((a, b) => a + b, 0) / validTotalTimes.length);
    }

    return stats;
  }
}

module.exports = DataParser;
