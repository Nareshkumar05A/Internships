const BaseRepository = require('./BaseRepository');
const { Like } = require('../models');

class LikeRepository extends BaseRepository {
  constructor() {
    super(Like);
  }

  async likePost(userId, postId, type = 'like') {
    try {
      // Check if already liked
      const existingLike = await this.findOne({ user: userId, post: postId });
      
      if (existingLike) {
        // Update existing like type
        return await this.update(existingLike._id, { type });
      }

      // Create new like
      return await this.create({
        user: userId,
        post: postId,
        type
      });
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async likeComment(userId, commentId, type = 'like') {
    try {
      // Check if already liked
      const existingLike = await this.findOne({ user: userId, comment: commentId });
      
      if (existingLike) {
        // Update existing like type
        return await this.update(existingLike._id, { type });
      }

      // Create new like
      return await this.create({
        user: userId,
        comment: commentId,
        type
      });
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async unlikePost(userId, postId) {
    return await this.model.findOneAndDelete({ user: userId, post: postId });
  }

  async unlikeComment(userId, commentId) {
    return await this.model.findOneAndDelete({ user: userId, comment: commentId });
  }

  async getPostLikes(postId, options = {}) {
    const { limit = 50, skip = 0 } = options;

    return await this.findAll(
      { post: postId },
      {
        populate: [
          {
            path: 'user',
            select: 'username firstName lastName avatar'
          }
        ],
        sort: { createdAt: -1 },
        limit,
        skip
      }
    );
  }

  async getCommentLikes(commentId, options = {}) {
    const { limit = 50, skip = 0 } = options;

    return await this.findAll(
      { comment: commentId },
      {
        populate: [
          {
            path: 'user',
            select: 'username firstName lastName avatar'
          }
        ],
        sort: { createdAt: -1 },
        limit,
        skip
      }
    );
  }

  async getUserLikes(userId, options = {}) {
    const { limit = 20, skip = 0, type = 'all' } = options;

    let conditions = { user: userId };

    if (type !== 'all') {
      conditions.type = type;
    }

    return await this.findAll(conditions, {
      populate: [
        {
          path: 'post',
          select: 'title slug author',
          populate: {
            path: 'author',
            select: 'username'
          }
        },
        {
          path: 'comment',
          select: 'content',
          populate: {
            path: 'post',
            select: 'title slug'
          }
        }
      ],
      sort: { createdAt: -1 },
      limit,
      skip
    });
  }

  async getLikeCounts(resourceId, resourceType) {
    const field = resourceType === 'post' ? 'post' : 'comment';
    
    const result = await this.model.aggregate([
      { $match: { [field]: resourceId } },
      {
        $group: {
          _id: '$type',
          count: { $sum: 1 }
        }
      }
    ]);

    return result.reduce((acc, curr) => {
      acc[curr._id] = curr.count;
      return acc;
    }, {});
  }
}

module.exports = LikeRepository;