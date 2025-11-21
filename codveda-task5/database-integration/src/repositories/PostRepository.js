const BaseRepository = require('./BaseRepository');
const { Post } = require('../models');

class PostRepository extends BaseRepository {
  constructor() {
    super(Post);
  }

  async getPublishedPosts(options = {}) {
    const { 
      limit = 10, 
      skip = 0, 
      tag, 
      author, 
      search 
    } = options;

    let conditions = { status: 'published' };

    if (tag) {
      conditions.tags = tag.toLowerCase();
    }

    if (author) {
      conditions.author = author;
    }

    if (search) {
      conditions.$text = { $search: search };
    }

    return await this.findAll(conditions, {
      populate: ['author'],
      select: 'title excerpt slug author featuredImage readTime viewCount publishedAt createdAt',
      sort: { publishedAt: -1 },
      limit,
      skip
    });
  }

  async getPostsByAuthor(authorId, options = {}) {
    const { limit = 10, skip = 0, status } = options;
    
    let conditions = { author: authorId };
    
    if (status) {
      conditions.status = status;
    }

    return await this.findAll(conditions, {
      populate: ['author'],
      sort: { createdAt: -1 },
      limit,
      skip
    });
  }

  async getPostBySlug(slug) {
    return await this.findOne(
      { slug }, 
      ['author']
    );
  }

  async incrementViewCount(postId) {
    return await this.model.findByIdAndUpdate(
      postId,
      { $inc: { viewCount: 1 } },
      { new: true }
    );
  }

  async getPopularPosts(limit = 5) {
    return await this.findAll(
      { status: 'published' },
      {
        populate: ['author'],
        select: 'title slug author viewCount readTime publishedAt',
        sort: { viewCount: -1 },
        limit
      }
    );
  }

  async getPostsByTags(tags, options = {}) {
    const { limit = 10, skip = 0 } = options;
    
    return await this.findAll(
      { tags: { $in: tags }, status: 'published' },
      {
        populate: ['author'],
        sort: { publishedAt: -1 },
        limit,
        skip
      }
    );
  }

  async searchPosts(searchTerm, options = {}) {
    const { limit = 10, skip = 0 } = options;
    
    return await this.findAll(
      { 
        $text: { $search: searchTerm },
        status: 'published' 
      },
      {
        populate: ['author'],
        select: 'title excerpt slug author featuredImage readTime publishedAt',
        sort: { score: { $meta: 'textScore' } },
        limit,
        skip
      }
    );
  }
}

module.exports = PostRepository;