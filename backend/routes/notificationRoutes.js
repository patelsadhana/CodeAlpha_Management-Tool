const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/auth');
const { getNotifications, markRead } = require('../controllers/notificationController');

router.get('/', protect, getNotifications);
router.post('/:id/read', protect, markRead);

module.exports = router;
