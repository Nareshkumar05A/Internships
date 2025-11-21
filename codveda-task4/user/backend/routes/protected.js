const express = require('express');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// All routes in this file are protected
router.use(protect);

// User dashboard - any authenticated user
router.get('/user', (req, res) => {
  res.json({
    success: true,
    message: `Welcome to your dashboard, ${req.user.username}!`,
    data: {
      user: req.user,
      dashboard: {
        stats: {
          memberSince: req.user.createdAt
        },
        features: [
          'View personal profile',
          'Update account settings',
          'Access basic features'
        ]
      }
    }
  });
});

// Moderator dashboard - moderator & admin only
router.get('/moderator', authorize('moderator', 'admin'), (req, res) => {
  res.json({
    success: true,
    message: `Welcome to moderator panel, ${req.user.username}!`,
    data: {
      user: req.user,
      moderatorPanel: {
        features: [
          'Manage user content',
          'Review reports',
          'Moderate discussions'
        ]
      }
    }
  });
});

// Admin dashboard - admin only
router.get('/admin', authorize('admin'), (req, res) => {
  res.json({
    success: true,
    message: `Welcome to admin dashboard, ${req.user.username}!`,
    data: {
      user: req.user,
      adminPanel: {
        features: [
          'Manage all users',
          'System configuration',
          'Database management'
        ]
      }
    }
  });
});

module.exports = router;