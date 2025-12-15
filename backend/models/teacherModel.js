const db = require('../config/db');

const Teacher = {
    // We need to join with users to get name/email
    findAll: async () => {
        return db('teachers')
            .join('users', 'teachers.user_id', 'users.id')
            .join('departments', 'teachers.department_id', 'departments.id')
            .select(
                'teachers.id',
                'teachers.qualification',
                'users.name',
                'users.email',
                'departments.name as department_name',
                'teachers.department_id'
            );
    },

    findById: async (id) => {
        return db('teachers')
            .join('users', 'teachers.user_id', 'users.id')
            .join('departments', 'teachers.department_id', 'departments.id')
            .select(
                'teachers.id',
                'teachers.qualification',
                'users.name',
                'users.email',
                'departments.name as department_name',
                'teachers.department_id'
            )
            .where('teachers.id', id)
            .first();
    },

    // Create handles teacher table only, user creation handled in controller via transaction
    create: async (data, trx) => {
        // PostgreSQL requires .returning('id') and returns [{id: ...}]
        const [{id}] = await (trx || db)('teachers').insert(data).returning('id');
        return id;
    },

    update: async (id, data) => {
        return db('teachers').where({ id }).update(data);
    },

    delete: async (id) => {
        // Cascading delete in DB handles user? No, User is parent.
        // If we delete teacher, we might want to delete User too, or just the teacher profile.
        // Requirement "Delete teacher". Usually implies removing access.
        // We should delete the User ideally.
        // Let's get the user_id first.
        const teacher = await db('teachers').where({ id }).select('user_id').first();
        if (teacher) {
            await db('users').where({ id: teacher.user_id }).del(); // Cascade will delete teacher entry
            return true;
        }
        return false;
    }
};

module.exports = Teacher;
