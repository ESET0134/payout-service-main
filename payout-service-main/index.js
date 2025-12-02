require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const connectDB = require('./config/db');

// Initialize app
const app = express();

// Connect to MongoDB
connectDB();

// Middlewares
app.use(cors()); // Allow cross-origin requests
app.use(express.json()); // Body parser for JSON
app.use(helmet()); // Security headers
app.use(morgan('dev')); // Logger
app.use(compression()); // Gzip compression

// Health check route
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: true, message: 'Payout service is running' });
});

// Import routes
const payoutRoutes = require('./routes/payoutRoutes');
app.use('/api/payouts', payoutRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ status: false, message: 'Route not found' });
});

// Start server
const PORT = process.env.PORT || 8000;
app.listen(PORT, () => {
  console.log(`Payout Service running on port ${PORT}`);
});
