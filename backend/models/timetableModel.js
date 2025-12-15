const db = require('../config/db');

const Timetable = {
    create: async (data, trx) => {
        // PostgreSQL requires .returning('id') and returns [{id: ...}]
        const [{id}] = await (trx || db)('timetable').insert(data).returning('id');
        return id;
    },

    findById: async (id) => {
        return db('timetable').where({ id }).first();
    },

    delete: async (id) => {
        return db('timetable').where({ id }).del();
    },

    findByClassId: async (class_id) => {
        return db('timetable')
            .join('courses', 'timetable.course_id', 'courses.id')
            .join('teachers', 'timetable.teacher_id', 'teachers.id')
            .join('users', 'teachers.user_id', 'users.id')
            .select(
                'timetable.*',
                'courses.name as course_name',
                'users.name as teacher_name'
            )
            .where('timetable.class_id', class_id);
    },

    checkTeacherOverlap: async (teacher_id, day_of_week, start_time, end_time) => {
        const overlap = await db('timetable')
            .where({ teacher_id, day_of_week })
            .where((builder) => {
                builder.where('start_time', '<', end_time)
                    .andWhere('end_time', '>', start_time);
            })
            .first();
        return !!overlap;
    },

    checkClassOverlap: async (class_id, day_of_week, start_time, end_time) => {
        const overlap = await db('timetable')
            .where({ class_id, day_of_week })
            .where((builder) => {
                builder.where('start_time', '<', end_time)
                    .andWhere('end_time', '>', start_time);
            })
            .first();
        return !!overlap;
    }
};

module.exports = Timetable;
