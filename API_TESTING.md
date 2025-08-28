# API Testing Guide

This document provides comprehensive testing examples for the Recipe API endpoints.

## Base URL
```
http://localhost:3001
```

## Available Endpoints

### 1. Health Check
**GET** `/health`

Test server status and connectivity.

**Example Request:**
```bash
curl -X GET http://localhost:3001/health
```

**Example Response:**
```json
{
  "status": "OK",
  "message": "Recipe API is running",
  "timestamp": "2024-08-27T10:30:00.000Z",
  "environment": "development"
}
```

---

### 2. Get All Recipes (Paginated)
**GET** `/api/recipes`

Retrieve all recipes with pagination, sorted by rating (descending).

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10, max: 50)

**Example Requests:**

```bash
# Basic request - first 10 recipes
curl -X GET http://localhost:3001/api/recipes

# Get page 2 with 15 items per page
curl -X GET "http://localhost:3001/api/recipes?page=2&limit=15"

# Get maximum items per page (50)
curl -X GET "http://localhost:3001/api/recipes?page=1&limit=50"
```

**Example Response:**
```json
{
  "page": 1,
  "limit": 10,
  "total": 143,
  "totalPages": 15,
  "hasNext": true,
  "hasPrev": false,
  "data": [
    {
      "id": 1,
      "cuisine": "Southern Recipes",
      "title": "Sweet Potato Pie",
      "rating": 4.8,
      "prep_time": 15,
      "cook_time": 100,
      "total_time": 115,
      "description": "Shared from a Southern recipe, this homemade sweet potato pie...",
      "nutrients": {
        "calories": "389 kcal",
        "carbohydrateContent": "48 g",
        "cholesterolContent": "78 mg",
        "fiberContent": "3 g",
        "proteinContent": "5 g",
        "saturatedFatContent": "10 g",
        "sodiumContent": "254 mg",
        "sugarContent": "28 g",
        "fatContent": "21 g"
      },
      "serves": "8 servings"
    }
  ]
}
```

---

### 3. Search Recipes
**GET** `/api/recipes/search`

Search and filter recipes based on various criteria.

**Query Parameters:**
- `title` (optional): Search by recipe title (partial match, case-insensitive)
- `cuisine` (optional): Filter by cuisine (exact match, case-insensitive)
- `rating` (optional): Filter by rating (supports >=, <=, = operators)
- `total_time` (optional): Filter by total cooking time in minutes
- `calories` (optional): Filter by calories from nutrition info
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10, max: 50)

**Example Requests:**

```bash
# Search by title (partial match)
curl -X GET "http://localhost:3001/api/recipes/search?title=pie"

# Filter by cuisine
curl -X GET "http://localhost:3001/api/recipes/search?cuisine=Southern%20Recipes"

# Filter by rating (recipes with rating >= 4.5)
curl -X GET "http://localhost:3001/api/recipes/search?rating=%3E%3D4.5"

# Filter by total time (recipes <= 60 minutes)
curl -X GET "http://localhost:3001/api/recipes/search?total_time=%3C%3D60"

# Filter by calories (recipes <= 400 calories)
curl -X GET "http://localhost:3001/api/recipes/search?calories=%3C%3D400"

# Complex search - pie recipes with rating >= 4.5 and <= 400 calories
curl -X GET "http://localhost:3001/api/recipes/search?title=pie&rating=%3E%3D4.5&calories=%3C%3D400"

# Search with pagination
curl -X GET "http://localhost:3001/api/recipes/search?cuisine=Southern%20Recipes&page=2&limit=20"
```

**URL Encoding Notes:**
- `>=` should be encoded as `%3E%3D`
- `<=` should be encoded as `%3C%3D`
- Spaces should be encoded as `%20`

**Example Response:**
```json
{
  "page": 1,
  "limit": 10,
  "total": 5,
  "totalPages": 1,
  "filters": {
    "title": "pie",
    "rating": ">=4.5"
  },
  "data": [
    {
      "id": 1,
      "cuisine": "Southern Recipes",
      "title": "Sweet Potato Pie",
      "rating": 4.8,
      "prep_time": 15,
      "cook_time": 100,
      "total_time": 115,
      "description": "Shared from a Southern recipe...",
      "nutrients": {
        "calories": "389 kcal"
      },
      "serves": "8 servings"
    }
  ]
}
```

---

### 4. Get Recipe by ID
**GET** `/api/recipes/:id`

Retrieve a specific recipe by its ID.

**Path Parameters:**
- `id`: Recipe ID (integer)

**Example Requests:**

```bash
# Get recipe with ID 1
curl -X GET http://localhost:3001/api/recipes/1

# Get recipe with ID 25
curl -X GET http://localhost:3001/api/recipes/25
```

**Example Success Response:**
```json
{
  "id": 1,
  "cuisine": "Southern Recipes",
  "title": "Sweet Potato Pie",
  "rating": 4.8,
  "prep_time": 15,
  "cook_time": 100,
  "total_time": 115,
  "description": "Shared from a Southern recipe, this homemade sweet potato pie is easy to make with boiled sweet potato. Try it, it may just be the best you've ever tasted!",
  "nutrients": {
    "calories": "389 kcal",
    "carbohydrateContent": "48 g",
    "cholesterolContent": "78 mg",
    "fiberContent": "3 g",
    "proteinContent": "5 g",
    "saturatedFatContent": "10 g",
    "sodiumContent": "254 mg",
    "sugarContent": "28 g",
    "fatContent": "21 g",
    "unsaturatedFatContent": "0 g"
  },
  "serves": "8 servings"
}
```

**Example Error Response (Recipe Not Found):**
```json
{
  "error": "Not found",
  "message": "Recipe not found"
}
```

---

## Error Responses

The API returns appropriate HTTP status codes and error messages:

### 400 Bad Request
```json
{
  "error": "Bad request",
  "message": "Invalid recipe ID"
}
```

### 404 Not Found
```json
{
  "error": "Not found", 
  "message": "Recipe not found"
}
```

### 500 Internal Server Error
```json
{
  "error": "Internal server error",
  "message": "Failed to fetch recipes"
}
```

---

## Testing with Postman

### Import Collection

Create a Postman collection with the following requests:

1. **Health Check**
   - Method: GET
   - URL: `{{baseUrl}}/health`

2. **Get All Recipes**
   - Method: GET
   - URL: `{{baseUrl}}/api/recipes`
   - Params: `page=1&limit=10`

3. **Search Recipes - By Title**
   - Method: GET
   - URL: `{{baseUrl}}/api/recipes/search`
   - Params: `title=pie`

4. **Search Recipes - Complex Filter**
   - Method: GET
   - URL: `{{baseUrl}}/api/recipes/search`
   - Params: `title=pie&rating=>=4.5&calories=<=400`

5. **Get Recipe by ID**
   - Method: GET
   - URL: `{{baseUrl}}/api/recipes/1`

### Environment Variables
Create an environment with:
- `baseUrl`: `http://localhost:3001`

---

## Testing Scenarios

### 1. Basic Functionality Test
```bash
# 1. Check if server is running
curl -X GET http://localhost:3001/health

# 2. Get first page of recipes
curl -X GET http://localhost:3001/api/recipes

# 3. Get a specific recipe
curl -X GET http://localhost:3001/api/recipes/1
```

### 2. Pagination Test
```bash
# Test different page sizes
curl -X GET "http://localhost:3001/api/recipes?page=1&limit=15"
curl -X GET "http://localhost:3001/api/recipes?page=2&limit=15" 
curl -X GET "http://localhost:3001/api/recipes?page=1&limit=50"
```

### 3. Search & Filter Test
```bash
# Title search
curl -X GET "http://localhost:3001/api/recipes/search?title=chicken"

# Cuisine filter  
curl -X GET "http://localhost:3001/api/recipes/search?cuisine=Southern%20Recipes"

# Rating filters
curl -X GET "http://localhost:3001/api/recipes/search?rating=%3E%3D4.5"
curl -X GET "http://localhost:3001/api/recipes/search?rating=%3C%3D4.0"
curl -X GET "http://localhost:3001/api/recipes/search?rating=%3D4.8"

# Time filters
curl -X GET "http://localhost:3001/api/recipes/search?total_time=%3C%3D60"
curl -X GET "http://localhost:3001/api/recipes/search?total_time=%3E%3D120"

# Calorie filters
curl -X GET "http://localhost:3001/api/recipes/search?calories=%3C%3D400"
curl -X GET "http://localhost:3001/api/recipes/search?calories=%3E%3D500"
```

### 4. Edge Cases Test
```bash
# Invalid recipe ID
curl -X GET http://localhost:3001/api/recipes/99999

# Invalid page number
curl -X GET "http://localhost:3001/api/recipes?page=0"

# Invalid limit (too high)
curl -X GET "http://localhost:3001/api/recipes?limit=1000"

# Empty search
curl -X GET "http://localhost:3001/api/recipes/search?title=nonexistentrecipe"
```

### 5. Performance Test
```bash
# Large page size
curl -X GET "http://localhost:3001/api/recipes?limit=50"

# Complex search with multiple filters
curl -X GET "http://localhost:3001/api/recipes/search?title=pie&cuisine=Southern%20Recipes&rating=%3E%3D4.0&total_time=%3C%3D120&calories=%3C%3D500"
```

---

## Expected Response Times

- **Health Check**: < 50ms
- **Get All Recipes**: < 200ms
- **Search Recipes**: < 300ms (depending on complexity)
- **Get Recipe by ID**: < 100ms

---

## Rate Limiting

Currently, no rate limiting is implemented. In production, consider implementing:
- 100 requests per minute per IP
- 1000 requests per hour per IP

---

## CORS Support

The API supports CORS for the following origins:
- `http://localhost:3000` (React development server)
- `http://127.0.0.1:3000`
- Any origin in development mode
