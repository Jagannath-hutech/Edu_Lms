const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');

// Import configurations
require('dotenv').config();

// Create Express app
const app = express();

// Middleware
app.use(helmet()); // Security headers
app.use(cors()); // CORS support
app.use(express.json()); // Parse JSON bodies
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded bodies
app.use(morgan('dev')); // Logging

// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes (Placeholders - will be populated)
const authRoutes = require('./routes/authRoutes');
app.use('/auth', authRoutes);

const departmentRoutes = require('./routes/departmentRoutes');
app.use('/college/departments', departmentRoutes);

const teacherRoutes = require('./routes/teacherRoutes');
app.use('/college/teachers', teacherRoutes);

const studentRoutes = require('./routes/studentRoutes');
app.use('/college/students', studentRoutes);

const classRoutes = require('./routes/classRoutes');
app.use('/college/classes', classRoutes);

const courseRoutes = require('./routes/courseRoutes');
app.use('/college/courses', courseRoutes);

const timetableRoutes = require('./routes/timetableRoutes');
app.use('/college/timetable', timetableRoutes);

const dashboardRoutes = require('./routes/dashboardRoutes');
app.use('/college/dashboard', dashboardRoutes);

// Health Check
app.get('/', (req, res) => {
    res.json({ message: 'Hutech HLMS College Admin Backend is running.' });
});

// 404 Handler
app.use((req, res, next) => {
    res.status(404).json({ error: 'Not Found' });
});

// Global Error Handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Internal Server Error', message: err.message });
});

module.exports = app;
