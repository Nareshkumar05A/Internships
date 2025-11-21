class BaseRepository {
  constructor(model) {
    this.model = model;
  }

  async create(data) {
    try {
      const document = new this.model(data);
      return await document.save();
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async findById(id, populate = []) {
    try {
      let query = this.model.findById(id);
      
      if (populate.length > 0) {
        populate.forEach(field => {
          query = query.populate(field);
        });
      }
      
      return await query.exec();
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async findOne(conditions, populate = []) {
    try {
      let query = this.model.findOne(conditions);
      
      if (populate.length > 0) {
        populate.forEach(field => {
          query = query.populate(field);
        });
      }
      
      return await query.exec();
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async findAll(conditions = {}, options = {}) {
    try {
      const {
        populate = [],
        sort = { createdAt: -1 },
        limit = 100,
        skip = 0,
        select = ''
      } = options;

      let query = this.model.find(conditions);

      if (populate.length > 0) {
        populate.forEach(field => {
          query = query.populate(field);
        });
      }

      return await query
        .select(select)
        .sort(sort)
        .limit(limit)
        .skip(skip)
        .exec();
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async update(id, data) {
    try {
      const document = await this.model.findByIdAndUpdate(
        id,
        data,
        { new: true, runValidators: true }
      );
      
      if (!document) {
        throw new Error(`${this.model.modelName} not found`);
      }
      
      return document;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async delete(id) {
    try {
      const document = await this.model.findByIdAndDelete(id);
      
      if (!document) {
        throw new Error(`${this.model.modelName} not found`);
      }
      
      return document;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async count(conditions = {}) {
    try {
      return await this.model.countDocuments(conditions);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async exists(conditions) {
    try {
      return await this.model.exists(conditions);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  handleError(error) {
    // Handle specific MongoDB errors
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(val => val.message);
      return new Error(`Validation Error: ${messages.join(', ')}`);
    }
    
    if (error.code === 11000) {
      const field = Object.keys(error.keyValue)[0];
      return new Error(`${field} already exists`);
    }
    
    return error;
  }
}

module.exports = BaseRepository;