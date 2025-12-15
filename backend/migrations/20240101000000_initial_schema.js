/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema
        // 1. Users
        .createTableIfNotExists('users', (table) => {
            table.increments('id').primary();
            table.string('name').notNullable();
            table.string('email').notNullable().unique();
            table.string('password_hash').notNullable();
            table.enum('role', ['college-admin', 'teacher', 'student']).notNullable();
            table.string('profile_picture').nullable(); // Profile picture URL/path
            table.timestamp('created_at').defaultTo(knex.fn.now());
            table.timestamp('last_activity_timestamp').defaultTo(knex.fn.now());
        })
        // 2. Departments
        .createTableIfNotExists('departments', (table) => {
            table.increments('id').primary();
            table.string('name').notNullable().unique();
        })
        // 3. Teachers
        .createTableIfNotExists('teachers', (table) => {
            table.increments('id').primary();
            table.integer('user_id').references('id').inTable('users').onDelete('CASCADE');
            table.integer('department_id').references('id').inTable('departments').onDelete('SET NULL');
            table.string('qualification');
        })
        // 4. Courses
        .createTableIfNotExists('courses', (table) => {
            table.increments('id').primary();
            table.string('name').notNullable();
            table.integer('department_id').references('id').inTable('departments').onDelete('CASCADE');
            table.boolean('is_active').defaultTo(false); // Derived from assignment, but good to cache
        })
        // 5. Classes
        .createTableIfNotExists('classes', (table) => {
            table.increments('id').primary();
            table.string('name').notNullable().unique(); // e.g., 'CSE-1'
            table.integer('department_id').references('id').inTable('departments').onDelete('SET NULL');
            table.integer('class_teacher_id').references('id').inTable('teachers').onDelete('SET NULL');
        })
        // 6. Students
        .createTableIfNotExists('students', (table) => {
            table.increments('id').primary();
            table.integer('user_id').references('id').inTable('users').onDelete('CASCADE');
            table.integer('department_id').references('id').inTable('departments').onDelete('SET NULL');
            table.integer('class_id').references('id').inTable('classes').onDelete('SET NULL');
        })
        // 7. Teacher Courses (Assignment)
        .createTableIfNotExists('teacher_courses', (table) => {
            table.increments('id').primary();
            table.integer('teacher_id').references('id').inTable('teachers').onDelete('CASCADE');
            table.integer('course_id').references('id').inTable('courses').onDelete('CASCADE');
            table.unique(['teacher_id', 'course_id']);
        })
        // 8. Timetable
        .createTableIfNotExists('timetable', (table) => {
            table.increments('id').primary();
            table.integer('class_id').references('id').inTable('classes').onDelete('CASCADE');
            table.integer('course_id').references('id').inTable('courses').onDelete('CASCADE');
            table.integer('teacher_id').references('id').inTable('teachers').onDelete('CASCADE');
            table.string('day_of_week').notNullable(); // Mon, Tue, etc.
            table.time('start_time').notNullable();
            table.time('end_time').notNullable();
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema
        .dropTableIfExists('timetable')
        .dropTableIfExists('teacher_courses')
        .dropTableIfExists('students')
        .dropTableIfExists('classes')
        .dropTableIfExists('courses')
        .dropTableIfExists('teachers')
        .dropTableIfExists('departments')
        .dropTableIfExists('users');
};
