const db = require('../config/db');

const Department = {
    create: async (data) => {
        // PostgreSQL requires .returning('id') and returns [{id: ...}]
        const [{id}] = await db('departments').insert(data).returning('id');
        return id;
    },

    findAll: async () => {
        return db('departments').select('*');
    },

    findById: async (id) => {
        return db('departments').where({ id }).first();
    },

    update: async (id, data) => {
        return db('departments').where({ id }).update(data);
    },

    delete: async (id) => {
        return db('departments').where({ id }).del();
    }
};

module.exports = Department;
