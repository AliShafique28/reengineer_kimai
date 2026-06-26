const { validationResult } = require('express-validator');
const Project = require('../models/Project');

/**
 * GET /api/projects
 * Reengineered from: core/processor.php case 'reload_projects'
 * Legacy: $database->get_projects($kga['user']['groups'])
 * Modern: Mongoose find with population
 */
const getProjects = async (req, res) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { status: 'active' };
    const projects = await Project.find(filter)
      .populate('customer', 'name company')
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 });
    res.json(projects);
  } catch (error) {
    console.error('GetProjects error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * GET /api/projects/:id
 */
const getProjectById = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('customer', 'name company email')
      .populate('createdBy', 'name email');
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    res.json(project);
  } catch (error) {
    console.error('GetProjectById error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * POST /api/projects
 * Reengineered from: core/processor.php case 'add_edit_CustomerProjectActivity' → 'project'
 * Legacy: $data['customerID'] = $_REQUEST['customerID']; $database->project_create($data)
 */
const createProject = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, description, customer, budget, status } = req.body;

    const project = await Project.create({
      name,
      description: description || '',
      customer,
      budget: budget || 0,
      status: status || 'active',
      createdBy: req.user._id,
    });

    const populated = await Project.findById(project._id).populate('customer', 'name company');
    res.status(201).json({ message: 'Project created', project: populated });
  } catch (error) {
    console.error('CreateProject error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * PUT /api/projects/:id
 * Reengineered from: $database->project_edit($id, $data)
 */
const updateProject = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const { name, description, customer, budget, status } = req.body;

    if (name) project.name = name;
    if (description !== undefined) project.description = description;
    if (customer) project.customer = customer;
    if (budget !== undefined) project.budget = budget;
    if (status) project.status = status;

    await project.save();

    const populated = await Project.findById(project._id).populate('customer', 'name company');
    res.json({ message: 'Project updated', project: populated });
  } catch (error) {
    console.error('UpdateProject error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * DELETE /api/projects/:id
 * Reengineered from: $database->project_edit($id, ['trash' => 1])
 */
const deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    await Project.findByIdAndDelete(req.params.id);
    res.json({ message: 'Project deleted successfully' });
  } catch (error) {
    console.error('DeleteProject error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getProjects, getProjectById, createProject, updateProject, deleteProject };
