const { PostRepository } = require('../repositories');
const { UserRepository } = require('../repositories');
const { LikeRepository } = require('../repositories');
const AppError = require('../utils/AppError');
const slugify = require('../utils/helpers').slugify;

class PostService {
  constructor() {
    this.postRepository = new PostRepository();
    this.userRepository = new UserRepository();
    this.likeRepository = new LikeRepository();
  }

  async createPost(postData, authorId) {
    try {
      // Verify author exists
      const author = await this.userRepository.findById(authorId);
      if (!author) {
        throw new AppError('Author not found', 404);
      }

      // Generate slug from title
      const slug = slugify(postData.title);
      
      // Check if slug already exists
      const existingPost = await this.postRepository.getPostBySlug(slug);
      if (existingPost) {
        throw new AppError('A post with similar title already exists', 400);
      }

      const post = await this.postRepository.create({
        ...postData,
        slug,
        author: authorId
      });

      return await this.postRepository.findById(post._id, ['author']);
    } catch (error) {
      throw error;
    }
  }

  async getPostById(postId) {
    const post = await this.postRepository.findById(postId, ['author']);
    
    if (!post) {
      throw new AppError('Post not found', 404);
    }

    return post;
  }

  async getPostBySlug(slug) {
    const post = await this.postRepository.getPostBySlug(slug);
    
    if (!post) {
      throw new AppError('Post not found', 404);
    }

    // Increment view count
    await this.postRepository.incrementViewCount(post._id);

    return post;
  }

  async getPublishedPosts(options = {}) {
    return await this.postRepository.getPublishedPosts(options);
  }

  async updatePost(postId, updateData, userId, userRole) {
    const post = await this.postRepository.findById(postId);
    
    if (!post) {
      throw new AppError('Post not found', 404);
    }

    // Check if user is author or admin
    if (post.author.toString() !== userId && userRole !== 'admin') {
      throw new AppError('Not authorized to update this post', 403);
    }

    // Generate new slug if title is being updated
    if (updateData.title) {
      updateData.slug = slugify(updateData.title);
    }

    const updatedPost = await this.postRepository.update(postId, updateData);
    return await this.postRepository.findById(updatedPost._id, ['author']);
  }

  async deletePost(postId, userId, userRole) {
    const post = await this.postRepository.findById(postId);
    
    if (!post) {
      throw new AppError('Post not found', 404);
    }

    // Check if user is author or admin
    if (post.author.toString() !== userId && userRole !== 'admin') {
      throw new AppError('Not authorized to delete this post', 403);
    }

    await this.postRepository.delete(postId);
    return { message: 'Post deleted successfully' };
  }

  async likePost(postId, userId, likeType = 'like') {
    const post = await this.postRepository.findById(postId);
    
    if (!post) {
      throw new AppError('Post not found', 404);
    }

    return await this.likeRepository.likePost(userId, postId, likeType);
  }

  async unlikePost(postId, userId) {
    const result = await this.likeRepository.unlikePost(userId, postId);
    
    if (!result) {
      throw new AppError('Like not found', 404);
    }

    return { message: 'Post unliked successfully' };
  }

  async getPostLikes(postId, options = {}) {
    const post = await this.postRepository.findById(postId);
    
    if (!post) {
      throw new AppError('Post not found', 404);
    }

    return await this.likeRepository.getPostLikes(postId, options);
  }

  async getPopularPosts(limit = 5) {
    return await this.postRepository.getPopularPosts(limit);
  }

  async searchPosts(searchTerm, options = {}) {
    if (!searchTerm || searchTerm.trim().length < 3) {
      throw new AppError('Search term must be at least 3 characters long', 400);
    }

    return await this.postRepository.searchPosts(searchTerm, options);
  }
}

module.exports = PostService;