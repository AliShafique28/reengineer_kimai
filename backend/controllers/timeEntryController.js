const { validationResult } = require('express-validator');
const TimeEntry = require('../models/TimeEntry');

/**
 * GET /api/time-entries
 * Reengineered from: ki_timesheets/processor.php case 'reload_timeSheet'
 * Legacy: get_timeSheet($in, $out, $filterUsers, $filterCustomers, $filterProjects, ...)
 * Modern: Mongoose query with optional filters via query params
 *
 * Query params: from, to, project, user (admin only for other users)
 */
const getTimeEntries = async (req, res) => {
  try {
    const { from, to, project, user } = req.query;

    const filter = {};

    // Role-based access: users see only their entries; admin sees all
    if (req.user.role === 'admin' && user) {
      filter.user = user;
    } else if (req.user.role !== 'admin') {
      filter.user = req.user._id;
    }

    if (project) filter.project = project;

    // Date range filtering (reengineered from $in/$out Unix timestamp params)
    if (from || to) {
      filter.date = {};
      if (from) filter.date.$gte = new Date(from);
      if (to) filter.date.$lte = new Date(to);
    }

    const entries = await TimeEntry.find(filter)
      .populate('user', 'name email')
      .populate({ path: 'project', populate: { path: 'customer', select: 'name' } })
      .sort({ date: -1, startTime: -1 });

    res.json(entries);
  } catch (error) {
    console.error('GetTimeEntries error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * POST /api/time-entries
 * Manual time entry creation.
 * Reengineered from: ki_timesheets/processor.php case 'add_edit_timeSheetEntry' (add path)
 */
const createTimeEntry = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { project, task, description, startTime, endTime, date } = req.body;

    const start = new Date(startTime);
    const end = endTime ? new Date(endTime) : null;
    const duration = end ? Math.round((end - start) / 60000) : 0; // minutes

    const entry = await TimeEntry.create({
      user: req.user._id,
      project,
      task: task || '',
      description: description || '',
      startTime: start,
      endTime: end,
      duration,
      date: new Date(date || startTime),
    });

    const populated = await TimeEntry.findById(entry._id)
      .populate('user', 'name')
      .populate({ path: 'project', populate: { path: 'customer', select: 'name' } });

    res.status(201).json({ message: 'Time entry created', entry: populated });
  } catch (error) {
    console.error('CreateTimeEntry error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * POST /api/time-entries/start
 * Start a live timer — creates an open-ended time entry.
 * Reengineered from: core/processor.php case 'startRecord'
 * Legacy: $database->startRecorder($IDs[0], $IDs[1], $id)
 * Modern: TimeEntry.create({ startTime: now, endTime: null })
 */
const startTimer = async (req, res) => {
  try {
    const { project, task, description } = req.body;

    if (!project) {
      return res.status(400).json({ message: 'Project is required to start timer' });
    }

    // Stop any currently running timer for this user
    const running = await TimeEntry.findOne({ user: req.user._id, endTime: null });
    if (running) {
      const now = new Date();
      running.endTime = now;
      running.duration = Math.round((now - running.startTime) / 60000);
      await running.save();
    }

    const now = new Date();
    const entry = await TimeEntry.create({
      user: req.user._id,
      project,
      task: task || '',
      description: description || '',
      startTime: now,
      endTime: null,
      duration: 0,
      date: now,
    });

    const populated = await TimeEntry.findById(entry._id)
      .populate('user', 'name')
      .populate({ path: 'project', populate: { path: 'customer', select: 'name' } });

    res.status(201).json({ message: 'Timer started', entry: populated });
  } catch (error) {
    console.error('StartTimer error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * PATCH /api/time-entries/:id/stop
 * Stop a running timer — sets endTime and calculates duration.
 * Reengineered from: core/processor.php case 'stopRecord' + ki_timesheets case 'stop'
 * Legacy: $database->stopRecorder($id) which set end=time(), duration=end-start
 */
const stopTimer = async (req, res) => {
  try {
    const entry = await TimeEntry.findById(req.params.id);

    if (!entry) {
      return res.status(404).json({ message: 'Time entry not found' });
    }

    // Ownership check (users can only stop their own timers)
    if (entry.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to stop this timer' });
    }

    if (entry.endTime) {
      return res.status(400).json({ message: 'Timer is already stopped' });
    }

    const now = new Date();
    entry.endTime = now;
    entry.duration = Math.round((now - entry.startTime) / 60000); // minutes
    await entry.save();

    const populated = await TimeEntry.findById(entry._id)
      .populate('user', 'name')
      .populate({ path: 'project', populate: { path: 'customer', select: 'name' } });

    res.json({ message: 'Timer stopped', entry: populated });
  } catch (error) {
    console.error('StopTimer error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * PUT /api/time-entries/:id
 * Reengineered from: ki_timesheets/processor.php case 'add_edit_timeSheetEntry' (edit path)
 */
const updateTimeEntry = async (req, res) => {
  try {
    const entry = await TimeEntry.findById(req.params.id);
    if (!entry) {
      return res.status(404).json({ message: 'Time entry not found' });
    }

    // Only owner or admin can edit
    if (entry.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to edit this entry' });
    }

    const { project, task, description, startTime, endTime, date } = req.body;

    if (project) entry.project = project;
    if (task !== undefined) entry.task = task;
    if (description !== undefined) entry.description = description;
    if (date) entry.date = new Date(date);

    if (startTime) entry.startTime = new Date(startTime);
    if (endTime) {
      entry.endTime = new Date(endTime);
      entry.duration = Math.round((entry.endTime - entry.startTime) / 60000);
    }

    await entry.save();

    const populated = await TimeEntry.findById(entry._id)
      .populate('user', 'name')
      .populate({ path: 'project', populate: { path: 'customer', select: 'name' } });

    res.json({ message: 'Time entry updated', entry: populated });
  } catch (error) {
    console.error('UpdateTimeEntry error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * DELETE /api/time-entries/:id
 * Reengineered from: ki_timesheets/processor.php case 'quickdelete'
 * Legacy: $database->timeEntry_delete($id)
 */
const deleteTimeEntry = async (req, res) => {
  try {
    const entry = await TimeEntry.findById(req.params.id);
    if (!entry) {
      return res.status(404).json({ message: 'Time entry not found' });
    }

    if (entry.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this entry' });
    }

    await TimeEntry.findByIdAndDelete(req.params.id);
    res.json({ message: 'Time entry deleted' });
  } catch (error) {
    console.error('DeleteTimeEntry error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * GET /api/time-entries/report
 * Dashboard aggregation — hours by project or user in a date range.
 * Reengineered from: ki_timesheets/processor.php get_time_projects, get_time_users
 * Legacy used raw SQL GROUP BY; modern uses MongoDB aggregation pipeline.
 */
const getReport = async (req, res) => {
  try {
    const { from, to, groupBy = 'project' } = req.query;

    const matchStage = {};

    // Non-admins only see their own data in reports
    if (req.user.role !== 'admin') {
      matchStage.user = req.user._id;
    }

    if (from || to) {
      matchStage.date = {};
      if (from) matchStage.date.$gte = new Date(from);
      if (to) matchStage.date.$lte = new Date(to);
    }

    // Today / this week / this month stats for dashboard
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - now.getDay());
    weekStart.setHours(0, 0, 0, 0);
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const userFilter = req.user.role !== 'admin' ? { user: req.user._id } : {};

    const [todayMinutes, weekMinutes, monthMinutes] = await Promise.all([
      TimeEntry.aggregate([
        { $match: { ...userFilter, date: { $gte: todayStart } } },
        { $group: { _id: null, total: { $sum: '$duration' } } },
      ]),
      TimeEntry.aggregate([
        { $match: { ...userFilter, date: { $gte: weekStart } } },
        { $group: { _id: null, total: { $sum: '$duration' } } },
      ]),
      TimeEntry.aggregate([
        { $match: { ...userFilter, date: { $gte: monthStart } } },
        { $group: { _id: null, total: { $sum: '$duration' } } },
      ]),
    ]);

    // Group-by aggregation (by project or user)
    const groupField = groupBy === 'user' ? '$user' : '$project';
    const byGroup = await TimeEntry.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: groupField,
          totalMinutes: { $sum: '$duration' },
          entryCount: { $sum: 1 },
        },
      },
      { $sort: { totalMinutes: -1 } },
    ]);

    // Populate the grouped results
    let populated;
    if (groupBy === 'user') {
      const User = require('../models/User');
      populated = await Promise.all(
        byGroup.map(async (item) => {
          const u = await User.findById(item._id).select('name email');
          return { ...item, label: u ? u.name : 'Unknown User' };
        })
      );
    } else {
      const Project = require('../models/Project');
      populated = await Promise.all(
        byGroup.map(async (item) => {
          const p = await Project.findById(item._id).select('name').populate('customer', 'name');
          return {
            ...item,
            label: p ? `${p.name} (${p.customer?.name || 'No customer'})` : 'Unknown Project',
          };
        })
      );
    }

    res.json({
      summary: {
        todayMinutes: todayMinutes[0]?.total || 0,
        weekMinutes: weekMinutes[0]?.total || 0,
        monthMinutes: monthMinutes[0]?.total || 0,
      },
      byGroup: populated,
    });
  } catch (error) {
    console.error('GetReport error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * GET /api/time-entries/running
 * Returns the currently running timer for the authenticated user, if any.
 */
const getRunningTimer = async (req, res) => {
  try {
    const entry = await TimeEntry.findOne({ user: req.user._id, endTime: null })
      .populate('user', 'name')
      .populate({ path: 'project', populate: { path: 'customer', select: 'name' } });

    res.json({ running: entry || null });
  } catch (error) {
    console.error('GetRunningTimer error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getTimeEntries,
  createTimeEntry,
  startTimer,
  stopTimer,
  updateTimeEntry,
  deleteTimeEntry,
  getReport,
  getRunningTimer,
};
