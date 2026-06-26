const mongoose = require('mongoose');

/**
 * TimeEntry Model
 * Reengineered from: kimai_timeSheet MySQL table
 *
 * Legacy: start/end stored as Unix int(10) timestamps; activityID was a separate table
 * Modern: startTime/endTime as Date objects; task is a simple string (merged activity concept)
 *
 * Legacy startRecord case: creates entry with start=time(), end=0
 * Legacy stopRecord case:  sets end=time(), duration=end-start
 * Modern: startTime=now, endTime=null → on stop: endTime=now, duration in minutes
 */
const timeEntrySchema = new mongoose.Schema(
  {
    // Reengineered from: userID FK in kimai_timeSheet
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User is required'],
    },
    // Reengineered from: projectID FK in kimai_timeSheet
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: [true, 'Project is required'],
    },
    // Reengineered from: activityID FK → kimai_activities table (simplified to string)
    task: {
      type: String,
      trim: true,
      default: '',
    },
    // Reengineered from: description TEXT in kimai_timeSheet
    description: {
      type: String,
      trim: true,
      default: '',
    },
    // Reengineered from: start int(10) unix timestamp
    startTime: {
      type: Date,
      required: [true, 'Start time is required'],
    },
    // Reengineered from: end int(10) unix timestamp (0 = running)
    // null = timer is still running
    endTime: {
      type: Date,
      default: null,
    },
    // Reengineered from: duration int(6) in seconds → now stored in minutes
    duration: {
      type: Number,
      default: 0,
      min: 0,
    },
    // The calendar date of the entry (for easy filtering)
    date: {
      type: Date,
      required: true,
    },
  },
  { timestamps: true }
);

// Index for fast queries by user, project, date
timeEntrySchema.index({ user: 1, date: -1 });
timeEntrySchema.index({ project: 1, date: -1 });

module.exports = mongoose.model('TimeEntry', timeEntrySchema);
