import express from 'express';
import { getLeaderboard, getUserStats, getUserRank } from '../controllers/leaderboard.js';
import { authenticateToken, authenticateTokenOptional, requireVerifiedEmail } from '../middleware/auth.js';

const router = express.Router();

/**
 * @swagger
 * /leaderboard:
 *   get:
 *     summary: Get global leaderboard
 *     description: |
 *       Retrieve the global leaderboard ranked by **highest single session time**.
 *       
 *       **Key Rules:**
 *       - Only verified users appear on leaderboard
 *       - Ranking based on highest_session_seconds
 *       - Ties are resolved by completion date (earlier wins)
 *       - Users need at least 1 successful session to appear
 *       
 *       **Authentication:** Optional. If authenticated, response includes user's rank and top 100 status.
 *     tags: [Leaderboard]
 *     parameters:
 *       - name: limit
 *         in: query
 *         description: Number of entries to return (1-100)
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 100
 *         example: 50
 *       - name: offset
 *         in: query
 *         description: Number of entries to skip (for pagination)
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 0
 *           default: 0
 *         example: 0
 *       - name: timeframe
 *         in: query
 *         description: Filter leaderboard by time period
 *         required: false
 *         schema:
 *           type: string
 *           enum: [all, day, week, month]
 *           default: all
 *         example: all
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Leaderboard retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 leaderboard:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       rank:
 *                         type: integer
 *                         example: 1
 *                         description: Global rank position
 *                       username:
 *                         type: string
 *                         example: "focus_master"
 *                       highest_session_seconds:
 *                         type: integer
 *                         example: 3600
 *                         description: Highest single session time in seconds
 *                       highest_session_date:
 *                         type: string
 *                         format: date-time
 *                         example: "2024-12-18T09:00:00Z"
 *                         description: When the highest session occurred
 *                       is_current_user:
 *                         type: boolean
 *                         example: false
 *                         description: True if this entry is the authenticated user
 *                 user_stats:
 *                   type: object
 *                   nullable: true
 *                   description: Present only if user is authenticated
 *                   properties:
 *                     rank:
 *                       type: integer
 *                       nullable: true
 *                       example: 42
 *                     highest_session_seconds:
 *                       type: integer
 *                       nullable: true
 *                       example: 600
 *                     in_top_100:
 *                       type: boolean
 *                       example: true
 *                 timeframe:
 *                   type: string
 *                   example: "all"
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     total:
 *                       type: integer
 *                       example: 1250
 *                       description: Total users on leaderboard
 *                     limit:
 *                       type: integer
 *                       example: 100
 *                     offset:
 *                       type: integer
 *                       example: 0
 */
router.get('/', authenticateTokenOptional, getLeaderboard);

/**
 * @swagger
 * /leaderboard/my-stats:
 *   get:
 *     summary: Get detailed user statistics
 *     description: |
 *       Get comprehensive statistics for authenticated user including:
 *       - Personal best session details
 *       - Session history metrics
 *       - Global rank and top 100 status
 *       - Recent session performance
 *       
 *       Requires verified email and authentication.
 *     tags: [Leaderboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User statistics retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 stats:
 *                   type: object
 *                   properties:
 *                     user:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: string
 *                           format: uuid
 *                         username:
 *                           type: string
 *                         email:
 *                           type: string
 *                         email_verified:
 *                           type: boolean
 *                         highest_session_seconds:
 *                           type: integer
 *                         highest_session_id:
 *                           type: string
 *                           format: uuid
 *                           nullable: true
 *                         created_at:
 *                           type: string
 *                           format: date-time
 *                         global_rank:
 *                           type: integer
 *                           nullable: true
 *                         in_top_100:
 *                           type: boolean
 *                     sessions:
 *                       type: object
 *                       properties:
 *                         total:
 *                           type: integer
 *                           example: 15
 *                         total_time:
 *                           type: integer
 *                           example: 7200
 *                           description: Total seconds across all sessions
 *                         avg_duration:
 *                           type: number
 *                           format: float
 *                           example: 480.5
 *                         longest:
 *                           type: integer
 *                           example: 600
 *                         shortest:
 *                           type: integer
 *                           example: 60
 *                     highest_session:
 *                       type: object
 *                       nullable: true
 *                       properties:
 *                         duration_seconds:
 *                           type: integer
 *                         completed_at:
 *                           type: string
 *                           format: date-time
 *                     recent_sessions:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: string
 *                             format: uuid
 *                           duration_seconds:
 *                             type: integer
 *                           completed_at:
 *                             type: string
 *                             format: date-time
 *       403:
 *         description: Email verification required
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Email verification required for Competitive Mode"
 *                 requires_verification:
 *                   type: boolean
 *                   example: true
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/my-stats', authenticateToken, requireVerifiedEmail, getUserStats);

/**
 * @swagger
 * /leaderboard/my-rank:
 *   get:
 *     summary: Get user's rank information
 *     description: |
 *       Get minimal rank information for authenticated user.
 *       Quick endpoint for checking rank and top 100 status without full stats.
 *       
 *       Requires verified email and authentication.
 *     tags: [Leaderboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User rank retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 rank:
 *                   type: integer
 *                   nullable: true
 *                   example: 42
 *                   description: Global rank (null if no sessions completed)
 *                 highest_session_seconds:
 *                   type: integer
 *                   example: 600
 *                   description: Personal best session time in seconds
 *                 in_top_100:
 *                   type: boolean
 *                   example: true
 *       403:
 *         description: Email verification required
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Email verification required for Competitive Mode"
 *                 requires_verification:
 *                   type: boolean
 *                   example: true
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/my-rank', authenticateToken, requireVerifiedEmail, getUserRank);

/**
 * @swagger
 * components:
 *   schemas:
 *     LeaderboardEntry:
 *       type: object
 *       properties:
 *         rank:
 *           type: integer
 *           example: 1
 *           description: Global rank position
 *         username:
 *           type: string
 *           example: "focus_master"
 *         highest_session_seconds:
 *           type: integer
 *           example: 3600
 *           description: Highest single session time in seconds
 *         highest_session_date:
 *           type: string
 *           format: date-time
 *           example: "2024-12-18T09:00:00Z"
 *           description: When the highest session occurred
 *         is_current_user:
 *           type: boolean
 *           example: false
 *           description: True if this entry is the authenticated user
 *     
 *     LeaderboardResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         leaderboard:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/LeaderboardEntry'
 *         user_stats:
 *           type: object
 *           nullable: true
 *           properties:
 *             rank:
 *               type: integer
 *               nullable: true
 *               example: 42
 *             highest_session_seconds:
 *               type: integer
 *               nullable: true
 *               example: 600
 *             in_top_100:
 *               type: boolean
 *               example: true
 *         timeframe:
 *           type: string
 *           example: "all"
 *         pagination:
 *           type: object
 *           properties:
 *             total:
 *               type: integer
 *               example: 1250
 *             limit:
 *               type: integer
 *               example: 100
 *             offset:
 *               type: integer
 *               example: 0
 *     
 *     UserStats:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         stats:
 *           type: object
 *           properties:
 *             user:
 *               $ref: '#/components/schemas/UserProfile'
 *             sessions:
 *               type: object
 *               properties:
 *                 total:
 *                   type: integer
 *                   example: 15
 *                 total_time:
 *                   type: integer
 *                   example: 7200
 *                 avg_duration:
 *                   type: number
 *                   format: float
 *                   example: 480.5
 *                 longest:
 *                   type: integer
 *                   example: 600
 *                 shortest:
 *                   type: integer
 *                   example: 60
 *             highest_session:
 *               type: object
 *               nullable: true
 *               properties:
 *                 duration_seconds:
 *                   type: integer
 *                   example: 600
 *                 completed_at:
 *                   type: string
 *                   format: date-time
 *                   example: "2024-12-18T10:30:00Z"
 *             recent_sessions:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: string
 *                     format: uuid
 *                   duration_seconds:
 *                     type: integer
 *                   completed_at:
 *                     type: string
 *                     format: date-time
 *     
 *     RankResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         rank:
 *           type: integer
 *           nullable: true
 *           example: 42
 *         highest_session_seconds:
 *           type: integer
 *           example: 600
 *         in_top_100:
 *           type: boolean
 *           example: true
 */

export default router;