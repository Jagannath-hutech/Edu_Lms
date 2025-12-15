const express = require('express');
const router = express.Router();
const departmentController = require('../controllers/departmentController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const inactivityMiddleware = require('../middleware/inactivityMiddleware');

// All routes require Admin role
const adminOnly = [authMiddleware, inactivityMiddleware, roleMiddleware(['college-admin'])];

router.post('/', adminOnly, departmentController.create);
router.get('/', adminOnly, departmentController.list);
router.put('/:id', adminOnly, departmentController.update);
router.delete('/:id', adminOnly, departmentController.remove);

module.exports = router;
