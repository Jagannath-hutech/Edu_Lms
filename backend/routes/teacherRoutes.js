const express = require('express');
const router = express.Router();
const teacherController = require('../controllers/teacherController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const inactivityMiddleware = require('../middleware/inactivityMiddleware');

const adminOnly = [authMiddleware, inactivityMiddleware, roleMiddleware(['college-admin'])];

router.post('/', adminOnly, teacherController.create);
router.get('/', adminOnly, teacherController.list);
router.put('/:id', adminOnly, teacherController.update);
router.delete('/:id', adminOnly, teacherController.remove);

module.exports = router;
