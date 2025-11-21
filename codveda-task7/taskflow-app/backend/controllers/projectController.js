const Project = require('../models/Project');

// @desc    Get all projects for user
// @route   GET /api/projects
// @access  Private
exports.getProjects = async (req, res) => {
  try {
    const projects = await Project.find({
      $or: [
        { manager: req.user.id },
        { members: req.user.id }
      ]
    })
    .populate('manager', 'name email')
    .populate('members', 'name email')
    .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: projects.length,
      data: projects
    });
  } catch (error) {
    console.error('Get projects error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching projects'
    });
  }
};

// @desc    Create project
// @route   POST /api/projects
// @access  Private
exports.createProject = async (req, res) => {
  try {
    const { title, description, startDate, endDate, members, tags } = req.body;

    const project = await Project.create({
      title,
      description,
      startDate,
      endDate,
      manager: req.user.id,
      members: members || [],
      tags: tags || []
    });

    res.status(201).json({
      success: true,
      message: 'Project created successfully',
      data: project
    });
  } catch (error) {
    console.error('Create project error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating project',
      error: error.message
    });
  }
};

// Simple versions for now
exports.getProject = async (req, res) => {
  res.json({ success: true, message: 'Get project endpoint' });
};

exports.updateProject = async (req, res) => {
  res.json({ success: true, message: 'Update project endpoint' });
};

exports.deleteProject = async (req, res) => {
  res.json({ success: true, message: 'Delete project endpoint' });
};

exports.getProjectStats = async (req, res) => {
  res.json({ success: true, message: 'Project stats endpoint' });
};