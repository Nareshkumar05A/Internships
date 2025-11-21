const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Please add a task title'],
        trim: true,
        maxlength: [100, 'Title cannot be more than 100 characters']
    },
    description: {
        type: String,
        maxlength: [1000, 'Description cannot be more than 1000 characters']
    },
    status: {
        type: String,
        enum: ['pending', 'in-progress', 'completed'],
        default: 'pending'
    },
    priority: {
        type: String,
        enum: ['low', 'medium', 'high'],
        default: 'medium'
    },
    dueDate: {
        type: Date,
        validate: {
            validator: function(date) {
                return !date || date > new Date();
            },
            message: 'Due date must be in the future'
        }
    },
    assignedTo: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'Please assign the task to a user']
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    completedAt: {
        type: Date
    }
}, {
    timestamps: true
});

// Indexes for better query performance
taskSchema.index({ assignedTo: 1 });
taskSchema.index({ createdBy: 1 });
taskSchema.index({ status: 1 });
taskSchema.index({ priority: 1 });
taskSchema.index({ dueDate: 1 });

// Auto-set completedAt when status is changed to completed
taskSchema.pre('save', function(next) {
    if (this.status === 'completed' && !this.completedAt) {
        this.completedAt = new Date();
    }
    if (this.status !== 'completed' && this.completedAt) {
        this.completedAt = undefined;
    }
    next();
});

// Virtual for overdue tasks
taskSchema.virtual('isOverdue').get(function() {
    return this.dueDate && this.dueDate < new Date() && this.status !== 'completed';
});

// Virtual for task progress (in percentage)
taskSchema.virtual('progress').get(function() {
    const progressMap = {
        'pending': 0,
        'in-progress': 50,
        'completed': 100
    };
    return progressMap[this.status] || 0;
});

module.exports = mongoose.model('Task', taskSchema);