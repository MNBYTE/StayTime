import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import authRoutes from './src/routes/auth.js';
import sessionRoutes from './src/routes/sessions.js'; // NEW
import leaderboardRoutes from './src/routes/leaderboard.js'; // NEW

const app = express();
const PORT = process.env.PORT || 5000;

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.NODE_ENV === 'development' 
    ? 'http://localhost:3000' 
    : 'your_production_frontend_url',
  credentials: true
}));

// Rate limiting - stricter for session recording
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100
});

const sessionLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 50 // Lower limit for session recording
});

app.use('/api/', generalLimiter);
app.use('/api/sessions/complete', sessionLimiter);

// Body parsing
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/sessions', sessionRoutes); // NEW
app.use('/api/leaderboard', leaderboardRoutes); // NEW

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    service: 'Digital Hourglass API'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});