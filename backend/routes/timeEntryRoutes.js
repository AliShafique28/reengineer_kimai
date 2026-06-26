const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  getTimeEntries,
  createTimeEntry,
  startTimer,
  stopTimer,
  updateTimeEntry,
  deleteTimeEntry,
  getReport,
  getRunningTimer,
} = require('../controllers/timeEntryController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

// Report and running timer — MUST be before /:id routes
router.get('/report', getReport);
router.get('/running', getRunningTimer);

router.get('/', getTimeEntries);

router.post(
  '/',
  [
    body('project').notEmpty().withMessage('Project is required'),
    body('startTime').notEmpty().withMessage('Start time is required'),
  ],
  createTimeEntry
);

// Start a live timer
router.post('/start', startTimer);

// Stop a running timer
router.patch('/:id/stop', stopTimer);

router.put('/:id', updateTimeEntry);
router.delete('/:id', deleteTimeEntry);

module.exports = router;
