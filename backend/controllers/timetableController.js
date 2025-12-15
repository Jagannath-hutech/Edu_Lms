const Timetable = require('../models/timetableModel');
const Course = require('../models/courseModel');
const Class = require('../models/classModel');

const create = async (req, res) => {
    try {
        const { class_id, course_id, teacher_id, day_of_week, start_time, end_time } = req.body;

        if (start_time >= end_time) {
            return res.status(400).json({ error: 'Start time must be before end time' });
        }

        // 1. Validate Entities
        const course = await Course.findById(course_id);
        const classObj = await Class.findById(class_id);

        if (!course || !classObj) {
            return res.status(404).json({ error: 'Class or Course not found' });
        }

        // 2. Department Check
        if (course.department_id !== classObj.department_id) {
            return res.status(400).json({ error: 'Course must belong to the class department' });
        }

        // 3. Teacher Overlap Check
        const teacherOverlap = await Timetable.checkTeacherOverlap(teacher_id, day_of_week, start_time, end_time);
        if (teacherOverlap) {
            return res.status(409).json({ error: 'Teacher has a conflicting class at this time' });
        }

        // 4. Class Overlap Check
        const classOverlap = await Timetable.checkClassOverlap(class_id, day_of_week, start_time, end_time);
        if (classOverlap) {
            return res.status(409).json({ error: 'Class has a conflicting schedule at this time' });
        }

        // Create
        const id = await Timetable.create({ class_id, course_id, teacher_id, day_of_week, start_time, end_time });
        res.status(201).json({ id, message: 'Timetable entry created' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server error' });
    }
};

const getByClass = async (req, res) => {
    try {
        const { class_id } = req.params;
        const timetable = await Timetable.findByClassId(class_id);
        res.json(timetable);
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
};

const remove = async (req, res) => {
    try {
        const { id } = req.params;
        await Timetable.delete(id);
        res.json({ message: 'Timetable entry deleted' });
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
};

module.exports = { create, getByClass, remove };
