# Recipe Data Collection & API System

A comprehensive full-stack application for managing and exploring recipe data with a RESTful API backend and React frontend.

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Database Setup](#database-setup)
- [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)
- [Frontend Features](#frontend-features)
- [Project Structure](#project-structure)
- [Testing](#testing)
- [Deployment](#deployment)
- [Contributing](#contributing)

## 🎯 Overview

This system allows users to browse, search, and filter recipes through an intuitive web interface. It includes:

- **Backend**: RESTful API built with Node.js, Express, and PostgreSQL
- **Frontend**: React application with modern UI components
- **Database**: PostgreSQL with optimized indexing for fast searches
- **Data Processing**: Robust parsing and validation of recipe data

## ✨ Features

### Backend API
- 📊 **Paginated recipe listing** sorted by rating
- 🔍 **Advanced search & filtering** by title, cuisine, rating, time, and calories
- 🔢 **Individual recipe retrieval** by ID
- ⚡ **Optimized database queries** with proper indexing
- 🛡️ **Error handling** and validation
- 📝 **Comprehensive API documentation**

### Frontend Application
- 📱 **Responsive design** with Tailwind CSS
- ⭐ **Interactive star ratings** component
- 🗂️ **Sortable table** with recipe listings
- 🔎 **Real-time search** with debounced inputs
- 🖼️ **Recipe detail drawer** with nutrition information
- ⏱️ **Expandable time information** (prep, cook, total)
- 📄 **Pagination** with customizable page sizes (15, 25, 50)
- 🎨 **Modern UI/UX** with loading states and error handling

### Data Management
- 🔄 **JSON data parsing** with NaN value handling
- ⚡ **Database seeding** scripts
- 🎯 **Data validation** and cleaning
- 📈 **Statistics generation** for data insights

## 🛠️ Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **PostgreSQL** - Primary database
- **pg** - PostgreSQL client
- **CORS** - Cross-origin resource sharing
- **Helmet** - Security middleware
- **Morgan** - HTTP request logger

### Frontend
- **React 18** - Frontend library
- **Tailwind CSS** - Styling framework
- **Axios** - HTTP client
- **Headless UI** - Accessible components
- **Heroicons** - Icon library

### Development Tools
- **Nodemon** - Development server
- **Concurrently** - Run multiple processes

## 📋 Prerequisites

Before setting up the project, ensure you have the following installed:

- **Node.js** (version 16 or higher) - [Download here](https://nodejs.org/)
- **npm** (comes with Node.js) or **yarn**
- **PostgreSQL** (version 12 or higher) - [Download here](https://www.postgresql.org/download/)
- **Git** - [Download here](https://git-scm.com/)

### Verify Installation
```bash
node --version    # Should show v16+
npm --version     # Should show 8+
psql --version    # Should show PostgreSQL 12+
```

## 🚀 Installation

### 1. Clone the Repository
```bash
git clone <repository-url>
cd HarshGupta_VIT_RecipesAssessment
```

### 2. Install Dependencies
```bash
# Install root dependencies
npm install

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install

# Go back to root directory
cd ..
```

### Alternative: Install All at Once
```bash
npm run install-all
```

## 🗄️ Database Setup

### 1. Create PostgreSQL Database

#### Using psql command line:
```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE recipes_db;

# Create user (optional, for better security)
CREATE USER recipe_user WITH PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE recipes_db TO recipe_user;

# Exit psql
\q
```

#### Using pgAdmin or other GUI tools:
- Create a new database named `recipes_db`
- Ensure your user has full privileges

### 2. Configure Environment Variables

#### Backend Configuration
```bash
cd backend
cp .env.example .env
```

Edit `backend/.env` with your database credentials:
```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=recipes_db
DB_USER=postgres
DB_PASSWORD=your_password

# Server Configuration
PORT=3001
NODE_ENV=development

# CORS
FRONTEND_URL=http://localhost:3000
```

### 3. Initialize Database Schema
```bash
cd backend
npm run setup-db
```

This will create the `recipes` table and necessary indexes.

## 🧪 Demo Mode (No PostgreSQL Required)

If you don't have PostgreSQL installed or want to quickly test the application, you can run it in **Demo Mode** using sample JSON data.

### Quick Start with Demo Mode

1. **Set Demo Mode**:
   ```bash
   cd backend
   # Edit .env file and add:
   echo "DEMO_MODE=true" >> .env
   ```

2. **Ensure Sample Data**:
   Make sure `US_recipes.json` exists in the root directory (provided with the project).

3. **Start Application**:
   ```bash
   cd ..
   npm start
   ```

The backend will automatically detect demo mode and use the JSON file instead of PostgreSQL.

### Demo Mode Features
- ✅ All API endpoints work exactly the same
- ✅ Search and filtering functionality
- ✅ Pagination support
- ✅ Sample data includes 5 Southern recipes
- ✅ No database setup required
- ⚠️ Data is read-only (no POST/PUT/DELETE operations)

### 4. Seed the Database (PostgreSQL Mode)

**Important**: Ensure `US_recipes.json` is in the root directory of the project.

```bash
npm run seed
```

This process will:
- Parse the JSON file
- Handle NaN values appropriately
- Insert recipes into the database
- Display statistics about the imported data

### Expected Output:
```
Starting database seeding process...
Reading data from: /path/to/US_recipes.json
Found 143 recipes
Successfully parsed 143 recipes

=== Seeding Results ===
Total recipes processed: 143
Successfully inserted: 143
Skipped (invalid/errors): 0

=== Verification ===
Records in database: 143
✅ Database seeding completed successfully!

=== Sample Top Rated Recipes ===
1. Old Charleston-Style Shrimp and Grits (Southern Recipes) - 4.9⭐ - 75 min
2. Honey BBQ Sauce (Southern Recipes) - 4.9⭐ - 30 min
3. Mini Key Lime Pies (Southern Desserts) - 4.9⭐ - 85 min
4. Memaw's Pet Milk Pudding (Southern Desserts) - 4.9⭐ - 40 min
5. Grandma's Iron Skillet Apple Pie (Southern Desserts) - 4.9⭐ - 75 min
```

## 🏃‍♂️ Running the Application

### Development Mode (Recommended)

#### Option 1: Run Both Frontend and Backend Together
```bash
# From the root directory
npm start
```

This will start both servers concurrently:
- Backend API: http://localhost:3001
- Frontend React App: http://localhost:3000

#### Option 2: Run Servers Separately

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm start
```

### Production Mode

#### Build Frontend:
```bash
cd frontend
npm run build
```

#### Start Backend:
```bash
cd backend
npm start
```

### Verify Installation

1. **Check Backend API**: Visit http://localhost:3001
   - Should show API information and available endpoints

2. **Check Database Connection**: Visit http://localhost:3001/health
   - Should return `{"status": "OK", ...}`

3. **Check Frontend**: Visit http://localhost:3000
   - Should show the Recipe Collection interface

4. **Test API Endpoints**: 
   ```bash
   curl http://localhost:3001/api/recipes
   ```

## 📚 API Documentation

### Base URL
```
http://localhost:3001
```

### Available Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check |
| GET | `/api/recipes` | Get all recipes (paginated) |
| GET | `/api/recipes/search` | Search recipes with filters |
| GET | `/api/recipes/:id` | Get specific recipe by ID |

### Query Parameters

#### `/api/recipes`
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10, max: 50)

#### `/api/recipes/search`
- `title` (optional): Search by title (partial match)
- `cuisine` (optional): Filter by cuisine (exact match)
- `rating` (optional): Filter by rating (`>=4.5`, `<=3.0`, `=4.8`)
- `total_time` (optional): Filter by time (`<=60`, `>=120`)
- `calories` (optional): Filter by calories (`<=400`, `>=200`)
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10, max: 50)

### Example API Calls

```bash
# Get all recipes
curl "http://localhost:3001/api/recipes?page=1&limit=10"

# Search by title
curl "http://localhost:3001/api/recipes/search?title=pie"

# Filter by rating and calories
curl "http://localhost:3001/api/recipes/search?rating=>=4.5&calories=<=400"

# Get specific recipe
curl "http://localhost:3001/api/recipes/1"
```

For detailed API documentation with examples, see [API_TESTING.md](API_TESTING.md).

## 🖥️ Frontend Features

### Recipe Table
- **Sortable columns**: Title, Cuisine, Rating, Total Time, Serves
- **Clickable rows**: Opens detailed recipe view
- **Responsive design**: Works on mobile and desktop
- **Loading states**: Smooth user experience

### Search & Filtering
- **Real-time search**: Debounced input for performance
- **Multiple filters**: Title, cuisine, rating, time, calories
- **Filter operators**: Support for `>=`, `<=`, `=` operators
- **Clear filters**: Easy reset functionality

### Recipe Detail Drawer
- **Complete recipe information**: Title, cuisine, description, rating
- **Expandable time section**: Shows prep time, cook time, total time
- **Nutrition table**: Comprehensive nutritional information
- **Responsive design**: Slides in from the right

### Pagination
- **Customizable page sizes**: 15, 25, or 50 items per page
- **Smart pagination**: Shows relevant page numbers
- **Navigation controls**: Previous/Next buttons

### Error Handling
- **Network errors**: User-friendly error messages
- **Empty states**: Clear messages when no results found
- **Loading indicators**: Visual feedback during requests

## 📁 Project Structure

```
HarshGupta_VIT_RecipesAssessment/
├── 📁 backend/
│   ├── 📁 config/
│   │   └── database.js          # Database connection
│   ├── 📁 controllers/
│   │   └── recipeController.js  # API logic
│   ├── 📁 routes/
│   │   └── recipes.js           # API routes
│   ├── 📁 scripts/
│   │   ├── setupDatabase.js     # Database setup
│   │   └── seedData.js          # Data seeding
│   ├── 📁 utils/
│   │   └── dataParser.js        # JSON parsing utilities
│   ├── .env.example             # Environment template
│   ├── package.json             # Backend dependencies
│   └── server.js                # Express server
├── 📁 frontend/
│   ├── 📁 public/
│   │   └── index.html           # HTML template
│   ├── 📁 src/
│   │   ├── 📁 components/
│   │   │   ├── StarRating.jsx   # Star rating component
│   │   │   └── RecipeDrawer.jsx # Recipe detail drawer
│   │   ├── 📁 services/
│   │   │   └── api.js           # API service
│   │   ├── App.jsx              # Main React component
│   │   └── index.js             # React entry point
│   └── package.json             # Frontend dependencies
├── 📄 API_TESTING.md            # API documentation
├── 📄 README.md                 # This file
├── 📄 package.json              # Root dependencies
└── 📄 US_recipes.json           # Recipe data (required)
```

## 🧪 Testing

### Automated API Testing (Recommended)

**PowerShell (Windows):**
```powershell
# Run the comprehensive API test script
.\test-api.ps1
```

This script tests all endpoints and provides detailed feedback on:
- ✅ Health check and API status
- ✅ Pagination functionality  
- ✅ Search and filtering capabilities
- ✅ Individual recipe retrieval
- ✅ Error handling for invalid requests

### Manual Backend Testing
```bash
# Test API endpoints
curl -X GET http://localhost:3001/health
curl -X GET http://localhost:3001/api/recipes
curl -X GET "http://localhost:3001/api/recipes/search?title=pie"
```

### Frontend Testing
```bash
cd frontend
npm test
```

### Database Testing
```bash
# Connect to database and verify data
psql -U postgres -d recipes_db -c "SELECT COUNT(*) FROM recipes;"
psql -U postgres -d recipes_db -c "SELECT title, rating FROM recipes ORDER BY rating DESC LIMIT 5;"
```

### Load Testing
```bash
# Test with maximum page size
curl "http://localhost:3001/api/recipes?limit=50"

# Test complex search
curl "http://localhost:3001/api/recipes/search?title=chicken&rating=>=4.0&total_time=<=60"
```

## 🚀 Deployment

### Production Environment Setup

#### 1. Environment Configuration
Create production `.env` file:
```env
DB_HOST=your-production-db-host
DB_NAME=recipes_prod
DB_USER=recipe_user
DB_PASSWORD=secure_production_password
PORT=3001
NODE_ENV=production
FRONTEND_URL=https://your-frontend-domain.com
```

#### 2. Database Setup
```bash
# Create production database
createdb -U postgres recipes_prod

# Run setup and seeding
NODE_ENV=production npm run setup-db
NODE_ENV=production npm run seed
```

#### 3. Build Frontend
```bash
cd frontend
npm run build
```

#### 4. Deployment Options

**Option A: Traditional Server (PM2)**
```bash
# Install PM2 globally
npm install -g pm2

# Start backend with PM2
cd backend
pm2 start server.js --name recipe-api

# Serve frontend with nginx/apache
```

**Option B: Docker**
```dockerfile
# Dockerfile example for backend
FROM node:16-alpine
WORKDIR /app
COPY backend/package*.json ./
RUN npm ci --only=production
COPY backend/ ./
EXPOSE 3001
CMD ["node", "server.js"]
```

**Option C: Cloud Platforms**
- **Heroku**: Deploy backend with Heroku Postgres
- **Vercel**: Deploy frontend with serverless functions
- **AWS**: Use EC2 + RDS or ECS + RDS
- **Digital Ocean**: App Platform with managed database

### Performance Optimization

#### Database
- Enable connection pooling
- Add database indexes for frequently queried fields
- Use read replicas for scaling

#### Frontend
- Enable gzip compression
- Implement service worker for caching
- Use CDN for static assets

#### Backend
- Implement request rate limiting
- Add response caching for frequently requested data
- Use clustering for multi-core support

## 🤝 Contributing

### Development Workflow

1. **Fork the repository**
2. **Create a feature branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```
3. **Make your changes**
4. **Test thoroughly**
5. **Commit with clear messages**
   ```bash
   git commit -m "feat: add recipe search functionality"
   ```
6. **Push and create pull request**

### Code Style
- Use ESLint and Prettier for consistent formatting
- Follow conventional commit messages
- Write meaningful comments for complex logic
- Ensure all tests pass before submitting

### Bug Reports
When reporting bugs, include:
- Steps to reproduce
- Expected behavior
- Actual behavior
- Environment details (Node.js version, OS, etc.)
- Screenshots if applicable

## 📄 License

This project is developed for educational purposes as part of the VIT assessment.

## 🆘 Troubleshooting

### Common Issues

#### Database Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:5432
```
**Solution**: Ensure PostgreSQL is running and credentials in `.env` are correct.

#### Port Already in Use
```
Error: listen EADDRINUSE: address already in use :::3001
```
**Solution**: Kill existing process or change port:
```bash
lsof -ti:3001 | xargs kill -9
```

#### Missing US_recipes.json
```
Error: US_recipes.json file not found
```
**Solution**: Ensure `US_recipes.json` is in the project root directory.

#### Frontend Not Loading
- Check that backend is running on port 3001
- Verify CORS settings allow localhost:3000
- Clear browser cache and reload

#### Database Seeding Fails
- Verify database exists and is accessible
- Check that JSON file is valid
- Ensure sufficient disk space

### Getting Help

1. Check the [API_TESTING.md](API_TESTING.md) for endpoint testing
2. Review error logs in the console
3. Verify all prerequisites are installed
4. Test database connectivity manually

For additional support, please review the error messages carefully and ensure all setup steps have been completed.

---

🎉 **Congratulations!** You now have a fully functional Recipe Data Collection and API system running. The application provides a modern, responsive interface for browsing and searching recipes with a robust backend API.
