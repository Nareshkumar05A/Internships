require('dotenv').config();
const connectDB = require('../config/database');
const { User, Post, Comment, Like } = require('../models');
const { faker } = require('@faker-js/faker');
const bcrypt = require('bcryptjs');

const seedData = async () => {
  try {
    await connectDB();

    // Clear existing data
    await User.deleteMany({});
    await Post.deleteMany({});
    await Comment.deleteMany({});
    await Like.deleteMany({});

    console.log('🗑️  Existing data cleared');

    // Create admin user
    const adminUser = await User.create({
      username: 'admin',
      email: 'admin@blog.com',
      password: 'admin123',
      firstName: 'Admin',
      lastName: 'User',
      role: 'admin'
    });

    // Create regular users
    const users = [];
    for (let i = 0; i < 10; i++) {
      const user = await User.create({
        username: faker.internet.userName().toLowerCase(),
        email: faker.internet.email().toLowerCase(),
        password: 'password123',
        firstName: faker.person.firstName(),
        lastName: faker.person.lastName(),
        avatar: faker.image.avatar()
      });
      users.push(user);
    }

    console.log(`👥 Created ${users.length + 1} users`);

    // Create posts
    const posts = [];
    const allUsers = [adminUser, ...users];

    for (let i = 0; i < 20; i++) {
      const randomUser = allUsers[Math.floor(Math.random() * allUsers.length)];
      
      const post = await Post.create({
        title: faker.lorem.sentence(),
        content: faker.lorem.paragraphs(5),
        author: randomUser._id,
        status: Math.random() > 0.3 ? 'published' : 'draft',
        tags: faker.lorem.words(3).split(' '),
        featuredImage: Math.random() > 0.5 ? faker.image.url() : null
      });
      
      posts.push(post);
    }

    console.log(`📝 Created ${posts.length} posts`);

    // Create comments
    const comments = [];
    const publishedPosts = posts.filter(post => post.status === 'published');

    for (let i = 0; i < 50; i++) {
      const randomUser = allUsers[Math.floor(Math.random() * allUsers.length)];
      const randomPost = publishedPosts[Math.floor(Math.random() * publishedPosts.length)];

      const comment = await Comment.create({
        content: faker.lorem.sentences(2),
        author: randomUser._id,
        post: randomPost._id
      });
      
      comments.push(comment);
    }

    console.log(`💬 Created ${comments.length} comments`);

    // Create some replies
    for (let i = 0; i < 20; i++) {
      const randomUser = allUsers[Math.floor(Math.random() * allUsers.length)];
      const randomComment = comments[Math.floor(Math.random() * comments.length)];

      await Comment.create({
        content: faker.lorem.sentences(1),
        author: randomUser._id,
        post: randomComment.post,
        parentComment: randomComment._id
      });
    }

    console.log(`🔄 Created 20 comment replies`);

    // Create likes
    let likeCount = 0;

    // Like posts
    for (const post of publishedPosts) {
      const likers = [...allUsers].sort(() => 0.5 - Math.random()).slice(0, 5);
      
      for (const user of likers) {
        await Like.create({
          user: user._id,
          post: post._id,
          type: ['like', 'love', 'laugh'][Math.floor(Math.random() * 3)]
        });
        likeCount++;
      }
    }

    // Like comments
    for (const comment of comments.slice(0, 30)) {
      const likers = [...allUsers].sort(() => 0.5 - Math.random()).slice(0, 3);
      
      for (const user of likers) {
        await Like.create({
          user: user._id,
          comment: comment._id,
          type: 'like'
        });
        likeCount++;
      }
    }

    console.log(`❤️  Created ${likeCount} likes`);

    console.log('🎉 Database seeded successfully!');
    console.log('\n📋 Sample Data:');
    console.log(`   Users: ${allUsers.length}`);
    console.log(`   Posts: ${posts.length} (${publishedPosts.length} published)`);
    console.log(`   Comments: ${comments.length + 20}`);
    console.log(`   Likes: ${likeCount}`);
    console.log('\n🔑 Admin Login:');
    console.log('   Email: admin@blog.com');
    console.log('   Password: admin123');

    process.exit(0);
  } catch (error) {
    console.error('💥 Seeding failed:', error);
    process.exit(1);
  }
};

seedData();