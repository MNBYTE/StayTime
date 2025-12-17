import pool from '../../db/pool.js';

// Record a successful session completion
// Record a successful session completion
export const recordSession = async (req, res) => {
  const { duration_seconds, mode = 'competitive' } = req.body;
  const userId = req.user.id;

  // Validation
  if (!duration_seconds || typeof duration_seconds !== 'number' || duration_seconds <= 0) {
    return res.status(400).json({ error: 'Valid duration_seconds is required' });
  }

  if (duration_seconds > 86400) { // 24 hours max
    return res.status(400).json({ error: 'Duration too long' });
  }

  try {
    // Record the successful session
    const result = await pool.query(
      `INSERT INTO sessions (user_id, duration_seconds, mode)
       VALUES ($1, $2, $3)
       RETURNING id, duration_seconds, completed_at`,
      [userId, duration_seconds, mode]
    );

    const session = result.rows[0];

    // Get updated user stats including rank
    const userResult = await pool.query(
      `SELECT 
        u.highest_session_seconds,
        (SELECT COUNT(*) + 1 
         FROM users 
         WHERE email_verified = TRUE 
           AND highest_session_seconds > u.highest_session_seconds) as rank,
        (u.highest_session_seconds = $2) as new_record
       FROM users u
       WHERE u.id = $1`,
      [userId, duration_seconds]
    );

    const userStats = userResult.rows[0];

    res.status(201).json({
      success: true,
      message: userStats.new_record ? 'New personal record! 🎉' : 'Session recorded successfully',
      session: {
        id: session.id,
        duration_seconds: session.duration_seconds,
        completed_at: session.completed_at,
        is_personal_record: userStats.new_record
      },
      user_stats: {
        highest_session_seconds: userStats.highest_session_seconds,
        rank: parseInt(userStats.rank),
        in_top_100: parseInt(userStats.rank) <= 100
      }
    });
  } catch (error) {
    console.error('Record session error:', error);
    res.status(500).json({ error: 'Failed to record session' });
  }
};

// Get user's session history
export const getUserSessions = async (req, res) => {
  const userId = req.user.id;
  const { limit = 20, offset = 0 } = req.query;

  try {
    const result = await pool.query(
      `SELECT id, duration_seconds, completed_at, created_at
       FROM sessions 
       WHERE user_id = $1
       ORDER BY completed_at DESC
       LIMIT $2 OFFSET $3`,
      [userId, parseInt(limit), parseInt(offset)]
    );

    const countResult = await pool.query(
      'SELECT COUNT(*) as total FROM sessions WHERE user_id = $1',
      [userId]
    );

    res.json({
      success: true,
      sessions: result.rows,
      pagination: {
        total: parseInt(countResult.rows[0].total),
        limit: parseInt(limit),
        offset: parseInt(offset)
      }
    });
  } catch (error) {
    console.error('Get sessions error:', error);
    res.status(500).json({ error: 'Failed to fetch sessions' });
  }
};

// Record session attempt (optional - for analytics)
export const recordAttempt = async (req, res) => {
  const { 
    mode = 'competitive', 
    target_duration_seconds, 
    actual_duration_seconds = 0,
    failed_reason = null 
  } = req.body;
  const userId = req.user.id;

  try {
    await pool.query(
      `INSERT INTO session_attempts 
       (user_id, mode, target_duration_seconds, actual_duration_seconds, failed_reason)
       VALUES ($1, $2, $3, $4, $5)`,
      [userId, mode, target_duration_seconds, actual_duration_seconds, failed_reason]
    );

    res.json({
      success: true,
      message: 'Attempt recorded'
    });
  } catch (error) {
    console.error('Record attempt error:', error);
    res.status(500).json({ error: 'Failed to record attempt' });
  }
};