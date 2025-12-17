import pool from '../../db/pool.js';

// Get global leaderboard based on highest session time
export const getLeaderboard = async (req, res) => {
  const { 
    limit = 100,
    offset = 0,
    timeframe = 'all'
  } = req.query;

  try {
    let timeFilter = '';
    let joinClause = 'LEFT JOIN sessions s ON u.highest_session_id = s.id';
    const params = [parseInt(limit), parseInt(offset)];
    
    if (timeframe !== 'all') {
      let interval;
      switch(timeframe) {
        case 'day': interval = '1 DAY'; break;
        case 'week': interval = '7 DAYS'; break;
        case 'month': interval = '30 DAYS'; break;
        default: interval = '1 DAY';
      }
      
      timeFilter = `AND s.completed_at > NOW() - INTERVAL '${interval}'`;
      joinClause = `LEFT JOIN sessions s ON u.id = s.user_id 
                    AND s.duration_seconds = u.highest_session_seconds
                    AND s.completed_at > NOW() - INTERVAL '${interval}'`;
    }

    // Get ranked users by highest session time
    const leaderboardQuery = `
      SELECT 
        u.id,
        u.username,
        u.highest_session_seconds,
        s.completed_at as highest_session_date,
        s.id as highest_session_id,
        ROW_NUMBER() OVER (ORDER BY u.highest_session_seconds DESC NULLS LAST) as rank_number
      FROM users u
      ${joinClause}
      WHERE u.email_verified = TRUE
        AND u.highest_session_seconds > 0
        ${timeFilter}
      GROUP BY u.id, u.username, u.highest_session_seconds, s.completed_at, s.id
      ORDER BY u.highest_session_seconds DESC NULLS LAST
      LIMIT $1 OFFSET $2
    `;

    const result = await pool.query(leaderboardQuery, params);

    // Get total count
    const countResult = await pool.query(
      `SELECT COUNT(*) as total 
       FROM users 
       WHERE email_verified = TRUE 
         AND highest_session_seconds > 0`
    );

    // Get user's own rank if authenticated
    let userRank = null;
    let userHighest = null;
    
    if (req.user) {
      const rankQuery = `
        SELECT 
          (SELECT COUNT(*) + 1 
           FROM users 
           WHERE email_verified = TRUE 
             AND highest_session_seconds > u.highest_session_seconds) as rank,
          u.highest_session_seconds
        FROM users u
        WHERE u.id = $1
      `;
      
      const rankResult = await pool.query(rankQuery, [req.user.id]);
      if (rankResult.rows.length > 0) {
        userRank = rankResult.rows[0].rank;
        userHighest = rankResult.rows[0].highest_session_seconds;
      }
    }

    res.json({
      success: true,
      leaderboard: result.rows.map(user => ({
        rank: parseInt(user.rank_number), // Fixed: convert to number
        username: user.username,
        highest_session_seconds: user.highest_session_seconds,
        highest_session_date: user.highest_session_date,
        is_current_user: req.user && req.user.id === user.id
      })),
      user_stats: req.user ? {
        rank: userRank ? parseInt(userRank) : null,
        highest_session_seconds: userHighest,
        in_top_100: userRank !== null && userRank <= 100,
        username: req.user.username
      } : null,
      timeframe,
      pagination: {
        total: parseInt(countResult.rows[0].total),
        limit: parseInt(limit),
        offset: parseInt(offset)
      }
    });
  } catch (error) {
    console.error('Leaderboard error:', error);
    res.status(500).json({ error: 'Failed to fetch leaderboard' });
  }
};

// Get stats for current user with rank information
export const getUserStats = async (req, res) => {
  const userId = req.user.id;

  try {
    // Get user's basic stats with rank
    const userResult = await pool.query(
      `WITH ranked_users AS (
         SELECT 
           id,
           username,
           highest_session_seconds,
           highest_session_id,
           ROW_NUMBER() OVER (ORDER BY highest_session_seconds DESC NULLS LAST) as global_rank
         FROM users
         WHERE email_verified = TRUE 
           AND highest_session_seconds > 0
       )
       SELECT 
         u.id,
         u.username,
         u.email,
         u.email_verified,
         u.highest_session_seconds,
         u.highest_session_id,
         u.created_at,
         COALESCE(r.global_rank, (
           SELECT COUNT(*) + 1 
           FROM users 
           WHERE email_verified = TRUE 
             AND highest_session_seconds > 0
         )) as global_rank,
         -- Check if in top 100
         COALESCE(r.global_rank <= 100, FALSE) as in_top_100
       FROM users u
       LEFT JOIN ranked_users r ON u.id = r.id
       WHERE u.id = $1`,
      [userId]
    );

    // Get session stats
    const sessionStats = await pool.query(
      `SELECT 
        COUNT(*) as total_sessions,
        SUM(duration_seconds) as total_time,
        AVG(duration_seconds) as avg_duration,
        MAX(duration_seconds) as longest_session,
        MIN(duration_seconds) as shortest_session
       FROM sessions 
       WHERE user_id = $1`,
      [userId]
    );

    // Get recent sessions (last 5)
    const recentSessions = await pool.query(
      `SELECT id, duration_seconds, completed_at
       FROM sessions 
       WHERE user_id = $1
       ORDER BY completed_at DESC
       LIMIT 5`,
      [userId]
    );

    // Get the highest session details
    let highestSessionDetails = null;
    if (userResult.rows[0].highest_session_id) {
      const highestResult = await pool.query(
        `SELECT duration_seconds, completed_at
         FROM sessions 
         WHERE id = $1`,
        [userResult.rows[0].highest_session_id]
      );
      highestSessionDetails = highestResult.rows[0];
    }

    const stats = {
      user: {
        ...userResult.rows[0],
        global_rank: parseInt(userResult.rows[0].global_rank),
        in_top_100: userResult.rows[0].in_top_100
      },
      sessions: {
        total: parseInt(sessionStats.rows[0].total_sessions) || 0,
        total_time: parseInt(sessionStats.rows[0].total_time) || 0,
        avg_duration: parseFloat(sessionStats.rows[0].avg_duration) || 0,
        longest: parseInt(sessionStats.rows[0].longest_session) || 0,
        shortest: parseInt(sessionStats.rows[0].shortest_session) || 0
      },
      highest_session: highestSessionDetails,
      recent_sessions: recentSessions.rows
    };

    res.json({
      success: true,
      stats
    });
  } catch (error) {
    console.error('Get user stats error:', error);
    res.status(500).json({ error: 'Failed to fetch user stats' });
  }
};

// Get user's rank specifically
export const getUserRank = async (req, res) => {
  const userId = req.user.id;

  try {
    const rankQuery = `
      WITH ranked_users AS (
        SELECT 
          id,
          ROW_NUMBER() OVER (ORDER BY highest_session_seconds DESC NULLS LAST) as rank,
          highest_session_seconds
        FROM users
        WHERE email_verified = TRUE 
          AND highest_session_seconds > 0
      )
      SELECT 
        COALESCE(r.rank, (
          SELECT COUNT(*) + 1 
          FROM users 
          WHERE email_verified = TRUE 
            AND highest_session_seconds > 0
        )) as rank,
        COALESCE(r.highest_session_seconds, 0) as highest_session_seconds,
        COALESCE(r.rank <= 100, FALSE) as in_top_100
      FROM users u
      LEFT JOIN ranked_users r ON u.id = r.id
      WHERE u.id = $1
    `;

    const result = await pool.query(rankQuery, [userId]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      success: true,
      rank: parseInt(result.rows[0].rank),
      highest_session_seconds: parseInt(result.rows[0].highest_session_seconds),
      in_top_100: result.rows[0].in_top_100
    });
  } catch (error) {
    console.error('Get user rank error:', error);
    res.status(500).json({ error: 'Failed to fetch user rank' });
  }
};