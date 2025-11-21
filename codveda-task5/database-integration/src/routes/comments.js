const express = require('express');
const CommentController = require('../controllers/CommentController');
const { validateComment } = require('../middleware/validation');
const { protect, restrictTo } = require('../middleware/auth');

const router = express.Router();
const commentController = new CommentController();

// Public routes
router.get('/post/:postId', commentController.getComments);

// Protected routes
router.use(protect);

router.post('/post/:postId', validateComment, commentController.createComment);
router.post('/reply/:commentId', validateComment, commentController.createReply);
router.post('/:id/like', commentController.likeComment);
router.delete('/:id/like', commentController.unlikeComment);
router.get('/:id/likes', commentController.getCommentLikes);

// Author or Admin/Moderator routes
router
  .route('/:id')
  .patch(validateComment, commentController.updateComment)
  .delete(commentController.deleteComment);

module.exports = router;