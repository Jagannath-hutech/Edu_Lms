const express = require('express');
const router = express.Router();
const classController = require('../controllers/classController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const inactivityMiddleware = require('../middleware/inactivityMiddleware');

const adminOnly = [authMiddleware, inactivityMiddleware, roleMiddleware(['college-admin'])];

router.post('/', adminOnly, classController.create);
router.get('/', adminOnly, classController.list);
router.put('/:id', adminOnly, classController.update);
router.delete('/:id', adminOnly, classController.remove);

module.exports = router;
