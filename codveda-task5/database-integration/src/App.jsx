require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const database = require('./config/database');
const routes = require('./routes');
const healthRoutes = require('./routes/health');
const errorHandler = require('./middleware/errorHandler');
const config = require('./config/environment');

class Application {
  constructor() {
    this.app = express();
    this.setupMiddleware();
    this.setupRoutes();
    this.setupErrorHandling();
  }

  setupMiddleware() {
    // Security middleware
    this.app.use(helmet());

    // CORS middleware
    this.app.use(cors({
      origin: config.client.url,
      credentials: true
    }));

    // Rate limiting
    const limiter = rateLimit({
      windowMs: 15 * 60 * 1000, // 15 minutes
      max: 1000, // limit each IP to 1000 requests per windowMs
      message: {
        status: 'error',
        message: 'Too many requests from this IP, please try again later.'
      },
      standardHeaders: true,
      legacyHeaders: false,
    });
    this.app.use('/api', limiter);

    // Body parsing middleware
    this.app.use(express.json({ limit: '10mb' }));
    this.app.use(express.urlencoded({ extended: true, limit: '10mb' }));

    // Request logging middleware
    this.app.use((req, res, next) => {
      const timestamp = new Date().toISOString();
      console.log(`[${timestamp}] ${req.method} ${req.path} - IP: ${req.ip}`);
      next();
    });
  }

  setupRoutes() {
    // Health check routes
    this.app.use('/api/health', healthRoutes);
    
    // API routes
    this.app.use('/api', routes);

    // Root route
    this.app.get('/', (req, res) => {
      res.status(200).json({
        status: 'success',
        message: 'Blog API Server is Running!',
        timestamp: new Date().toISOString(),
        environment: config.nodeEnv,
        documentation: '/api/health/database'
      });
    });

    // 404 handler
    this.app.use('*', (req, res) => {
      res.status(404).json({
        status: 'error',
        message: `Route ${req.originalUrl} not found`,
        timestamp: new Date().toISOString()
      });
    });
  }

  setupErrorHandling() {
    this.app.use(errorHandler);
  }

  async start() {
    try {
      // Connect to database first
      console.log('🚀 Starting Blog API Server...');
      console.log('📁 Environment:', config.nodeEnv);
      
      await database.connect();
      
      // Start server
      const server = this.app.listen(config.port, () => {
        console.log('\n🎉 Blog API Server Started Successfully!');
        console.log('=========================================');
        console.log(`📍 Server URL: http://localhost:${config.port}`);
        console.log(`📚 API Base: http://localhost:${config.port}/api`);
        console.log(`🏥 Health Check: http://localhost:${config.port}/api/health/database`);
        console.log(`🗄️  Database: ${config.database.mongodb.uri}`);
        console.log('=========================================\n');
      });

      // Graceful shutdown
      this.setupGracefulShutdown(server);

    } catch (error) {
      console.error('💥 Failed to start server:', error.message);
      process.exit(1);
    }
  }

  setupGracefulShutdown(server) {
    const shutdown = async (signal) => {
      console.log(`\n👋 ${signal} received, starting graceful shutdown...`);
      
      server.close(async () => {
        console.log('🌐 HTTP server closed');
        
        await database.disconnect();
        console.log('📦 Database connection closed');
        
        console.log('👋 Process terminated gracefully');
        process.exit(0);
      });

      // Force close after 10 seconds
      setTimeout(() => {
        console.log('💥 Forcing shutdown after timeout');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  }
}

// Create and start the application
const app = new Application();

// Only start the server if this file is run directly
if (require.main === module) {
  app.start();
}

module.exports = app.app;