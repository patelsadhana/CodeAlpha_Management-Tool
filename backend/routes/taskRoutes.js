const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/auth');
const upload = require('../middlewares/upload');
const {
  createTask,
  getTasks,
  updateTask,
  deleteTask,
  addAttachment,
  deleteAttachment,
} = require('../controllers/taskController');

router.route('/').post(protect, createTask).get(protect, getTasks);
router.route('/:id').put(protect, updateTask).delete(protect, deleteTask);
// attach file
router.post('/:id/attachments', protect, upload.single('file'), addAttachment);
router.delete('/:id/attachments/:attachmentId', protect, deleteAttachment);

module.exports = router;
