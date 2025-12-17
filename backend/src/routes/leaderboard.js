import express from 'express';
import { getLeaderboard, getUserStats, getUserRank } from '../controllers/leaderboard.js';
import { authenticateToken, authenticateTokenOptional, requireVerifiedEmail } from '../middleware/auth.js';

const router = express.Router();

// Public leaderboard (no auth required)
router.get('/', authenticateTokenOptional, getLeaderboard);

// Protected routes for user-specific stats
router.get('/my-stats', authenticateToken, requireVerifiedEmail, getUserStats);
router.get('/my-rank', authenticateToken, requireVerifiedEmail, getUserRank);

export default router;