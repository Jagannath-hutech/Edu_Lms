const Student = require('../models/studentModel');
const db = require('../config/db');
const bcrypt = require('bcrypt');

const create = async (req, res) => {
    const trx = await db.transaction();
    try {
        const { name, email, department_id, class_id } = req.body;

        // Default password for new students
        const passwordHash = await bcrypt.hash('student123', 10);

        // 1. Create User (PostgreSQL requires .returning('id'))
        const [{id: user_id}] = await trx('users').insert({
            name,
            email,
            password_hash: passwordHash,
            role: 'student'
        }).returning('id');

        // 2. Create Student Profile (PostgreSQL requires .returning('id'))
        const [{id: student_id}] = await trx('students').insert({
            user_id,
            department_id,
            class_id
        }).returning('id');

        await trx.commit();
        res.status(201).json({ id: student_id, user_id, name, email });
    } catch (error) {
        await trx.rollback();
        console.error(error);

        if (error.code === '23505') {
            return res.status(400).json({ error: 'Email already exists' });
        }
        res.status(500).json({ error: 'Server error', details: error.message });
    }
};

const list = async (req, res) => {
    try {
        const students = await Student.findAll();
        res.json(students);
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
};

const update = async (req, res) => {
    try {
        const { id } = req.params;
        const { department_id, class_id } = req.body;

        await Student.update(id, { department_id, class_id });
        res.json({ message: 'Student updated' });
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
};

const remove = async (req, res) => {
    try {
        const { id } = req.params;
        const success = await Student.delete(id);
        if (!success) return res.status(404).json({ error: 'Student not found' });
        res.json({ message: 'Student deleted' });
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
};

module.exports = { create, list, update, remove };
