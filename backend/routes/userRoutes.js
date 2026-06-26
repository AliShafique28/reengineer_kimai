const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { getUsers, updateUser, deleteUser } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const { requireAdmin } = require('../middleware/roleMiddleware');

// All user management routes require auth + admin role
router.use(protect, requireAdmin);

// GET /api/users
router.get('/', getUsers);

// PUT /api/users/:id
router.put(
  '/:id',
  [
    body('email').optional().isEmail().withMessage('Valid email is required'),
    body('role').optional().isIn(['admin', 'teamlead', 'user']).withMessage('Invalid role'),
    body('password').optional().isLength({ min: 6 }).withMessage('Password must be at least 6 chars'),
  ],
  updateUser
);

// DELETE /api/users/:id
router.delete('/:id', deleteUser);

module.exports = router;
