const express = require('express');
const PostController = require('../controllers/PostController');
const { validatePost } = require('../middleware/validation');
const { protect, restrictTo } = require('../middleware/auth');

const router = express.Router();
const postController = new PostController();

// Public routes
router.get('/', postController.getPosts);
router.get('/popular', postController.getPopularPosts);
router.get('/search', postController.searchPosts);
router.get('/:slug', postController.getPost);

// Protected routes
router.use(protect);

router.post('/', validatePost, postController.createPost);
router.post('/:id/like', postController.likePost);
router.delete('/:id/like', postController.unlikePost);
router.get('/:id/likes', postController.getPostLikes);

// Author or Admin routes
router
  .route('/:id')
  .patch(validatePost, postController.updatePost)
  .delete(postController.deletePost);

module.exports = router;