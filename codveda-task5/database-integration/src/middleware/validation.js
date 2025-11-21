const Joi = require('joi');
const AppError = require('../utils/AppError');

// User validation schema
const userSchema = Joi.object({
  username: Joi.string()
    .alphanum()
    .min(3)
    .max(30)
    .required()
    .messages({
      'string.alphanum': 'Username must only contain letters and numbers',
      'string.min': 'Username must be at least 3 characters long',
      'string.max': 'Username cannot exceed 30 characters',
      'any.required': 'Username is required'
    }),

  email: Joi.string()
    .email()
    .required()
    .messages({
      'string.email': 'Please provide a valid email address',
      'any.required': 'Email is required'
    }),

  password: Joi.string()
    .min(6)
    .required()
    .messages({
      'string.min': 'Password must be at least 6 characters long',
      'any.required': 'Password is required'
    }),

  firstName: Joi.string()
    .trim()
    .min(1)
    .max(50)
    .required()
    .messages({
      'string.min': 'First name is required',
      'string.max': 'First name cannot exceed 50 characters',
      'any.required': 'First name is required'
    }),

  lastName: Joi.string()
    .trim()
    .min(1)
    .max(50)
    .required()
    .messages({
      'string.min': 'Last name is required',
      'string.max': 'Last name cannot exceed 50 characters',
      'any.required': 'Last name is required'
    }),

  role: Joi.string()
    .valid('user', 'admin', 'moderator')
    .default('user'),

  avatar: Joi.string()
    .uri()
    .optional()
});

// Post validation schema
const postSchema = Joi.object({
  title: Joi.string()
    .trim()
    .min(5)
    .max(200)
    .required()
    .messages({
      'string.min': 'Title must be at least 5 characters long',
      'string.max': 'Title cannot exceed 200 characters',
      'any.required': 'Title is required'
    }),

  content: Joi.string()
    .min(10)
    .max(10000)
    .required()
    .messages({
      'string.min': 'Content must be at least 10 characters long',
      'string.max': 'Content cannot exceed 10000 characters',
      'any.required': 'Content is required'
    }),

  excerpt: Joi.string()
    .max(300)
    .optional(),

  status: Joi.string()
    .valid('draft', 'published', 'archived')
    .default('draft'),

  featuredImage: Joi.string()
    .uri()
    .optional(),

  tags: Joi.array()
    .items(Joi.string().trim().lowercase())
    .max(10)
    .optional()
});

// Comment validation schema
const commentSchema = Joi.object({
  content: Joi.string()
    .trim()
    .min(1)
    .max(1000)
    .required()
    .messages({
      'string.min': 'Comment must be at least 1 character long',
      'string.max': 'Comment cannot exceed 1000 characters',
      'any.required': 'Comment content is required'
    })
});

const validate = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body, {
      abortEarly: false,
      allowUnknown: false
    });

    if (error) {
      const errorMessage = error.details.map(detail => detail.message).join(', ');
      return next(new AppError(errorMessage, 400));
    }

    next();
  };
};

const validateUser = validate(userSchema);
const validatePost = validate(postSchema);
const validateComment = validate(commentSchema);

module.exports = {
  validateUser,
  validatePost,
  validateComment
};