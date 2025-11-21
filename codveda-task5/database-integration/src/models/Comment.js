const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema({
  content: {
    type: String,
    required: [true, 'Comment content is required'],
    trim: true,
    minlength: [1, 'Comment must be at least 1 character'],
    maxlength: [1000, 'Comment cannot exceed 1000 characters']
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Comment author is required']
  },
  post: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Post',
    required: [true, 'Post reference is required']
  },
  parentComment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Comment',
    default: null
  },
  status: {
    type: String,
    enum: ['active', 'flagged', 'deleted'],
    default: 'active'
  },
  depth: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for replies
commentSchema.virtual('replies', {
  ref: 'Comment',
  localField: '_id',
  foreignField: 'parentComment'
});

// Virtual for likes count
commentSchema.virtual('likesCount', {
  ref: 'Like',
  localField: '_id',
  foreignField: 'comment',
  count: true
});

// Indexes for performance
commentSchema.index({ post: 1, createdAt: -1 });
commentSchema.index({ author: 1 });
commentSchema.index({ parentComment: 1 });
commentSchema.index({ post: 1, parentComment: 1, depth: 1 });
commentSchema.index({ status: 1 });

// Pre-save middleware to calculate depth
commentSchema.pre('save', async function(next) {
  if (this.parentComment) {
    const parent = await this.constructor.findById(this.parentComment);
    this.depth = parent ? parent.depth + 1 : 0;
    
    // Limit nesting depth
    if (this.depth > 5) {
      this.parentComment = parent.parentComment;
      this.depth = parent.depth;
    }
  }
  next();
});

module.exports = mongoose.model('Comment', commentSchema);