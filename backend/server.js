import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import authRoutes from './src/routes/auth.js';
import sessionRoutes from './src/routes/sessions.js';
import leaderboardRoutes from './src/routes/leaderboard.js';
import docsRoutes from './src/routes/docs.js'; // NEW

const app = express();
const PORT = process.env.PORT || 5000;
app.set('trust proxy', 1);
// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://cdn.jsdelivr.net"],
      scriptSrc: ["'self'", "https://cdn.jsdelivr.net"],
      imgSrc: ["'self'", "data:", "https://validator.swagger.io"]
    }
  }
}));

app.use(cors({
  origin: process.env.NODE_ENV === 'development' 
    ? process.env.ALT_FRONTEND_URL
    : [process.env.FRONTEND_URL, process.env.ALT_FRONTEND_URL],
  credentials: true
}));

// Rate limiting - exclude docs from rate limiting
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  skip: (req) => req.path.startsWith('/api/docs')
});

const sessionLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 50
});

app.use('/api/', generalLimiter);
app.use('/api/sessions/complete', sessionLimiter);

// Body parsing
app.use(express.json());

// Request logging middleware (for development)
if (process.env.NODE_ENV === 'development') {
  app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
    next();
  });
}

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/sessions', sessionRoutes);
app.use('/api/leaderboard', leaderboardRoutes);
app.use('/api/docs', docsRoutes); // NEW: Swagger documentation

// Health check with additional info
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    service: 'Digital Hourglass API',
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'development'
  });
});

// Root redirect to docs in development
if (process.env.NODE_ENV === 'development') {
  app.get('/', (req, res) => {
    res.redirect('/api/docs');
  });
}

// 404 handler
app.use('*', (req, res) => {
  if (req.accepts('html')) {
    res.redirect('/api/docs');
  } else {
    res.status(404).json({ 
      error: 'Route not found',
      documentation: '/api/docs' 
    });
  }
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    error: 'Internal server error',
    request_id: req.headers['x-request-id'] || Date.now().toString(36)
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📚 API Documentation: http://localhost:${PORT}/api/docs`);
});