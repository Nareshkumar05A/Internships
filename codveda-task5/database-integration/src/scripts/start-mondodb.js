const { exec } = require('child_process');
const { promisify } = require('util');
const execAsync = promisify(exec);

async function startMongoDB() {
  try {
    console.log('🚀 Starting MongoDB...');
    
    // Try to start MongoDB using Docker
    try {
      await execAsync('docker run -d -p 27017:27017 --name mongodb -v mongodb_data:/data/db mongo:latest');
      console.log('✅ MongoDB started successfully with Docker');
    } catch (dockerError) {
      console.log('❌ Docker method failed, trying system service...');
      
      // Try system service (Linux/Mac)
      try {
        await execAsync('sudo systemctl start mongod');
        console.log('✅ MongoDB started via system service');
      } catch (systemError) {
        console.log('❌ System service failed, trying brew (macOS)...');
        
        // Try brew (macOS)
        try {
          await execAsync('brew services start mongodb-community');
          console.log('✅ MongoDB started via brew');
        } catch (brewError) {
          console.log('💥 All startup methods failed. Please start MongoDB manually.');
          console.log('📖 Manual startup options:');
          console.log('   - Docker: docker run -d -p 27017:27017 --name mongodb mongo:latest');
          console.log('   - System: sudo systemctl start mongod');
          console.log('   - Brew: brew services start mongodb-community');
        }
      }
    }
    
    // Wait for MongoDB to be ready
    console.log('⏳ Waiting for MongoDB to be ready...');
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    console.log('🎉 MongoDB should be ready at mongodb://localhost:27017');
    
  } catch (error) {
    console.error('💥 Error starting MongoDB:', error);
  }
}

startMongoDB();