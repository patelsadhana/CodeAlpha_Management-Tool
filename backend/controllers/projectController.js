const Project = require('../models/Project');

exports.createProject = async (req, res) => {
  try {
    let project = await Project.create({
      name: req.body.name,
      members: [req.user._id],
      createdBy: req.user._id,
    });
    project = await project.populate('members', 'name avatar role email');
    res.json(project);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getProjects = async (req, res) => {
  try {
    const projects = await Project.find({ members: req.user._id }).populate('members', 'name avatar role email');
    res.json(projects);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.addMember = async (req, res) => {
  try {
    const { projectId, userId } = req.body;
    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    if (!project.members.includes(userId)) {
      project.members.push(userId);
      await project.save();
    }
    res.json(project);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};
// add other controllers as needed (add member, delete project, etc.)
