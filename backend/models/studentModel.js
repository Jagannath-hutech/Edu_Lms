const db = require('../config/db');

const Student = {
    findAll: async () => {
        return db('students')
            .join('users', 'students.user_id', 'users.id')
            .leftJoin('departments', 'students.department_id', 'departments.id')
            .leftJoin('classes', 'students.class_id', 'classes.id')
            .select(
                'students.id',
                'users.name',
                'users.email',
                'departments.name as department_name',
                'classes.name as class_name',
                'students.department_id',
                'students.class_id'
            );
    },

    findById: async (id) => {
        return db('students')
            .join('users', 'students.user_id', 'users.id')
            .leftJoin('departments', 'students.department_id', 'departments.id')
            .leftJoin('classes', 'students.class_id', 'classes.id')
            .select(
                'students.id',
                'users.name',
                'users.email',
                'departments.name as department_name',
                'classes.name as class_name',
                'students.department_id',
                'students.class_id'
            )
            .where('students.id', id)
            .first();
    },

    create: async (data, trx) => {
        // PostgreSQL requires .returning('id') and returns [{id: ...}]
        const [{id}] = await (trx || db)('students').insert(data).returning('id');
        return id;
    },

    update: async (id, data) => {
        return db('students').where({ id }).update(data);
    },

    delete: async (id) => {
        const student = await db('students').where({ id }).select('user_id').first();
        if (student) {
            await db('users').where({ id: student.user_id }).del();
            return true;
        }
        return false;
    }
};

module.exports = Student;
