const db = require('../config/db');

const Class = {
    findAll: async () => {
        return db('classes')
            .leftJoin('departments', 'classes.department_id', 'departments.id')
            .leftJoin('teachers', 'classes.class_teacher_id', 'teachers.id')
            .leftJoin('users', 'teachers.user_id', 'users.id') // To get teacher name
            .select(
                'classes.id',
                'classes.name',
                'departments.name as department_name',
                'users.name as class_teacher_name',
                'classes.department_id',
                'classes.class_teacher_id'
            );
    },

    findById: async (id) => {
        return db('classes')
            .leftJoin('departments', 'classes.department_id', 'departments.id')
            .leftJoin('teachers', 'classes.class_teacher_id', 'teachers.id')
            .leftJoin('users', 'teachers.user_id', 'users.id')
            .select(
                'classes.id',
                'classes.name',
                'departments.name as department_name',
                'users.name as class_teacher_name',
                'classes.department_id',
                'classes.class_teacher_id'
            )
            .where('classes.id', id)
            .first();
    },

    create: async (data) => {
        // PostgreSQL requires .returning('id') and returns [{id: ...}]
        const [{id}] = await db('classes').insert(data).returning('id');
        return id;
    },

    update: async (id, data) => {
        return db('classes').where({ id }).update(data);
    },

    delete: async (id) => {
        return db('classes').where({ id }).del();
    }
};

module.exports = Class;
