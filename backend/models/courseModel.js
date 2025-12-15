const db = require('../config/db');

const Course = {
    findAll: async () => {
        return db('courses')
            .join('departments', 'courses.department_id', 'departments.id')
            .select('courses.*', 'departments.name as department_name');
    },

    findById: async (id) => {
        return db('courses')
            .join('departments', 'courses.department_id', 'departments.id')
            .select('courses.*', 'departments.name as department_name')
            .where('courses.id', id)
            .first();
    },

    create: async (data) => {
        // PostgreSQL requires .returning('id') and returns [{id: ...}]
        const [{id}] = await db('courses').insert(data).returning('id');
        return id;
    },

    update: async (id, data) => {
        return db('courses').where({ id }).update(data);
    },

    delete: async (id) => {
        return db('courses').where({ id }).del();
    },

    // Assignment Logic Helpers
    countTeacherCourses: async (teacher_id) => {
        const result = await db('teacher_courses')
            .where({ teacher_id })
            .count('id as count')
            .first();
        // PostgreSQL returns count as string, convert to number
        return typeof result.count === 'string' ? parseInt(result.count, 10) : result.count;
    },

    assignTeacher: async (course_id, teacher_id) => {
        await db('teacher_courses').insert({ course_id, teacher_id });
    },

    removeTeacher: async (course_id, teacher_id) => {
        await db('teacher_courses').where({ course_id, teacher_id }).del();
    },

    countCourseTeachers: async (course_id) => {
        const result = await db('teacher_courses')
            .where({ course_id })
            .count('id as count')
            .first();
        // PostgreSQL returns count as string, convert to number
        return typeof result.count === 'string' ? parseInt(result.count, 10) : result.count;
    },

    updateStatus: async (id, is_active) => {
        return db('courses').where({ id }).update({ is_active });
    }
};

module.exports = Course;
