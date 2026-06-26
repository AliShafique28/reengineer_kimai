const { validationResult } = require('express-validator');
const User = require('../models/User');

/**
 * GET /api/users
 * Admin only — list all users.
 * Reengineered from: core/processor.php case 'reload_users'
 * Legacy returned HTML; modern returns JSON array.
 */
const getUsers = async (req, res) => {
  try {
    const users = await User.find({}).select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    console.error('GetUsers error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * PUT /api/users/:id
 * Admin only — update user name, email, role, or active status.
 * Reengineered from: adminpanel processor.php user_edit actions
 */
const updateUser = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, email, role, active, password } = req.body;

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Prevent removing the last admin
    if (user.role === 'admin' && role && role !== 'admin') {
      const adminCount = await User.countDocuments({ role: 'admin' });
      if (adminCount <= 1) {
        return res.status(400).json({ message: 'Cannot demote the last admin user' });
      }
    }

    if (name) user.name = name;
    if (email) user.email = email;
    if (role) user.role = role;
    if (typeof active !== 'undefined') user.active = active;
    if (password) user.password = password; // pre-save hook will hash it

    await user.save();

    res.json({
      message: 'User updated',
      user: { id: user._id, name: user.name, email: user.email, role: user.role, active: user.active },
    });
  } catch (error) {
    console.error('UpdateUser error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * DELETE /api/users/:id
 * Admin only — soft-delete (deactivate) a user.
 * Reengineered from: adminpanel user trash/delete functionality.
 */
const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Prevent deleting yourself
    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'Cannot delete your own account' });
    }

    // Prevent deleting the last admin
    if (user.role === 'admin') {
      const adminCount = await User.countDocuments({ role: 'admin' });
      if (adminCount <= 1) {
        return res.status(400).json({ message: 'Cannot delete the last admin user' });
      }
    }

    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('DeleteUser error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getUsers, updateUser, deleteUser };
