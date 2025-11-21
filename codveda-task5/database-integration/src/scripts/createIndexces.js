require('dotenv').config();
const connectDB = require('../config/database');
const { createIndexes } = require('../utils/databaseOptimization');

const runIndexCreation = async () => {
  try {
    await connectDB();
    await createIndexes();
    console.log('🎉 Index creation completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('💥 Index creation failed:', error);
    process.exit(1);
  }
};

runIndexCreation();