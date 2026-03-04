const Comment = require('../models/Comment');
const Notification = require('../models/Notification');
const Task = require('../models/Task');
const User = require('../models/User');

exports.addComment = async (req, res) => {
  try {
    const comment = await Comment.create({
      taskId: req.body.taskId,
      userId: req.user._id,
      text: req.body.text,
    });
    // generic notification to task owner or assigned user
    const task = await Task.findById(req.body.taskId);
    if (task && task.assignedTo && task.assignedTo.toString() !== req.user._id.toString()) {
      const note = await Notification.create({
        userId: task.assignedTo,
        type: 'comment',
        message: `${req.user.name} commented on task: ${task.title}`,
        link: `/task/${task._id}`,
      });
      req.app.locals.io.emit('notification', note);
    }
    // mentions: find @username patterns
    const mentions = req.body.text.match(/@([\w]+)/g);
    if (mentions) {
      for (const m of mentions) {
        const name = m.substring(1);
        const user = await User.findOne({ name });
        if (user) {
          const note = await Notification.create({
            userId: user._id,
            type: 'mention',
            message: `${req.user.name} mentioned you in a comment`,
            link: `/task/${task._id}`,
          });
          req.app.locals.io.emit('notification', note);
        }
      }
    }
    res.json(comment);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getComments = async (req, res) => {
  try {
    const { taskId } = req.query;
    const comments = await Comment.find({ taskId }).populate('userId', 'name avatar');
    res.json(comments);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};
