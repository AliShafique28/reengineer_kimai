const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  getCustomers,
  getCustomerById,
  createCustomer,
  updateCustomer,
  deleteCustomer,
} = require('../controllers/customerController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/', getCustomers);
router.get('/:id', getCustomerById);

router.post(
  '/',
  [body('name').trim().notEmpty().withMessage('Customer name is required')],
  createCustomer
);

router.put(
  '/:id',
  [body('name').optional().trim().notEmpty().withMessage('Name cannot be empty')],
  updateCustomer
);

router.delete('/:id', deleteCustomer);

module.exports = router;
