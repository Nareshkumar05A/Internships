const express = require('express');
const UserController = require('../controllers/UserController');
const { validateUser } = require('../middleware/validation');
const { protect, restrictTo } = require('../middleware/auth');

const router = express.Router();
const userController = new UserController();

// Public routes
router.post('/', validateUser, userController.createUser);

// Protected routes
router.use(protect);

router.get('/profile', userController.getProfile);
router.get('/search', userController.getUsers);

// Admin only routes
router.use(restrictTo('admin'));

router.get('/', userController.getUsers);
router
  .route('/:id')
  .get(userController.getUser)
  .patch(validateUser, userController.updateUser)
  .delete(userController.deleteUser);

module.exports = router;