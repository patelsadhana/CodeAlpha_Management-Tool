const Task = require('../models/Task');
const Notification = require('../models/Notification');
const User = require('../models/User');
const Project = require('../models/Project');
const path = require('path');
const fs = require('fs');

exports.createTask = async (req, res) => {
    try {
        let task = await Task.create({
            ...req.body,
            projectId: req.body.projectId,
        });
        task = await task.populate('assignedTo', 'name avatar');
        // if assignedTo notify
        if (task.assignedTo) {
            const user = await User.findById(task.assignedTo);
            const note = await Notification.create({
                userId: task.assignedTo,
                type: 'task_assigned',
                message: `You were assigned to task: ${task.title}`,
                link: `/task/${task._id}`,
            });
            req.app.locals.io.emit('notification', note);
        }
        res.json(task);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getTasks = async (req, res) => {
    try {
        const { projectId, search } = req.query;
        const filter = {};
        if (projectId) {
            filter.projectId = projectId;
        } else {
            const projects = await Project.find({ members: req.user._id }).select('_id');
            const projectIds = projects.map((project) => project._id);
            if (projectIds.length) {
                filter.projectId = { $in: projectIds };
            }
        }

        if (search) {
            const regex = new RegExp(search, 'i');
            filter.$or = [
                { title: regex },
                { description: regex },
            ];
        }

        const tasks = await Task.find(filter).populate('assignedTo', 'name avatar');
        res.json(tasks);
    } catch (err) {
        console.error('getTasks error', err);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.updateTask = async (req, res) => {
    try {
        const old = await Task.findById(req.params.id);
        let task = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true });
        task = await task.populate('assignedTo', 'name avatar');
        // if assignment changed
        if (req.body.assignedTo && req.body.assignedTo.toString() !== (old.assignedTo||'').toString()) {
            const note = await Notification.create({
                userId: req.body.assignedTo,
                type: 'task_assigned',
                message: `You were assigned to task: ${task.title}`,
                link: `/task/${task._id}`,
            });
            req.app.locals.io.emit('notification', note);
        }
        res.json(task);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.deleteTask = async (req, res) => {
    try {
        await Task.findByIdAndDelete(req.params.id);
        res.json({ message: 'Task removed' });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.addAttachment = async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
        const task = await Task.findById(req.params.id);
        const url = `/api/uploads/${req.file.filename}`;
        task.attachments.push({ filename: req.file.originalname, url });
        await task.save();
        const populated = await task.populate('assignedTo', 'name avatar');
        req.app.locals.io.emit('task:update', populated);
        res.json(populated);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.deleteAttachment = async (req, res) => {
    try {
        const { id, attachmentId } = req.params;
        const task = await Task.findById(id);
        if (!task) return res.status(404).json({ message: 'Task not found' });

        const idx = task.attachments.findIndex((att) => att._id?.toString() === attachmentId);
        if (idx === -1) {
            return res.status(404).json({ message: 'Attachment not found' });
        }

        const [removed] = task.attachments.splice(idx, 1);
        if (removed?.url) {
            const filename = removed.url.split('/').pop();
            const filePath = path.join(__dirname, '..', 'uploads', filename);
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
            }
        }

        await task.save();
        const populated = await task.populate('assignedTo', 'name avatar');
        req.app.locals.io.emit('task:update', populated);
        res.json(populated);
    } catch (err) {
        console.error('deleteAttachment error', err);
        res.status(500).json({ message: 'Server error' });
    }
};
