import express from 'express';
import { recordSession, getUserSessions, recordAttempt } from '../controllers/sessions.js';
import { authenticateToken, requireVerifiedEmail } from '../middleware/auth.js';

const router = express.Router();

// All session routes require authentication
router.use(authenticateToken);

// Record successful session completion (requires verified email)
router.post('/complete', requireVerifiedEmail, recordSession);

// Get user's session history
router.get('/history', requireVerifiedEmail, getUserSessions);

// Record session attempt (optional, doesn't require verified email)
router.post('/attempt', recordAttempt);

export default router;