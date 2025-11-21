const { PostService } = require('../services');
const catchAsync = require('../utils/catchAsync');

class PostController {
  constructor() {
    this.postService = new PostService();
  }

  createPost = catchAsync(async (req, res, next) => {
    const post = await this.postService.createPost(req.body, req.user.id);
    
    res.status(201).json({
      status: 'success',
      data: {
        post
      }
    });
  });

  getPost = catchAsync(async (req, res, next) => {
    const post = await this.postService.getPostBySlug(req.params.slug);
    
    res.status(200).json({
      status: 'success',
      data: {
        post
      }
    });
  });

  getPosts = catchAsync(async (req, res, next) => {
    const { page = 1, limit = 10, tag, author, search } = req.query;
    
    const skip = (page - 1) * limit;
    
    const posts = await this.postService.getPublishedPosts({
      limit: parseInt(limit),
      skip,
      tag,
      author,
      search
    });
    
    res.status(200).json({
      status: 'success',
      results: posts.length,
      data: {
        posts
      }
    });
  });

  updatePost = catchAsync(async (req, res, next) => {
    const post = await this.postService.updatePost(
      req.params.id,
      req.body,
      req.user.id,
      req.user.role
    );
    
    res.status(200).json({
      status: 'success',
      data: {
        post
      }
    });
  });

  deletePost = catchAsync(async (req, res, next) => {
    await this.postService.deletePost(
      req.params.id,
      req.user.id,
      req.user.role
    );
    
    res.status(200).json({
      status: 'success',
      message: 'Post deleted successfully'
    });
  });

  likePost = catchAsync(async (req, res, next) => {
    const like = await this.postService.likePost(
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

  unlikePost = catchAsync(async (req, res, next) => {
    await this.postService.unlikePost(req.params.id, req.user.id);
    
    res.status(200).json({
      status: 'success',
      message: 'Post unliked successfully'
    });
  });

  getPostLikes = catchAsync(async (req, res, next) => {
    const { page = 1, limit = 20 } = req.query;
    const skip = (page - 1) * limit;
    
    const likes = await this.postService.getPostLikes(req.params.id, {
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

  getPopularPosts = catchAsync(async (req, res, next) => {
    const posts = await this.postService.getPopularPosts(5);
    
    res.status(200).json({
      status: 'success',
      results: posts.length,
      data: {
        posts
      }
    });
  });

  searchPosts = catchAsync(async (req, res, next) => {
    const { q: searchTerm, page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;
    
    if (!searchTerm) {
      return res.status(400).json({
        status: 'error',
        message: 'Search term is required'
      });
    }
    
    const posts = await this.postService.searchPosts(searchTerm, {
      limit: parseInt(limit),
      skip
    });
    
    res.status(200).json({
      status: 'success',
      results: posts.length,
      data: {
        posts
      }
    });
  });
}

module.exports = PostController;