const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
require('dotenv').config();

// Check if we should run in demo mode (when database is not available)
let DEMO_MODE = process.env.DEMO_MODE === 'true' || process.env.NODE_ENV === 'demo';

// Load routes - if database is not available, the recipe controller will automatically use demo mode
const recipeRoutes = require('./routes/recipes');

// Final check for demo mode - the recipe controller might have switched to demo mode
if (process.env.DEMO_MODE === 'true') {
  DEMO_MODE = true;
  console.log('⚠️ Running in DEMO MODE - using JSON file instead of PostgreSQL');
}

// Initialize Express app
const app = express();

// Environment variables
const PORT = process.env.PORT || 3001;
const NODE_ENV = process.env.NODE_ENV || 'development';
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
}));

// CORS configuration
const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (mobile apps, Postman, etc.)
    if (!origin) return callback(null, true);
    
    const allowedOrigins = [
      FRONTEND_URL,
      'http://localhost:3000',
      'http://127.0.0.1:3000'
    ];
    
    if (allowedOrigins.includes(origin) || NODE_ENV === 'development') {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
};

app.use(cors(corsOptions));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logging middleware
if (NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    message: 'Recipe API is running',
    timestamp: new Date().toISOString(),
    environment: NODE_ENV
  });
});

// API routes
app.use('/api/recipes', recipeRoutes);

// Default route
app.get('/', (req, res) => {
  res.json({
    message: 'Recipe Data Collection API',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      recipes: {
        getAll: '/api/recipes?page=1&limit=10',
        search: '/api/recipes/search?title=pie&rating=>=4.5',
        getById: '/api/recipes/:id'
      }
    },
    documentation: 'See README.md for detailed API documentation'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Not Found',
    message: `Route ${req.originalUrl} not found`,
    availableEndpoints: [
      'GET /',
      'GET /health',
      'GET /api/recipes',
      'GET /api/recipes/search',
      'GET /api/recipes/:id'
    ]
  });
});

// Global error handler
app.use((error, req, res, next) => {
  console.error('Global error handler:', error);
  
  // CORS error
  if (error.message === 'Not allowed by CORS') {
    return res.status(403).json({
      error: 'CORS Error',
      message: 'Origin not allowed'
    });
  }
  
  // Default error response
  res.status(error.status || 500).json({
    error: error.name || 'Internal Server Error',
    message: error.message || 'Something went wrong',
    ...(NODE_ENV === 'development' && { stack: error.stack })
  });
});

// Graceful shutdown handling
process.on('SIGTERM', () => {
  console.log('SIGTERM received. Shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT received. Shutting down gracefully...');
  process.exit(0);
});

// Start server
app.listen(PORT, () => {
  const modeDisplay = DEMO_MODE ? '🧪 DEMO MODE' : '💾 DATABASE MODE';
  console.log(`
  ╔════════════════════════════════════════════════════════════════════════╗
  ║                          Recipe API Server                            ║
  ║                                                                        ║
  ║  🚀 Server running on: http://localhost:${PORT}                         ║
  ║  📚 Environment: ${NODE_ENV.padEnd(10)}                                    ║
  ║  🌐 CORS Origin: ${FRONTEND_URL}                  ║
  ║  ${modeDisplay.padEnd(16)} - Data source: ${DEMO_MODE ? 'JSON file' : 'PostgreSQL'}           ║
  ║                                                                        ║
  ║  Available endpoints:                                                  ║
  ║  • GET  /                     - API information                        ║
  ║  • GET  /health               - Health check                           ║
  ║  • GET  /api/recipes          - Get all recipes (paginated)           ║
  ║  • GET  /api/recipes/search   - Search recipes with filters           ║
  ║  • GET  /api/recipes/:id      - Get single recipe                      ║
  ║                                                                        ║
  ║  💡 Tip: Visit http://localhost:${PORT} for API documentation           ║
  ╚════════════════════════════════════════════════════════════════════════╝
  `);
});

module.exports = app;
