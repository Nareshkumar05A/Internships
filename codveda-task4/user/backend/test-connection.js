const mongoose = require('mongoose');
require('dotenv').config();

console.log('🔍 Testing MongoDB Connection...');

// Test multiple connection strings
const testConnections = [
    'mongodb://localhost:27017/user_management_system',
    'mongodb://localhost:27017/test',
    'mongodb://localhost:27017'
];

async function testConnection(uri) {
    try {
        console.log(`\nTrying: ${uri}`);
        await mongoose.connect(uri, {
            serverSelectionTimeoutMS: 5000,
            socketTimeoutMS: 45000,
        });
        console.log('✅ SUCCESS: Connected to MongoDB!');
        console.log('Database:', mongoose.connection.db.databaseName);
        await mongoose.connection.close();
        return true;
    } catch (error) {
        console.log('❌ FAILED:', error.message);
        return false;
    }
}

async function runTests() {
    for (const uri of testConnections) {
        const success = await testConnection(uri);
        if (success) {
            console.log('\n🎉 Use this connection string:', uri);
            break;
        }
    }
}

runTests();