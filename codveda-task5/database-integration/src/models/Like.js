const mongoose = require('mongoose');

const likeSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User reference is required']
  },
  post: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Post'
  },
  comment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Comment'
  },
  type: {
    type: String,
    enum: ['like', 'love', 'laugh', 'sad', 'angry'],
    default: 'like'
  }
}, {
  timestamps: true
});

// Compound index to ensure one like per user per post/comment
likeSchema.index({ user: 1, post: 1 }, { 
  unique: true, 
  partialFilterExpression: { post: { $exists: true } } 
});

likeSchema.index({ user: 1, comment: 1 }, { 
  unique: true, 
  partialFilterExpression: { comment: { $exists: true } } 
});

// Validation to ensure like is for either post or comment, not both
likeSchema.pre('save', function(next) {
  if ((this.post && this.comment) || (!this.post && !this.comment)) {
    next(new Error('Like must be associated with either a post or a comment, not both or neither'));
  }
  next();
});

module.exports = mongoose.model('Like', likeSchema);