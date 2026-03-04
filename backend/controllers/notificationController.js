const Notification = require('../models/Notification');

exports.getNotifications = async (req, res) => {
  try {
    const notes = await Notification.find({ userId: req.user._id }).sort('-createdAt');
    res.json(notes);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.markRead = async (req, res) => {
  try {
    await Notification.findByIdAndUpdate(req.params.id, { isRead: true });
    res.json({});
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};
