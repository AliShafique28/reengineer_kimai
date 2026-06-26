const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
} = require('../controllers/projectController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/', getProjects);
router.get('/:id', getProjectById);

router.post(
  '/',
  [
    body('name').trim().notEmpty().withMessage('Project name is required'),
    body('customer').notEmpty().withMessage('Customer is required'),
  ],
  createProject
);

router.put(
  '/:id',
  [
    body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
    body('status').optional().isIn(['active', 'inactive']).withMessage('Invalid status'),
  ],
  updateProject
);

router.delete('/:id', deleteProject);

module.exports = router;
