const express = require('express');
const router = express.Router();
const timetableController = require('../controllers/timetableController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const inactivityMiddleware = require('../middleware/inactivityMiddleware');

const adminOnly = [authMiddleware, inactivityMiddleware, roleMiddleware(['college-admin'])];

router.post('/', adminOnly, timetableController.create);
router.get('/class/:class_id', adminOnly, timetableController.getByClass);
router.delete('/:id', adminOnly, timetableController.remove);

module.exports = router;
