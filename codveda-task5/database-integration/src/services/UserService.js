const { UserRepository } = require('../repositories');
const { PostRepository } = require('../repositories');
const AppError = require('../utils/AppError');

class UserService {
  constructor() {
    this.userRepository = new UserRepository();
    this.postRepository = new PostRepository();
  }

  async createUser(userData) {
    try {
      // Check if user already exists
      const existingUser = await this.userRepository.findByEmail(userData.email);
      if (existingUser) {
        throw new AppError('User with this email already exists', 400);
      }

      const existingUsername = await this.userRepository.findByUsername(userData.username);
      if (existingUsername) {
        throw new AppError('Username already taken', 400);
      }

      const user = await this.userRepository.create(userData);
      return user.getPublicProfile();
    } catch (error) {
      throw error;
    }
  }

  async getUserById(userId) {
    const user = await this.userRepository.findById(userId);
    
    if (!user) {
      throw new AppError('User not found', 404);
    }

    return user.getPublicProfile();
  }

  async getUserProfile(userId) {
    const user = await this.userRepository.findById(userId);
    
    if (!user) {
      throw new AppError('User not found', 404);
    }

    const [userWithPosts, postCount] = await Promise.all([
      user.populate('posts'),
      this.postRepository.count({ author: userId, status: 'published' })
    ]);

    return {
      ...userWithPosts.getPublicProfile(),
      stats: {
        postCount,
        // Add more stats as needed
      }
    };
  }

  async updateUser(userId, updateData) {
    // Remove sensitive fields that shouldn't be updated
    const { password, role, ...safeUpdateData } = updateData;

    const user = await this.userRepository.update(userId, safeUpdateData);
    
    if (!user) {
      throw new AppError('User not found', 404);
    }

    return user.getPublicProfile();
  }

  async deleteUser(userId) {
    const user = await this.userRepository.delete(userId);
    
    if (!user) {
      throw new AppError('User not found', 404);
    }

    return { message: 'User deleted successfully' };
  }

  async getUsersWithStats(options = {}) {
    return await this.userRepository.getUsersWithPostCount(options);
  }

  async searchUsers(searchTerm, options = {}) {
    const { limit = 10, skip = 0 } = options;

    const conditions = {
      $or: [
        { username: { $regex: searchTerm, $options: 'i' } },
        { email: { $regex: searchTerm, $options: 'i' } },
        { firstName: { $regex: searchTerm, $options: 'i' } },
        { lastName: { $regex: searchTerm, $options: 'i' } }
      ],
      isActive: true
    };

    return await this.userRepository.findAll(conditions, {
      select: 'username email firstName lastName role avatar createdAt',
      sort: { createdAt: -1 },
      limit,
      skip
    });
  }
}

module.exports = UserService;