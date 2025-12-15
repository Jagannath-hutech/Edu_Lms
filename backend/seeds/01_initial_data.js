const bcrypt = require('bcrypt');

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.seed = async function (knex) {
    // 1. Clear existing entries
    await knex('timetable').del();
    await knex('teacher_courses').del();
    await knex('students').del();
    await knex('classes').del();
    await knex('courses').del();
    await knex('teachers').del();
    await knex('departments').del();
    await knex('users').del();

    const passwordHash = await bcrypt.hash('password123', 10);

    // 2. Insert Departments
    await knex('departments').insert([
        { id: 1, name: 'CSE' },
        { id: 2, name: 'ECE' },
        { id: 3, name: 'MECH' }
    ]);

    // Reset sequence for departments (PostgreSQL requirement when using explicit IDs)
    await knex.raw("SELECT setval('departments_id_seq', (SELECT MAX(id) FROM departments))");

    // 3. Insert Users (Admin, Teachers, Students)
    const users = [
        { id: 1, name: 'College Admin', email: 'admin@college.com', password_hash: passwordHash, role: 'college-admin' },
        { id: 2, name: 'College Admin (Demo)', email: 'admin@demo.com', password_hash: passwordHash, role: 'college-admin' },
        { id: 3, name: 'Alice Teacher', email: 'alice@college.com', password_hash: passwordHash, role: 'teacher' },
        { id: 4, name: 'Bob Teacher', email: 'bob@college.com', password_hash: passwordHash, role: 'teacher' },
        { id: 5, name: 'Charlie Student', email: 'charlie@college.com', password_hash: passwordHash, role: 'student' },
        { id: 6, name: 'Dave Student', email: 'dave@college.com', password_hash: passwordHash, role: 'student' }
    ];
    await knex('users').insert(users);
    await knex.raw("SELECT setval('users_id_seq', (SELECT MAX(id) FROM users))");

    // 4. Insert Teachers
    await knex('teachers').insert([
        { id: 1, user_id: 3, department_id: 1, qualification: 'PhD CSE' }, // Alice
        { id: 2, user_id: 4, department_id: 2, qualification: 'M.Tech ECE' } // Bob
    ]);
    await knex.raw("SELECT setval('teachers_id_seq', (SELECT MAX(id) FROM teachers))");

    // 5. Insert Classes
    await knex('classes').insert([
        { id: 1, name: 'CSE-1', department_id: 1, class_teacher_id: 1 },
        { id: 2, name: 'ECE-1', department_id: 2, class_teacher_id: 2 }
    ]);
    await knex.raw("SELECT setval('classes_id_seq', (SELECT MAX(id) FROM classes))");

    // 6. Insert Students
    await knex('students').insert([
        { id: 1, user_id: 5, department_id: 1, class_id: 1 },
        { id: 2, user_id: 6, department_id: 2, class_id: 2 }
    ]);
    await knex.raw("SELECT setval('students_id_seq', (SELECT MAX(id) FROM students))");

    // 7. Insert Courses
    await knex('courses').insert([
        { id: 1, name: 'Data Structures', department_id: 1, is_active: true }, // Assigned to Alice
        { id: 2, name: 'Circuit Theory', department_id: 2, is_active: false }
    ]);
    await knex.raw("SELECT setval('courses_id_seq', (SELECT MAX(id) FROM courses))");

    // 8. Teacher Courses
    await knex('teacher_courses').insert([
        { id: 1, teacher_id: 1, course_id: 1 } // Alice teaches Data Structures
    ]);
    await knex.raw("SELECT setval('teacher_courses_id_seq', (SELECT MAX(id) FROM teacher_courses))");

    // 9. Timetable
    // Mon 10:00-11:00, CSE-1, Data Structures, Alice
    await knex('timetable').insert([
        { id: 1, class_id: 1, course_id: 1, teacher_id: 1, day_of_week: 'Mon', start_time: '10:00:00', end_time: '11:00:00' }
    ]);
    await knex.raw("SELECT setval('timetable_id_seq', (SELECT MAX(id) FROM timetable))");
};
