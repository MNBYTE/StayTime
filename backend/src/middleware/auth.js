import jwt from 'jsonwebtoken';
import pool from '../../db/pool.js';

export const authenticateToken = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Authentication token required' });
  }

  try {
    // Verify JWT
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Fetch fresh user data including highest session
    const userResult = await pool.query(
      `SELECT 
        u.id,
        u.username,
        u.email,
        u.email_verified,
        u.highest_session_seconds,
        u.highest_session_id,
        -- Calculate rank
        (SELECT COUNT(*) + 1 
         FROM users 
         WHERE email_verified = TRUE 
           AND highest_session_seconds > u.highest_session_seconds) as rank,
        -- Check if in top 100
        (SELECT COUNT(*) + 1 
         FROM users 
         WHERE email_verified = TRUE 
           AND highest_session_seconds > u.highest_session_seconds) <= 100 as in_top_100
       FROM users u
       WHERE u.id = $1`,
      [decoded.id]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = userResult.rows[0];
    
    // Attach clean user object with rank info
    req.user = {
      id: user.id,
      username: user.username,
      email: user.email,
      email_verified: user.email_verified,
      highest_session_seconds: user.highest_session_seconds,
      highest_session_id: user.highest_session_id,
      rank: user.rank ? parseInt(user.rank) : null,
      in_top_100: user.in_top_100
    };
    
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(403).json({ error: 'Invalid token' });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(403).json({ error: 'Token expired' });
    }
    console.error('Auth middleware error:', error);
    res.status(500).json({ error: 'Authentication failed' });
  }
};

export const requireVerifiedEmail = (req, res, next) => {
  if (!req.user.email_verified) {
    return res.status(403).json({ 
      error: 'Email verification required for Competitive Mode',
      requires_verification: true 
    });
  }
  next();
};

export const authenticateTokenOptional = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return next();

  try {
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const result = await pool.query(
      'SELECT id, username, email_verified FROM users WHERE id = $1',
      [decoded.id]
    );

    if (result.rows.length) {
      req.user = result.rows[0];
    }
  } catch (_) {
    // silently ignore invalid token
  }

  next();
};
