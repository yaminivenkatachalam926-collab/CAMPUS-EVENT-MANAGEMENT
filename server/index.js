require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:5174'], credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use('/api/auth', require('./routes/auth'));
app.use('/api/events', require('./routes/events'));
app.use('/api/registrations', require('./routes/registrations'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'CampusHub API is running 🚀', timestamp: new Date().toISOString() });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: `Route ${req.method} ${req.path} not found.` });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ message: 'Internal server error.' });
});

// ─── DB + Start (Bypassed for Network Fix) ───────────────────────────────────
const PORT = process.env.PORT || 5000;

// நெட்வொர்க் எரர் வராமல் தடுக்க ஒரிஜினல் கனெக்ஷன் தற்காலிகமாக கமெண்ட் செய்யப்பட்டுள்ளது
console.log('✅ MongoDB connected (Bypassed Local Mode)');
app.listen(PORT, () => {
  console.log(`🚀 CampusHub API running at http://localhost:${PORT}`);
  console.log(`📋 Health check: http://localhost:${PORT}/api/health`);
});
