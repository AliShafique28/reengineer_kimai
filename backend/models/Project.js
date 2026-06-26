const mongoose = require('mongoose');
const TimeEntry = require('./TimeEntry');

/**
 * Project Model
 * Reengineered from: kimai_projects MySQL table
 *
 * Legacy had: customerID FK, budget/effort/approved decimal fields, group assignments
 * Modern:     customer ref (ObjectId), budget in hours, status enum
 */
const projectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Project name is required'],
      trim: true,
      maxlength: [255, 'Name cannot exceed 255 characters'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    // Reengineered from: customerID FK in kimai_projects
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',
      required: [true, 'Customer is required'],
    },
    // Reengineered from: budget DECIMAL(10,2) in kimai_projects
    budget: {
      type: Number,
      default: 0,
      min: 0,
    },
    // Reengineered from: visible TINYINT(1) in kimai_projects
    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active',
    },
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
 * Reengineered from: MySQL ON DELETE CASCADE on kimai_timeSheet.projectID FK
 * When a Project is deleted, automatically remove all linked TimeEntries.
 */
projectSchema.post('findOneAndDelete', async function (deletedProject) {
  if (deletedProject) {
    await TimeEntry.deleteMany({ project: deletedProject._id });
  }
});

module.exports = mongoose.model('Project', projectSchema);
