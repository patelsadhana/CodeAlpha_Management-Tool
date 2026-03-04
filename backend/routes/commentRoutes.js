const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/auth');
const { addComment, getComments } = require('../controllers/commentController');

router.route('/').post(protect, addComment).get(protect, getComments);

module.exports = router;
