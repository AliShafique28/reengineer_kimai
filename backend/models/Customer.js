const mongoose = require('mongoose');
const Project = require('./Project');
const TimeEntry = require('./TimeEntry');

/**
 * Customer Model
 * Reengineered from: kimai_customers MySQL table
 *
 * Legacy had: password field (customers could login), group assignments via kimai_groups_customers
 * Modern:     customers are data records managed by users; no separate customer login
 */
const customerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Customer name is required'],
      trim: true,
      maxlength: [255, 'Name cannot exceed 255 characters'],
    },
    email: {
      type: String,
      lowercase: true,
      trim: true,
      default: '',
    },
    phone: {
      type: String,
      trim: true,
      default: '',
    },
    company: {
      type: String,
      trim: true,
      default: '',
    },
    // Legacy: street, zipcode, city, country were separate fields
    city: {
      type: String,
      trim: true,
      default: '',
    },
    country: {
      type: String,
      trim: true,
      maxlength: 2,
      default: '',
    },
    // Reengineered from: visible TINYINT
    active: {
      type: Boolean,
      default: true,
    },
    // Track who created this customer (admin or teamlead)
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

/**
 * Cascade Delete Trigger
 * Reengineered from: MySQL ON DELETE CASCADE on kimai_projects.customerID FK
 * When a Customer is deleted:
 *  1. Find all Projects linked to this customer
 *  2. Delete all TimeEntries linked to those projects
 *  3. Delete all those Projects
 */
customerSchema.post('findOneAndDelete', async function (deletedCustomer) {
  if (deletedCustomer) {
    const projects = await Project.find({ customer: deletedCustomer._id }).select('_id');
    const projectIds = projects.map((p) => p._id);

    if (projectIds.length > 0) {
      await TimeEntry.deleteMany({ project: { $in: projectIds } });
      await Project.deleteMany({ _id: { $in: projectIds } });
    }
  }
});

module.exports = mongoose.model('Customer', customerSchema);
