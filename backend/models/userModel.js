const db = require('../config/db');

const User = {
    create: async (data) => {
        // PostgreSQL requires .returning('id') and returns [{id: ...}]
        const [{id}] = await db('users').insert(data).returning('id');
        return id;
    },

    findByEmail: async (email) => {
        return db('users').where({ email }).first();
    },

    findById: async (id) => {
        return db('users').where({ id }).first();
    },

    updateLastActivity: async (id) => {
        return db('users')
            .where({ id })
            .update({ last_activity_timestamp: db.fn.now() });
    },

    updateProfile: async (id, data) => {
        // Update user profile (name, email, profile_picture)
        // Exclude password_hash from this method - use changePassword for that
        const { password_hash, ...updateData } = data;
        return db('users')
            .where({ id })
            .update(updateData);
    },

    changePassword: async (id, newPasswordHash) => {
        return db('users')
            .where({ id })
            .update({ password_hash: newPasswordHash });
    },

    updateEmail: async (id, email) => {
        return db('users')
            .where({ id })
            .update({ email });
    },

    updateName: async (id, name) => {
        return db('users')
            .where({ id })
            .update({ name });
    },

    updateProfilePicture: async (id, profilePicture) => {
        return db('users')
            .where({ id })
            .update({ profile_picture: profilePicture });
    }
};

module.exports = User;
