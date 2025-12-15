const db = require('../config/db');

const getStats = async (req, res) => {
    try {
        const departments = await db('departments').count('id as count').first();
        const teachers = await db('teachers').count('id as count').first();
        const students = await db('students').count('id as count').first();
        const classes = await db('classes').count('id as count').first();
        const courses = await db('courses').count('id as count').first();

        const teacherLoad = await db('teacher_courses')
            .join('teachers', 'teacher_courses.teacher_id', 'teachers.id')
            .join('users', 'teachers.user_id', 'users.id') // Get name
            .select('users.name', 'teachers.department_id')
            .count('teacher_courses.course_id as course_count')
            .groupBy('teachers.id', 'users.name', 'teachers.department_id');

        // PostgreSQL returns count as string, convert to number
        const parseCount = (count) => typeof count === 'string' ? parseInt(count, 10) : count;

        res.json({
            summary: {
                departments: parseCount(departments.count),
                teachers: parseCount(teachers.count),
                students: parseCount(students.count),
                classes: parseCount(classes.count),
                courses: parseCount(courses.count)
            },
            teacherLoad: teacherLoad.map(load => ({
                ...load,
                course_count: parseCount(load.course_count)
            }))
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server error' });
    }
};

module.exports = { getStats };
