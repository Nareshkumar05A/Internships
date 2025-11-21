const express = require('express');
const Task = require('../models/Task');
const User = require('../models/User');
const { auth, adminAuth } = require('../middleware/auth');
const router = express.Router();

// @desc    Get all tasks
// @route   GET /api/tasks
// @access  Private
router.get('/', auth, async (req, res) => {
    try {
        const { 
            status, 
            priority, 
            assignedTo, 
            createdBy,
            page = 1, 
            limit = 10
        } = req.query;
        
        const filter = {};
        if (status) filter.status = status;
        if (priority) filter.priority = priority;
        if (assignedTo) filter.assignedTo = assignedTo;
        if (createdBy) filter.createdBy = createdBy;
        
        if (req.user.role === 'user') {
            filter.$or = [
                { assignedTo: req.user._id },
                { createdBy: req.user._id }
            ];
        }
        
        const tasks = await Task.find(filter)
            .populate('assignedTo', 'name email position')
            .populate('createdBy', 'name email')
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .sort({ createdAt: -1 });
            
        const total = await Task.countDocuments(filter);
        
        res.json({
            success: true,
            tasks,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
            total
        });
    } catch (error) {
        console.error('Get tasks error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching tasks'
        });
    }
});

// @desc    Create new task
// @route   POST /api/tasks
// @access  Private
router.post('/', auth, async (req, res) => {
    try {
        const { title, description, status, priority, dueDate, assignedTo } = req.body;

        if (!title || !assignedTo) {
            return res.status(400).json({
                success: false,
                message: 'Please provide title and assignee'
            });
        }

        const assignedUser = await User.findById(assignedTo);
        if (!assignedUser) {
            return res.status(400).json({
                success: false,
                message: 'Assigned user not found'
            });
        }

        const task = new Task({
            title,
            description,
            status: status || 'pending',
            priority: priority || 'medium',
            dueDate,
            assignedTo,
            createdBy: req.user._id
        });
        
        await task.save();
        await task.populate('assignedTo', 'name email position');
        await task.populate('createdBy', 'name email');
        
        res.status(201).json({
            success: true,
            message: 'Task created successfully',
            task
        });
    } catch (error) {
        console.error('Create task error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while creating task'
        });
    }
});

// @desc    Update task
// @route   PUT /api/tasks/:id
// @access  Private
router.put('/:id', auth, async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);
        
        if (!task) {
            return res.status(404).json({
                success: false,
                message: 'Task not found'
            });
        }
        
        const updatedTask = await Task.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        ).populate('assignedTo', 'name email position')
         .populate('createdBy', 'name email');
        
        res.json({
            success: true,
            message: 'Task updated successfully',
            task: updatedTask
        });
    } catch (error) {
        console.error('Update task error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while updating task'
        });
    }
});

// @desc    Delete task
// @route   DELETE /api/tasks/:id
// @access  Private
router.delete('/:id', auth, async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);
        
        if (!task) {
            return res.status(404).json({
                success: false,
                message: 'Task not found'
            });
        }
        
        await Task.findByIdAndDelete(req.params.id);
        
        res.json({
            success: true,
            message: 'Task deleted successfully'
        });
    } catch (error) {
        console.error('Delete task error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while deleting task'
        });
    }
});

module.exports = router;