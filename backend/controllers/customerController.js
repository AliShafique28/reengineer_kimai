const { validationResult } = require('express-validator');
const Customer = require('../models/Customer');

/**
 * GET /api/customers
 * Reengineered from: core/processor.php case 'reload_customers'
 * Legacy returned rendered HTML; modern returns JSON.
 * Admins see all; regular users see all active customers.
 */
const getCustomers = async (req, res) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { active: true };
    const customers = await Customer.find(filter)
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });
    res.json(customers);
  } catch (error) {
    console.error('GetCustomers error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * GET /api/customers/:id
 */
const getCustomerById = async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id).populate('createdBy', 'name email');
    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' });
    }
    res.json(customer);
  } catch (error) {
    console.error('GetCustomerById error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * POST /api/customers
 * Reengineered from: core/processor.php case 'add_edit_CustomerProjectActivity' → 'customer'
 * Legacy: $data['name'] = $_REQUEST['name']; $database->customer_create($data)
 * Modern: req.body validated → Customer.create()
 */
const createCustomer = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, email, phone, company, city, country } = req.body;

    const customer = await Customer.create({
      name,
      email: email || '',
      phone: phone || '',
      company: company || '',
      city: city || '',
      country: country || '',
      createdBy: req.user._id,
    });

    res.status(201).json({ message: 'Customer created', customer });
  } catch (error) {
    console.error('CreateCustomer error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * PUT /api/customers/:id
 * Reengineered from: $database->customer_edit($id, $data)
 */
const updateCustomer = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const customer = await Customer.findById(req.params.id);
    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' });
    }

    const { name, email, phone, company, city, country, active } = req.body;

    if (name) customer.name = name;
    if (email !== undefined) customer.email = email;
    if (phone !== undefined) customer.phone = phone;
    if (company !== undefined) customer.company = company;
    if (city !== undefined) customer.city = city;
    if (country !== undefined) customer.country = country;
    if (typeof active !== 'undefined') customer.active = active;

    await customer.save();
    res.json({ message: 'Customer updated', customer });
  } catch (error) {
    console.error('UpdateCustomer error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * DELETE /api/customers/:id
 * Reengineered from: $database->customer_edit($id, ['trash' => 1])
 */
const deleteCustomer = async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id);
    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' });
    }

    await Customer.findByIdAndDelete(req.params.id);
    res.json({ message: 'Customer deleted successfully' });
  } catch (error) {
    console.error('DeleteCustomer error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getCustomers, getCustomerById, createCustomer, updateCustomer, deleteCustomer };
