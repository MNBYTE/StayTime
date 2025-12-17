import express from 'express';
import { signup, login, verifyEmail, resendVerification } from '../controllers/auth.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

router.post('/signup', signup);
router.post('/login', login);
router.post('/verify', verifyEmail); 
router.post('/resend-verification', resendVerification);

// Protected route example
router.get('/profile', authenticateToken, (req, res) => {
  res.json({
    success: true,
    user: req.user
  });
});

export default router;