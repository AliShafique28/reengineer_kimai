const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

/**
 * User Model
 * Reengineered from: kimai_users MySQL table + kimai_globalRoles table
 *
 * Legacy had: MD5 password hashing, integer role IDs, cookie-based auth
 * Modern:     bcrypt hashing, string role enum, JWT auth
 */
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [160, 'Name cannot exceed 160 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false, // never return password in queries by default
    },
    // Reengineered from: kimai_globalRoles (Admin=1, TeamLead=2, User=3)
    role: {
      type: String,
      enum: ['admin', 'teamlead', 'user'],
      default: 'user',
    },
    active: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

// Hash password before saving (replaces legacy md5($salt . $password . $salt))
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Method to compare passwords on login
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
