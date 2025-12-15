const express = require('express');
const router = express.Router();
const studentController = require('../controllers/studentController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const inactivityMiddleware = require('../middleware/inactivityMiddleware');

const adminOnly = [authMiddleware, inactivityMiddleware, roleMiddleware(['college-admin'])];

router.post('/', adminOnly, studentController.create);
router.get('/', adminOnly, studentController.list);
router.put('/:id', adminOnly, studentController.update);
router.delete('/:id', adminOnly, studentController.remove);

module.exports = router;
