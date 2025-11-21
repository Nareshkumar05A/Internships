const { CommentService } = require('../services');
const catchAsync = require('../utils/catchAsync');

class CommentController {
  constructor() {
    this.commentService = new CommentService();
  }

  createComment = catchAsync(async (req, res, next) => {
    const comment = await this.commentService.createComment(
      req.body,
      req.user.id,
      req.params.postId
    );
    
    res.status(201).json({
      status: 'success',
      data: {
        comment
      }
    });
  });

  createReply = catchAsync(async (req, res, next) => {
    const reply = await this.commentService.createReply(
      req.body,
      req.user.id,
      req.params.commentId
    );
    
    res.status(201).json({
      status: 'success',
      data: {
        reply
      }
    });
  });

  getComments = catchAsync(async (req, res, next) => {
    const { page = 1, limit = 20, includeReplies = false } = req.query;
    const skip = (page - 1) * limit;
    
    const comments = await this.commentService.getCommentsByPost(req.params.postId, {
      limit: parseInt(limit),
      skip,
      includeReplies: includeReplies === 'true'
    });
    
    res.status(200).json({
      status: 'success',
      results: comments.length,
      data: {
        comments
      }
    });
  });

  updateComment = catchAsync(async (req, res, next) => {
    const comment = await this.commentService.updateComment(
      req.params.id,
      req.body,
      req.user.id,
      req.user.role
    );
    
    res.status(200).json({
      status: 'success',
      data: {
        comment
      }
    });
  });

  deleteComment = catchAsync(async (req, res, next) => {
    await this.commentService.deleteComment(
      req.params.id,
      req.user.id,
      req.user.role
    );
    
    res.status(200).json({
      status: 'success',
      message: 'Comment deleted successfully'
    });
  });

  likeComment = catchAsync(async (req, res, next) => {
    const like = await this.commentService.likeComment(
      req.params.id,
      req.user.id,
      req.body.type || 'like'
    );
    
    res.status(200).json({
      status: 'success',
      data: {
        like
      }
    });
  });

  unlikeComment = catchAsync(async (req, res, next) => {
    await this.commentService.unlikeComment(req.params.id, req.user.id);
    
    res.status(200).json({
      status: 'success',
      message: 'Comment unliked successfully'
    });
  });

  getCommentLikes = catchAsync(async (req, res, next) => {
    const { page = 1, limit = 20 } = req.query;
    const skip = (page - 1) * limit;
    
    const likes = await this.commentService.getCommentLikes(req.params.id, {
      limit: parseInt(limit),
      skip
    });
    
    res.status(200).json({
      status: 'success',
      results: likes.length,
      data: {
        likes
      }
    });
  });
}

module.exports = CommentController;