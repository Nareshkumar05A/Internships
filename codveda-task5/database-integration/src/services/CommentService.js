const { CommentRepository } = require('../repositories');
const { PostRepository } = require('../repositories');
const { LikeRepository } = require('../repositories');
const AppError = require('../utils/AppError');

class CommentService {
  constructor() {
    this.commentRepository = new CommentRepository();
    this.postRepository = new PostRepository();
    this.likeRepository = new LikeRepository();
  }

  async createComment(commentData, authorId, postId) {
    try {
      // Verify post exists
      const post = await this.postRepository.findById(postId);
      if (!post) {
        throw new AppError('Post not found', 404);
      }

      const comment = await this.commentRepository.create({
        ...commentData,
        author: authorId,
        post: postId
      });

      return await this.commentRepository.findById(comment._id, ['author']);
    } catch (error) {
      throw error;
    }
  }

  async createReply(commentData, authorId, parentCommentId) {
    try {
      // Verify parent comment exists
      const parentComment = await this.commentRepository.findById(parentCommentId);
      if (!parentComment) {
        throw new AppError('Parent comment not found', 404);
      }

      const reply = await this.commentRepository.create({
        ...commentData,
        author: authorId,
        post: parentComment.post,
        parentComment: parentCommentId
      });

      return await this.commentRepository.findById(reply._id, ['author']);
    } catch (error) {
      throw error;
    }
  }

  async getCommentsByPost(postId, options = {}) {
    const post = await this.postRepository.findById(postId);
    
    if (!post) {
      throw new AppError('Post not found', 404);
    }

    return await this.commentRepository.getCommentsByPost(postId, options);
  }

  async getCommentById(commentId) {
    const comment = await this.commentRepository.getCommentWithReplies(commentId);
    
    if (!comment) {
      throw new AppError('Comment not found', 404);
    }

    return comment;
  }

  async updateComment(commentId, updateData, userId, userRole) {
    const comment = await this.commentRepository.findById(commentId);
    
    if (!comment) {
      throw new AppError('Comment not found', 404);
    }

    // Check if user is author or admin/moderator
    if (comment.author.toString() !== userId && !['admin', 'moderator'].includes(userRole)) {
      throw new AppError('Not authorized to update this comment', 403);
    }

    return await this.commentRepository.update(commentId, updateData);
  }

  async deleteComment(commentId, userId, userRole) {
    const comment = await this.commentRepository.findById(commentId);
    
    if (!comment) {
      throw new AppError('Comment not found', 404);
    }

    // Check if user is author or admin/moderator
    if (comment.author.toString() !== userId && !['admin', 'moderator'].includes(userRole)) {
      throw new AppError('Not authorized to delete this comment', 403);
    }

    // Soft delete by setting status to 'deleted'
    await this.commentRepository.update(commentId, { status: 'deleted' });
    return { message: 'Comment deleted successfully' };
  }

  async likeComment(commentId, userId, likeType = 'like') {
    const comment = await this.commentRepository.findById(commentId);
    
    if (!comment) {
      throw new AppError('Comment not found', 404);
    }

    return await this.likeRepository.likeComment(userId, commentId, likeType);
  }

  async unlikeComment(commentId, userId) {
    const result = await this.likeRepository.unlikeComment(userId, commentId);
    
    if (!result) {
      throw new AppError('Like not found', 404);
    }

    return { message: 'Comment unliked successfully' };
  }

  async getCommentLikes(commentId, options = {}) {
    const comment = await this.commentRepository.findById(commentId);
    
    if (!comment) {
      throw new AppError('Comment not found', 404);
    }

    return await this.likeRepository.getCommentLikes(commentId, options);
  }
}

module.exports = CommentService;