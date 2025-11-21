const mongoose = require('mongoose');
require('dotenv').config();

async function setup() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    const User = require('./models/User');
    
    // Create admin user if doesn't exist
    const adminExists = await User.findOne({ email: 'admin@taskapp.com' });
    if (!adminExists) {
      await User.create({
        username: 'admin',
        name: 'Admin User',
        email: 'admin@taskapp.com',
        password: 'admin123',
        role: 'admin'
      });
      console.log('Admin user created:');
      console.log('Username: admin');
      console.log('Email: admin@taskapp.com');
      console.log('Password: admin123');
    } else {
      console.log('Admin user already exists');
    }

    // Create test manager user
    const managerExists = await User.findOne({ email: 'manager@taskapp.com' });
    if (!managerExists) {
      await User.create({
        username: 'manager',
        name: 'Manager User',
        email: 'manager@taskapp.com',
        password: 'manager123',
        role: 'manager'
      });
      console.log('Manager user created: manager@taskapp.com / manager123');
    }

    // Create test regular user
    const userExists = await User.findOne({ email: 'user@taskapp.com' });
    if (!userExists) {
      await User.create({
        username: 'testuser',
        name: 'Test User',
        email: 'user@taskapp.com',
        password: 'user123',
        role: 'user'
      });
      console.log('Test user created: user@taskapp.com / user123');
    }

    console.log('\nSetup completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Setup error:', error);
    process.exit(1);
  }
}

setup();