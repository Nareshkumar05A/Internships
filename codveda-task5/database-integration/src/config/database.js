const mongoose = require('mongoose');
const config = require('./environment');

class DatabaseConnection {
  constructor() {
    this.isConnected = false;
    this.connection = null;
  }

  async connect() {
    try {
      if (this.isConnected) {
        console.log('✅ Using existing database connection');
        return this.connection;
      }

      console.log('🔄 Attempting to connect to MongoDB...');
      console.log(`📊 Connection URI: ${config.database.mongodb.uri}`);

      // Connection options for better performance and stability
      const options = {
        ...config.database.mongodb.options,
        maxPoolSize: 10, // Maximum number of sockets in the connection pool
        serverSelectionTimeoutMS: 5000, // Keep trying to send operations for 5 seconds
        socketTimeoutMS: 45000, // Close sockets after 45 seconds of inactivity
        family: 4, // Use IPv4, skip trying IPv6
      };

      this.connection = await mongoose.connect(config.database.mongodb.uri, options);
      
      this.isConnected = true;
      console.log('✅ MongoDB Connected Successfully!');
      console.log(`📁 Database: ${this.connection.connection.name}`);
      console.log(`🎯 Host: ${this.connection.connection.host}`);
      console.log(`🔌 Port: ${this.connection.connection.port}`);
      console.log(`👤 User: ${this.connection.connection.user || 'No authentication'}`);

      this.setupEventHandlers();
      return this.connection;

    } catch (error) {
      console.error('💥 MongoDB Connection Failed:', error.message);
      console.log('🔧 Troubleshooting Tips:');
      console.log('   1. Make sure MongoDB is running on your system');
      console.log('   2. Check if MongoDB Compass is connected to mongodb://localhost:27017');
      console.log('   3. Verify the database name in the connection string');
      console.log('   4. Ensure no other application is using the same port');
      
      process.exit(1);
    }
  }

  setupEventHandlers() {
    mongoose.connection.on('connected', () => {
      console.log('🔗 Mongoose connected to MongoDB');
    });

    mongoose.connection.on('error', (err) => {
      console.error('❌ Mongoose connection error:', err.message);
      this.isConnected = false;
    });

    mongoose.connection.on('disconnected', () => {
      console.log('🔌 Mongoose disconnected from MongoDB');
      this.isConnected = false;
    });

    mongoose.connection.on('reconnected', () => {
      console.log('🔄 Mongoose reconnected to MongoDB');
      this.isConnected = true;
    });

    // Close the connection when the Node process ends
    process.on('SIGINT', async () => {
      await mongoose.connection.close();
      console.log('📦 MongoDB connection closed through app termination');
      process.exit(0);
    });
  }

  async disconnect() {
    if (this.isConnected) {
      await mongoose.connection.close();
      this.isConnected = false;
      console.log('📤 MongoDB connection closed');
    }
  }

  getConnectionStatus() {
    return {
      isConnected: this.isConnected,
      readyState: mongoose.connection.readyState,
      dbName: mongoose.connection.name,
      host: mongoose.connection.host,
      port: mongoose.connection.port
    };
  }
}

// Create a singleton instance
const database = new DatabaseConnection();

module.exports = database;