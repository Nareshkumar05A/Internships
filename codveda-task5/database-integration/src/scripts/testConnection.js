require('dotenv').config();
const database = require('../config/database');

const testConnection = async () => {
  try {
    console.log('🧪 Testing MongoDB Connection...\n');
    
    // Connect to database
    await database.connect();
    
    // Get connection status
    const status = database.getConnectionStatus();
    console.log('📊 Connection Status:');
    console.log(`   Connected: ${status.isConnected ? '✅ Yes' : '❌ No'}`);
    console.log(`   Database: ${status.dbName}`);
    console.log(`   Host: ${status.host}`);
    console.log(`   Port: ${status.port}`);
    console.log(`   Ready State: ${status.readyState}`);
    
    // Test basic operations
    const mongoose = require('mongoose');
    const db = mongoose.connection.db;
    
    console.log('\n📋 Database Operations Test:');
    
    // List collections
    const collections = await db.listCollections().toArray();
    console.log(`   Collections found: ${collections.length}`);
    
    collections.forEach(collection => {
      console.log(`     - ${collection.name}`);
    });
    
    // Get server info
    const adminDb = db.admin();
    const serverInfo = await adminDb.serverStatus();
    console.log(`\n🎯 Server Version: ${serverInfo.version}`);
    console.log(`⏰ Uptime: ${Math.round(serverInfo.uptime / 60)} minutes`);
    console.log(`🔌 Connections: ${serverInfo.connections.current}`);
    
    console.log('\n✅ All tests passed! MongoDB connection is working correctly.');
    
    process.exit(0);
    
  } catch (error) {
    console.error('💥 Connection test failed:', error.message);
    console.log('\n🔧 Troubleshooting Steps:');
    console.log('   1. Make sure MongoDB is installed and running');
    console.log('   2. Check if MongoDB Compass can connect to mongodb://localhost:27017');
    console.log('   3. Verify the MongoDB service is running (mongod)');
    console.log('   4. Check if the port 27017 is not blocked');
    
    process.exit(1);
  }
};

testConnection();