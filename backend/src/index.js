require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const { startSimulator } = require('./services/simulator');

const app = express();

// ─── Middleware ──────────────────────────────────────────────────────────────
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Request logger
app.use((req, _res, next) => {
  if (process.env.NODE_ENV !== 'production') {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  }
  next();
});

// ─── Routes ──────────────────────────────────────────────────────────────────
app.use('/auth', require('./routes/auth'));
app.use('/device', require('./routes/device'));
app.use('/users', require('./routes/users'));

// Health check
app.get('/health', (_req, res) => {
  res.json({
    success: true,
    message: 'IoT Dashboard API is running',
    timestamp: new Date().toISOString(),
    anedya: {
      region: process.env.ANEDYA_REGION,
      projectId: process.env.ANEDYA_PROJECT_ID,
      nodeId: process.env.ANEDYA_NODE_ID
    }
  });
});

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ success: false, message: 'Route not found.' });
});

// Global error handler
app.use((err, _req, res, _next) => {
  console.error('[Server Error]', err.message);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error.'
  });
});

// ─── Database & Start ────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('[MongoDB] Connected successfully');

    // Start simulator if enabled
    if (process.env.SIMULATE === 'true') {
      startSimulator();
    }

    app.listen(PORT, () => {
      console.log(`[Server] IoT Dashboard API running on http://localhost:${PORT}`);
      console.log(`[Anedya] Region: ${process.env.ANEDYA_REGION} | Project: ${process.env.ANEDYA_PROJECT_ID}`);
    });
  })
  .catch((err) => {
    console.error('[MongoDB] Connection failed:', err.message);
    process.exit(1);
  });

module.exports = app;
