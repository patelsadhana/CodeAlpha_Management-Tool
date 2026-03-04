const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/auth');
const {
    createProject,
    getProjects,
    addMember,
} = require('../controllers/projectController');

// project endpoints
router.route('/').post(protect, createProject).get(protect, getProjects);
router.post('/member', protect, addMember);

module.exports = router;
