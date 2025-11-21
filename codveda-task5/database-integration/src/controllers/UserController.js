const { UserService } = require('../services');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');

class UserController {
  constructor() {
    this.userService = new UserService();
  }

  createUser = catchAsync(async (req, res, next) => {
    const user = await this.userService.createUser(req.body);
    
    res.status(201).json({
      status: 'success',
      data: {
        user
      }
    });
  });

  getUser = catchAsync(async (req, res, next) => {
    const user = await this.userService.getUserById(req.params.id);
    
    res.status(200).json({
      status: 'success',
      data: {
        user
      }
    });
  });

  getProfile = catchAsync(async (req, res, next) => {
    const profile = await this.userService.getUserProfile(req.user.id);
    
    res.status(200).json({
      status: 'success',
      data: {
        profile
      }
    });
  });

  updateUser = catchAsync(async (req, res, next) => {
    const user = await this.userService.updateUser(req.params.id, req.body);
    
    res.status(200).json({
      status: 'success',
      data: {
        user
      }
    });
  });

  deleteUser = catchAsync(async (req, res, next) => {
    await this.userService.deleteUser(req.params.id);
    
    res.status(204).json({
      status: 'success',
      data: null
    });
  });

  getUsers = catchAsync(async (req, res, next) => {
    const { page = 1, limit = 10, search } = req.query;
    
    const skip = (page - 1) * limit;
    
    let users;
    if (search) {
      users = await this.userService.searchUsers(search, { limit: parseInt(limit), skip });
    } else {
      users = await this.userService.getUsersWithStats({ limit: parseInt(limit), skip });
    }
    
    res.status(200).json({
      status: 'success',
      results: users.length,
      data: {
        users
      }
    });
  });
}

module.exports = UserController;