const Task = require('../models/Task');

// @desc    Get all tasks for user
// @route   GET /api/tasks
// @access  Private
exports.getTasks = async (req, res) => {
  try {
    const tasks = await Task.find({ assignee: req.user.id })
      .populate('project', 'title')
      .populate('assignee', 'name email')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: tasks.length,
      data: tasks
    });
  } catch (error) {
    console.error('Get tasks error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching tasks'
    });
  }
};

// @desc    Create task
// @route   POST /api/tasks
// @access  Private
exports.createTask = async (req, res) => {
  try {
    const { title, description, project, dueDate, priority } = req.body;

    const task = await Task.create({
      title,
      description,
      project,
      dueDate,
      priority,
      assignee: req.user.id,
      createdBy: req.user.id
    });

    res.status(201).json({
      success: true,
      message: 'Task created successfully',
      data: task
    });
  } catch (error) {
    console.error('Create task error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating task',
      error: error.message
    });
  }
};

// Simple versions for now
exports.getTask = async (req, res) => {
  res.json({ success: true, message: 'Get task endpoint' });
};

exports.updateTask = async (req, res) => {
  res.json({ success: true, message: 'Update task endpoint' });
};

exports.deleteTask = async (req, res) => {
  res.json({ success: true, message: 'Delete task endpoint' });
};