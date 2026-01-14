require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { pool } = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Import route handlers
const dmLogsRoutes = require('./routes/dm-logs');
const metricsRoutes = require('./routes/metrics');
const analysisRoutes = require('./routes/analysis');
const suggestionsRoutes = require('./routes/suggestions');

// API routes
app.use('/api/dm-logs', dmLogsRoutes);
app.use('/api/metrics', metricsRoutes);
app.use('/api/message-analysis', analysisRoutes);
app.use('/api/message-suggestions', suggestionsRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
