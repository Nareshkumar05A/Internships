require('dotenv').config();

const config = {
  // Server configuration
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  
  // Database configuration
  database: {
    mongodb: {
      uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/blog_database',
      options: {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      }
    }
  },
  
  // JWT configuration
  jwt: {
    secret: process.env.JWT_SECRET || 'fallback-secret-key',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  },
  
  // Client configuration
  client: {
    url: process.env.CLIENT_URL || 'http://localhost:3000'
  }
};

// Validate required environment variables
const requiredEnvVars = ['MONGODB_URI'];
requiredEnvVars.forEach(envVar => {
  if (!process.env[envVar]) {
    console.warn(`⚠️  Warning: ${envVar} environment variable is not set`);
  }
});

module.exports = config;