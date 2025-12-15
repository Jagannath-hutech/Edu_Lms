/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function (knex) {
    // Check if column already exists
    const hasColumn = await knex.schema.hasColumn('users', 'profile_picture');
    if (!hasColumn) {
        return knex.schema.table('users', (table) => {
            table.string('profile_picture').nullable();
        });
    }
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema.table('users', (table) => {
        table.dropColumn('profile_picture');
    });
};

