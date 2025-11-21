require('dotenv').config();
const database = require('../config/database');

const dropDatabase = async () => {
  try {
    console.log('🗑️  Attempting to drop database...');
    
    await database.connect();
    const mongoose = require('mongoose');
    
    // Drop the current database
    await mongoose.connection.db.dropDatabase();
    console.log('✅ Database dropped successfully');
    
    await database.disconnect();
    process.exit(0);
    
  } catch (error) {
    console.error('💥 Failed to drop database:', error.message);
    process.exit(1);
  }
};

// Only run if confirmed
if (process.argv.includes('--confirm')) {
  dropDatabase();
} else {
  console.log('❌ Safety check: Use --confirm flag to actually drop the database');
  console.log('   Example: npm run db:drop -- --confirm');
  process.exit(1);
}