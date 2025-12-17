import express from 'express';
import { recordSession, getUserSessions } from '../controllers/sessions.js';
import { authenticateToken, requireVerifiedEmail } from '../middleware/auth.js';

const router = express.Router();

// All session routes require authentication
router.use(authenticateToken);

/**
 * @swagger
 * /sessions/complete:
 *   post:
 *     summary: Record a successful hourglass session
 *     description: |
 *       Record completion of a focused hourglass session.
 *       
 *       **Competitive Mode Rules:**
 *       - User must stay until timer hits zero
 *       - Any distraction instantly resets the hourglass
 *       - Failure conditions: page refresh, tab switch, window blur, navigation, close
 *       
 *       **Success:** Returns "You stayed." 
 *       
 *       Leaderboard ranks users by their **highest single session time**.
 *     tags: [Sessions]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - duration_seconds
 *             properties:
 *               duration_seconds:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 86400
 *                 example: 600
 *                 description: Duration of successful session in seconds (max 24 hours)
 *               mode:
 *                 type: string
 *                 enum: [competitive, casual, challenge]
 *                 default: competitive
 *                 example: competitive
 *                 description: Session mode (only competitive tracked for leaderboard)
 *     responses:
 *       201:
 *         description: Session recorded successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "New personal record! 🎉"
 *                   description: Special message if session beat previous personal record
 *                 session:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       format: uuid
 *                       example: "a1b2c3d4-e5f6-7890-abcd-ef1234567890"
 *                     duration_seconds:
 *                       type: integer
 *                       example: 600
 *                     completed_at:
 *                       type: string
 *                       format: date-time
 *                       example: "2024-12-18T10:30:00Z"
 *                     is_personal_record:
 *                       type: boolean
 *                       example: true
 *                 user_stats:
 *                   type: object
 *                   properties:
 *                     highest_session_seconds:
 *                       type: integer
 *                       example: 600
 *                     rank:
 *                       type: integer
 *                       example: 42
 *                       description: Current global rank based on highest session
 *                     in_top_100:
 *                       type: boolean
 *                       example: true
 *       400:
 *         description: Invalid duration or validation error
 *         content:
 *           application/json:
 *             examples:
 *               invalid_duration:
 *                 summary: Invalid duration value
 *                 value:
 *                   error: "Valid duration_seconds is required"
 *               too_long:
 *                 summary: Duration exceeds limit
 *                 value:
 *                   error: "Duration too long"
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
router.post('/complete', requireVerifiedEmail, recordSession);

/**
 * @swagger
 * /sessions/history:
 *   get:
 *     summary: Get user's session history
 *     description: Retrieve authenticated user's past hourglass sessions in chronological order
 *     tags: [Sessions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: limit
 *         in: query
 *         description: Number of sessions to return (1-100)
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 20
 *       - name: offset
 *         in: query
 *         description: Number of sessions to skip (for pagination)
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 0
 *           default: 0
 *       - name: order
 *         in: query
 *         description: Sort order by completion date
 *         required: false
 *         schema:
 *           type: string
 *           enum: [desc, asc]
 *           default: desc
 *         example: desc
 *     responses:
 *       200:
 *         description: Session history retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 sessions:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                         format: uuid
 *                       duration_seconds:
 *                         type: integer
 *                         example: 600
 *                       completed_at:
 *                         type: string
 *                         format: date-time
 *                       created_at:
 *                         type: string
 *                         format: date-time
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     total:
 *                       type: integer
 *                       example: 15
 *                     limit:
 *                       type: integer
 *                       example: 20
 *                     offset:
 *                       type: integer
 *                       example: 0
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
router.get('/history', requireVerifiedEmail, getUserSessions);

/**
 * @swagger
 * components:
 *   schemas:
 *     Session:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *           example: "a1b2c3d4-e5f6-7890-abcd-ef1234567890"
 *         user_id:
 *           type: string
 *           format: uuid
 *           example: "e980020a-347d-4e68-8d5a-909d684b217b"
 *         duration_seconds:
 *           type: integer
 *           example: 600
 *           description: Duration of session in seconds
 *         mode:
 *           type: string
 *           enum: [competitive, casual, challenge]
 *           example: competitive
 *         completed_at:
 *           type: string
 *           format: date-time
 *           example: "2024-12-18T10:30:00Z"
 *         created_at:
 *           type: string
 *           format: date-time
 *           example: "2024-12-18T10:30:00Z"
 *     
 *     SessionRecord:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *           example: "Session recorded successfully"
 *         session:
 *           $ref: '#/components/schemas/Session'
 *         user_stats:
 *           type: object
 *           properties:
 *             highest_session_seconds:
 *               type: integer
 *               example: 600
 *             rank:
 *               type: integer
 *               example: 42
 *             in_top_100:
 *               type: boolean
 *               example: true
 *     
 *     SessionHistory:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         sessions:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/Session'
 *         pagination:
 *           type: object
 *           properties:
 *             total:
 *               type: integer
 *               example: 15
 *             limit:
 *               type: integer
 *               example: 20
 *             offset:
 *               type: integer
 *               example: 0
 */

export default router;