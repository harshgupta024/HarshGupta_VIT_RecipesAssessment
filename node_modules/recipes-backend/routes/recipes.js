const express = require('express');
const RecipeController = require('../controllers/recipeController');

const router = express.Router();

/**
 * @route   GET /api/recipes
 * @desc    Get all recipes with pagination and sorting by rating
 * @access  Public
 * @query   page (number) - Page number (default: 1)
 * @query   limit (number) - Items per page (default: 10, max: 50)
 */
router.get('/', RecipeController.getAllRecipes);

/**
 * @route   GET /api/recipes/search
 * @desc    Search recipes with various filters
 * @access  Public
 * @query   calories (string) - Filter by calories (>=400, <=400, =400)
 * @query   title (string) - Search by recipe title (partial match)
 * @query   cuisine (string) - Filter by cuisine (exact match)
 * @query   total_time (string) - Filter by total time (>=120, <=120, =120)
 * @query   rating (string) - Filter by rating (>=4.5, <=4.5, =4.5)
 * @query   page (number) - Page number (default: 1)
 * @query   limit (number) - Items per page (default: 10, max: 50)
 */
router.get('/search', RecipeController.searchRecipes);

/**
 * @route   GET /api/recipes/:id
 * @desc    Get a single recipe by ID
 * @access  Public
 * @param   id (number) - Recipe ID
 */
router.get('/:id', RecipeController.getRecipeById);

module.exports = router;
