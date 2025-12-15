const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const inactivityMiddleware = require('../middleware/inactivityMiddleware');

const adminOnly = [authMiddleware, inactivityMiddleware, roleMiddleware(['college-admin'])];

router.get('/stats', adminOnly, dashboardController.getStats);

module.exports = router;
