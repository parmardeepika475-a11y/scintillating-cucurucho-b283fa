// server.js - Main application entry point
require('dotenv').config(); // <-- Ye sabse pehle hona chahiye
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

// Ab check karo
console.log("Checking URI:", process.env.MONGODB_URI);

// Load environment variables
dotenv.config();

// Import route handlers
// const userRoutes = require('./routes/userRoutes');
// const orderRoutes = require('./routes/orderRoutes');

// Initialize Express app
const app = express();

// ========== MIDDLEWARE ==========
// Enable CORS for frontend access
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true
}));

// Parse JSON request bodies
app.use(express.json());

// Parse URL-encoded request bodies
app.use(express.urlencoded({ extended: true }));

// ========== DATABASE CONNECTION ==========
const connectDB = require('./config/database');
connectDB();

// ========== ROUTES ==========
// Health check endpoint
app.get('/api/health', (req, res) => {
    res.status(200).json({ 
        status: 'OK', 
        message: 'KiranaAI Backend is running',
        timestamp: new Date().toISOString()
    });
});

// API routes
// app.use('/api/users', userRoutes);
// app.use('/api/orders', orderRoutes);

// ========== ERROR HANDLING ==========
// 404 handler for undefined routes
app.use('*', (req, res) => {
    res.status(404).json({ 
        error: 'Route not found',
        message: `Cannot ${req.method} ${req.originalUrl}`
    });
});

// Global error handler
app.use((err, req, res, next) => {
    console.error('Error:', err.stack);
    res.status(err.status || 500).json({ 
        error: err.message || 'Internal server error',
        success: false
    });
});

// ========== START SERVER ==========
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`🚀 KiranaAI Server running on port ${PORT}`);
    console.log(`📡 Environment: ${process.env.NODE_ENV || 'development'}`);
});
