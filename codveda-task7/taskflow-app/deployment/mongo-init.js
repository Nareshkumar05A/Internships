// Initialize MongoDB with sample data
db = db.getSiblingDB('taskflow');

// Create collections
db.createCollection('users');
db.createCollection('projects');
db.createCollection('tasks');
db.createCollection('notifications');

// Create indexes for better performance
db.users.createIndex({ "email": 1 }, { unique: true });
db.projects.createIndex({ "manager": 1 });
db.projects.createIndex({ "members": 1 });
db.tasks.createIndex({ "project": 1 });
db.tasks.createIndex({ "assignee": 1 });
db.tasks.createIndex({ "dueDate": 1 });
db.notifications.createIndex({ "user": 1 });

print('MongoDB initialized successfully');