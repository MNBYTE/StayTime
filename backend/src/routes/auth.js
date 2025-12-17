import express from 'express';
import { signup, login, verifyEmail, resendVerification } from '../controllers/auth.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

/**
 * @swagger
 * /auth/signup:
 *   post:
 *     summary: Register a new user
 *     description: Creates a new user account and sends a 6-digit verification code via email
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - username
 *               - email
 *               - password
 *             properties:
 *               username:
 *                 type: string
 *                 minLength: 3
 *                 maxLength: 50
 *                 example: "hourglass_user"
 *                 description: Unique username (3-50 characters)
 *               email:
 *                 type: string
 *                 format: email
 *                 example: "user@example.com"
 *                 description: Valid email address
 *               password:
 *                 type: string
 *                 minLength: 8
 *                 example: "securepassword123"
 *                 description: Password (minimum 8 characters)
 *     responses:
 *       201:
 *         description: User created successfully, verification email sent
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
 *                   example: "Account created. Please check your email for the verification code."
 *                 requires_verification:
 *                   type: boolean
 *                   example: true
 *                 user:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       format: uuid
 *                       example: "e980020a-347d-4e68-8d5a-909d684b217b"
 *                     username:
 *                       type: string
 *                       example: "hourglass_user"
 *                     email:
 *                       type: string
 *                       example: "user@example.com"
 *                     email_verified:
 *                       type: boolean
 *                       example: false
 *       400:
 *         description: Validation error or user already exists
 *         content:
 *           application/json:
 *             examples:
 *               validation_error:
 *                 summary: Validation failed
 *                 value:
 *                   error: "Username must be between 3 and 50 characters"
 *               duplicate_user:
 *                 summary: User already exists
 *                 value:
 *                   error: "Username or email already exists"
 *       500:
 *         description: Server error or email sending failed
 */
router.post('/signup', signup);

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Authenticate user
 *     description: Login with email and password. Returns JWT token if email is verified.
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: "user@example.com"
 *               password:
 *                 type: string
 *                 example: "securepassword123"
 *     responses:
 *       200:
 *         description: Login successful (email verified)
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
 *                   example: "Login successful"
 *                 token:
 *                   type: string
 *                   description: JWT token for authenticated requests
 *                   example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *                 user:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       format: uuid
 *                     username:
 *                       type: string
 *                     email:
 *                       type: string
 *                     email_verified:
 *                       type: boolean
 *                       example: true
 *       403:
 *         description: Email verification required
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Email verification required"
 *                 requires_verification:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Please check your email for the verification code"
 *       401:
 *         description: Invalid credentials
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Invalid credentials"
 *       400:
 *         description: Missing required fields
 */
router.post('/login', login);

/**
 * @swagger
 * /auth/verify:
 *   post:
 *     summary: Verify email address
 *     description: Verify email using the 6-digit code sent to user's email
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - code
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: "user@example.com"
 *               code:
 *                 type: string
 *                 pattern: "^[0-9]{6}$"
 *                 description: 6-digit verification code
 *                 example: "123456"
 *     responses:
 *       200:
 *         description: Email verified successfully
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
 *                   example: "Email verified successfully! You can now access Competitive Mode."
 *                 token:
 *                   type: string
 *                   description: JWT token (valid for verified users)
 *                   example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *                 user:
 *                   $ref: '#/components/schemas/User'
 *       400:
 *         description: Invalid or expired code, or email already verified
 *         content:
 *           application/json:
 *             examples:
 *               invalid_code:
 *                 summary: Invalid verification code
 *                 value:
 *                   error: "Invalid or expired verification code"
 *               already_verified:
 *                 summary: Email already verified
 *                 value:
 *                   error: "Email is already verified"
 *       500:
 *         description: Server error
 */
router.post('/verify', verifyEmail);

/**
 * @swagger
 * /auth/resend-verification:
 *   post:
 *     summary: Resend verification code
 *     description: Request a new 6-digit verification code to be sent to email
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: "user@example.com"
 *     responses:
 *       200:
 *         description: New verification code sent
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
 *                   example: "New verification code sent to your email"
 *       400:
 *         description: Email already verified or user not found
 *         content:
 *           application/json:
 *             examples:
 *               already_verified:
 *                 summary: Email already verified
 *                 value:
 *                   error: "Email is already verified"
 *               user_not_found:
 *                 summary: User not found
 *                 value:
 *                   error: "User not found"
 *       500:
 *         description: Failed to send email
 */
router.post('/resend-verification', resendVerification);

/**
 * @swagger
 * /auth/profile:
 *   get:
 *     summary: Get user profile
 *     description: Get authenticated user's profile information including rank and highest session
 *     tags: [Authentication]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User profile retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 user:
 *                   $ref: '#/components/schemas/UserProfile'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       404:
 *         description: User not found
 */
router.get('/profile', authenticateToken, (req, res) => {
  res.json({
    success: true,
    user: req.user
  });
});

/**
 * @swagger
 * components:
 *   schemas:
 *     User:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *           example: "e980020a-347d-4e68-8d5a-909d684b217b"
 *         username:
 *           type: string
 *           example: "hourglass_user"
 *         email:
 *           type: string
 *           format: email
 *           example: "user@example.com"
 *         email_verified:
 *           type: boolean
 *           example: true
 *     
 *     UserProfile:
 *       allOf:
 *         - $ref: '#/components/schemas/User'
 *         - type: object
 *           properties:
 *             highest_session_seconds:
 *               type: integer
 *               example: 600
 *               description: User's highest session time in seconds
 *             highest_session_id:
 *               type: string
 *               format: uuid
 *               nullable: true
 *               example: "a1b2c3d4-e5f6-7890-abcd-ef1234567890"
 *             rank:
 *               type: integer
 *               nullable: true
 *               example: 42
 *               description: Global rank based on highest session time
 *             in_top_100:
 *               type: boolean
 *               example: true
 *               description: Whether user is in top 100 leaderboard
 */

export default router;