const BaseRepository = require('./BaseRepository');
const { User } = require('../models');

class UserRepository extends BaseRepository {
  constructor() {
    super(User);
  }

  async findByEmail(email) {
    return await this.findOne({ email: email.toLowerCase() });
  }

  async findByUsername(username) {
    return await this.findOne({ username });
  }

  async getUsersWithPostCount(options = {}) {
    const { limit = 10, skip = 0 } = options;
    
    return await this.model.aggregate([
      {
        $lookup: {
          from: 'posts',
          localField: '_id',
          foreignField: 'author',
          as: 'posts'
        }
      },
      {
        $project: {
          username: 1,
          email: 1,
          firstName: 1,
          lastName: 1,
          role: 1,
          postCount: { $size: '$posts' },
          createdAt: 1
        }
      },
      { $sort: { postCount: -1 } },
      { $skip: skip },
      { $limit: limit }
    ]);
  }

  async updateLastLogin(userId) {
    return await this.update(userId, { lastLogin: new Date() });
  }

  async getActiveUsers() {
    return await this.findAll({ isActive: true }, {
      select: 'username email firstName lastName role lastLogin',
      sort: { lastLogin: -1 }
    });
  }
}

module.exports = UserRepository;