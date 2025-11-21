const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        // Temporary hardcoded connection string for testing
        const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/user_management_system';
        
        console.log('🔗 Connecting to MongoDB:', mongoURI);
        
        const conn = await mongoose.connect(mongoURI);
        console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.error('❌ Database connection error:', error.message);
        process.exit(1);
    }
};

module.exports = connectDB;