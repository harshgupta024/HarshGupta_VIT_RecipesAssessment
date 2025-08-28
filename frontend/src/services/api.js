import axios from 'axios';

// Create axios instance with default config
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:3001',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Add any request transformations here
    console.log('API Request:', `${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error('API Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    // Any status code that lies within the range of 2xx causes this function to trigger
    return response;
  },
  (error) => {
    // Any status codes that falls outside the range of 2xx causes this function to trigger
    console.error('API Response Error:', error);
    
    if (error.response) {
      // Server responded with error status
      const { status, data } = error.response;
      return Promise.reject({
        status,
        message: data.message || 'An error occurred',
        error: data.error || 'Unknown error',
        originalError: error
      });
    } else if (error.request) {
      // Request was made but no response received
      return Promise.reject({
        status: 0,
        message: 'Network error - unable to reach server',
        error: 'Network Error',
        originalError: error
      });
    } else {
      // Something happened in setting up the request
      return Promise.reject({
        status: 0,
        message: error.message || 'Request setup error',
        error: 'Request Error',
        originalError: error
      });
    }
  }
);

// Recipe API methods
export const recipeApi = {
  /**
   * Get all recipes with pagination
   * @param {Object} params - Query parameters
   * @param {number} params.page - Page number (default: 1)
   * @param {number} params.limit - Items per page (default: 10)
   */
  getAllRecipes: async (params = {}) => {
    try {
      const response = await api.get('/api/recipes', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching recipes:', error);
      throw error;
    }
  },

  /**
   * Search recipes with filters
   * @param {Object} filters - Search filters
   * @param {string} filters.title - Title search (partial match)
   * @param {string} filters.cuisine - Cuisine filter
   * @param {string} filters.rating - Rating filter (>=4.5, <=4.5, =4.5)
   * @param {string} filters.total_time - Total time filter
   * @param {string} filters.calories - Calories filter
   * @param {number} filters.page - Page number
   * @param {number} filters.limit - Items per page
   */
  searchRecipes: async (filters = {}) => {
    try {
      // Remove empty filters
      const cleanFilters = Object.fromEntries(
        Object.entries(filters).filter(([key, value]) => 
          value !== null && value !== undefined && value !== ''
        )
      );

      const response = await api.get('/api/recipes/search', { 
        params: cleanFilters 
      });
      return response.data;
    } catch (error) {
      console.error('Error searching recipes:', error);
      throw error;
    }
  },

  /**
   * Get a single recipe by ID
   * @param {number} id - Recipe ID
   */
  getRecipeById: async (id) => {
    try {
      const response = await api.get(`/api/recipes/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching recipe ${id}:`, error);
      throw error;
    }
  },

  /**
   * Health check
   */
  healthCheck: async () => {
    try {
      const response = await api.get('/health');
      return response.data;
    } catch (error) {
      console.error('Health check failed:', error);
      throw error;
    }
  }
};

export default api;
