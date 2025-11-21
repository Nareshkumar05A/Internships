const mongoose = require('mongoose');

const createIndexes = async () => {
  try {
    console.log('🔄 Creating database indexes...');

    // User indexes
    await mongoose.connection.collection('users').createIndex({ email: 1 });
    await mongoose.connection.collection('users').createIndex({ username: 1 });
    await mongoose.connection.collection('users').createIndex({ createdAt: -1 });
    await mongoose.connection.collection('users').createIndex({ role: 1, isActive: 1 });

    // Post indexes
    await mongoose.connection.collection('posts').createIndex({ author: 1, status: 1 });
    await mongoose.connection.collection('posts').createIndex({ status: 1, publishedAt: -1 });
    await mongoose.connection.collection('posts').createIndex({ slug: 1 });
    await mongoose.connection.collection('posts').createIndex({ tags: 1 });
    await mongoose.connection.collection('posts').createIndex({ 
      title: 'text', 
      content: 'text' 
    }, {
      weights: {
        title: 10,
        content: 5
      },
      name: 'PostTextIndex'
    });

    // Comment indexes
    await mongoose.connection.collection('comments').createIndex({ post: 1, createdAt: -1 });
    await mongoose.connection.collection('comments').createIndex({ author: 1 });
    await mongoose.connection.collection('comments').createIndex({ parentComment: 1 });
    await mongoose.connection.collection('comments').createIndex({ post: 1, parentComment: 1, depth: 1 });
    await mongoose.connection.collection('comments').createIndex({ status: 1 });

    // Like indexes
    await mongoose.connection.collection('likes').createIndex({ user: 1, post: 1 }, { 
      unique: true, 
      partialFilterExpression: { post: { $exists: true } } 
    });
    await mongoose.connection.collection('likes').createIndex({ user: 1, comment: 1 }, { 
      unique: true, 
      partialFilterExpression: { comment: { $exists: true } } 
    });

    console.log('✅ All indexes created successfully');
  } catch (error) {
    console.error('❌ Error creating indexes:', error);
    throw error;
  }
};

const getDatabaseStats = async () => {
  const stats = {
    users: await mongoose.connection.collection('users').stats(),
    posts: await mongoose.connection.collection('posts').stats(),
    comments: await mongoose.connection.collection('comments').stats(),
    likes: await mongoose.connection.collection('likes').stats()
  };

  return stats;
};

module.exports = {
  createIndexes,
  getDatabaseStats
};