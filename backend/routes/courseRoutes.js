const express = require('express');
const router = express.Router();
const courseController = require('../controllers/courseController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const inactivityMiddleware = require('../middleware/inactivityMiddleware');

const adminOnly = [authMiddleware, inactivityMiddleware, roleMiddleware(['college-admin'])];

router.post('/', adminOnly, courseController.create);
router.get('/', adminOnly, courseController.list);
router.put('/:id', adminOnly, courseController.update);
router.delete('/:id', adminOnly, courseController.remove);

router.post('/:course_id/assign-teacher', adminOnly, courseController.assignTeacher);
router.delete('/:course_id/remove-teacher/:teacher_id', adminOnly, courseController.removeTeacher);

module.exports = router;
