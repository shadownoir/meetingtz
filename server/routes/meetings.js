import express from 'express';
import { verifyToken } from '../middleware/auth.js';
import { validateMeetingBody } from '../middleware/validation.js';
import { validateObjectIdParam } from '../middleware/security.js';
import { 
  getMeetings, 
  getMeetingsByConfig, 
  getMeetingById, 
  createMeeting, 
  updateMeeting, 
  deleteMeeting 
} from '../controllers/meetingController.js';

const router = express.Router();

// Reject malformed ids early (400 instead of a database cast error)
router.param('id', validateObjectIdParam);
router.param('configId', validateObjectIdParam);

// @route   GET api/meetings
// @desc    Get all meetings for the authenticated user
// @access  Private
router.get('/', verifyToken, getMeetings);

// @route   GET api/meetings/config/:configId
// @desc    Get meetings for a specific timezone configuration
// @access  Private
router.get('/config/:configId', verifyToken, getMeetingsByConfig);

// @route   GET api/meetings/:id
// @desc    Get a specific meeting by ID
// @access  Private
router.get('/:id', verifyToken, getMeetingById);

// @route   POST api/meetings
// @desc    Create a new meeting
// @access  Private
router.post('/', verifyToken, validateMeetingBody({ partial: false }), createMeeting);

// @route   PUT api/meetings/:id
// @desc    Update an existing meeting
// @access  Private
router.put('/:id', verifyToken, validateMeetingBody({ partial: true }), updateMeeting);

// @route   DELETE api/meetings/:id
// @desc    Delete a meeting
// @access  Private
router.delete('/:id', verifyToken, deleteMeeting);

export default router;
