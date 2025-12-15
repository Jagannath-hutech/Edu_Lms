const Course = require('../models/courseModel');
const Teacher = require('../models/teacherModel');
const db = require('../config/db');

const create = async (req, res) => {
    try {
        const { name, department_id } = req.body;
        const id = await Course.create({ name, department_id });
        res.status(201).json({ id, name, department_id, is_active: false });
    } catch (error) {
        if (error.code === '23505') {
            return res.status(400).json({ error: 'Course already exists' });
        }
        res.status(500).json({ error: 'Server error' });
    }
};

const list = async (req, res) => {
    try {
        const courses = await Course.findAll();
        res.json(courses);
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
};

const update = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, department_id } = req.body;
        await Course.update(id, { name, department_id });
        res.json({ message: 'Course updated' });
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
};

const remove = async (req, res) => {
    try {
        const { id } = req.params;
        await Course.delete(id);
        res.json({ message: 'Course deleted' });
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
};

// Assignment Logic
const assignTeacher = async (req, res) => {
    const { course_id } = req.params;
    const { teacher_id } = req.body;

    try {
        const course = await Course.findById(course_id);
        const teacher = await Teacher.findById(teacher_id);

        if (!course || !teacher) {
            return res.status(404).json({ error: 'Course or Teacher not found' });
        }

        // 1. Department Check
        if (course.department_id !== teacher.department_id) {
            return res.status(400).json({ error: 'Teacher and Course must belong to the same department' });
        }

        // 2. Max Load Check
        const currentLoad = await Course.countTeacherCourses(teacher_id);
        if (currentLoad >= 6) {
            return res.status(400).json({ error: 'Teacher cannot exceed 6 courses' });
        }

        // Assign
        await Course.assignTeacher(course_id, teacher_id);

        // Update Status
        await Course.updateStatus(course_id, true);

        res.json({ message: 'Teacher assigned successfully' });
    } catch (error) {
        if (error.code === '23505') {
            return res.status(400).json({ error: 'Teacher already assigned to this course' });
        }
        res.status(500).json({ error: 'Server error', details: error.message });
    }
};

const removeTeacher = async (req, res) => {
    const { course_id, teacher_id } = req.params;

    try {
        await Course.removeTeacher(course_id, teacher_id);

        // Update Status
        const count = await Course.countCourseTeachers(course_id);
        await Course.updateStatus(course_id, count > 0);

        res.json({ message: 'Teacher removed successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
};

module.exports = { create, list, update, remove, assignTeacher, removeTeacher };
