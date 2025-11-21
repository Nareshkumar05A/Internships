const BaseRepository = require('./BaseRepository');
const { Comment } = require('../models');

class CommentRepository extends BaseRepository {
  constructor() {
    super(Comment);
  }

  async getCommentsByPost(postId, options = {}) {
    const { limit = 50, skip = 0, includeReplies = false } = options;

    let conditions = { post: postId, status: 'active' };

    if (!includeReplies) {
      conditions.parentComment = null;
    }

    return await this.findAll(conditions, {
      populate: [
        {
          path: 'author',
          select: 'username firstName lastName avatar'
        },
        {
          path: 'replies',
          populate: {
            path: 'author',
            select: 'username firstName lastName avatar'
          }
        }
      ],
      sort: { createdAt: -1 },
      limit,
      skip
    });
  }

  async getCommentsByUser(userId, options = {}) {
    const { limit = 20, skip = 0 } = options;

    return await this.findAll(
      { author: userId, status: 'active' },
      {
        populate: [
          {
            path: 'post',
            select: 'title slug'
          }
        ],
        sort: { createdAt: -1 },
        limit,
        skip
      }
    );
  }

  async getReplies(parentCommentId, options = {}) {
    const { limit = 20, skip = 0 } = options;

    return await this.findAll(
      { parentComment: parentCommentId, status: 'active' },
      {
        populate: [
          {
            path: 'author',
            select: 'username firstName lastName avatar'
          }
        ],
        sort: { createdAt: 1 },
        limit,
        skip
      }
    );
  }

  async getCommentWithReplies(commentId) {
    return await this.findById(commentId, [
      {
        path: 'author',
        select: 'username firstName lastName avatar'
      },
      {
        path: 'replies',
        populate: {
          path: 'author',
          select: 'username firstName lastName avatar'
        }
      }
    ]);
  }
}

module.exports = CommentRepository;