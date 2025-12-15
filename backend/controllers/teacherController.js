const Teacher = require('../models/teacherModel');
const User = require('../models/userModel');
const db = require('../config/db');
const bcrypt = require('bcrypt');

const create = async (req, res) => {
    const trx = await db.transaction();
    try {
        const { name, email, department_id, qualification } = req.body;

        // Default password for new teachers
        const passwordHash = await bcrypt.hash('teacher123', 10);

        // 1. Create User (PostgreSQL requires .returning('id'))
        const [{id: user_id}] = await trx('users').insert({
            name,
            email,
            password_hash: passwordHash,
            role: 'teacher'
        }).returning('id');

        // 2. Create Teacher Profile (PostgreSQL requires .returning('id'))
        const [{id: teacher_id}] = await trx('teachers').insert({
            user_id,
            department_id,
            qualification
        }).returning('id');

        await trx.commit();
        res.status(201).json({ id: teacher_id, user_id, name, email });
    } catch (error) {
        await trx.rollback();
        console.error(error); // Log for debug

        if (error.code === '23505') {
            return res.status(400).json({ error: 'Email already exists' });
        }
        res.status(500).json({ error: 'Server error', details: error.message });
    }
};

const list = async (req, res) => {
    try {
        const teachers = await Teacher.findAll();
        res.json(teachers);
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
};

const update = async (req, res) => {
    try {
        const { id } = req.params;
        const { qualification, department_id } = req.body;
        // Updating name would require updating user table too, assuming just profile here for now
        // But prompted: "Update teacher details"

        await Teacher.update(id, { qualification, department_id });
        res.json({ message: 'Teacher updated' });
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
};

const remove = async (req, res) => {
    try {
        const { id } = req.params;
        const success = await Teacher.delete(id);
        if (!success) return res.status(404).json({ error: 'Teacher not found' });
        res.json({ message: 'Teacher deleted' });
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
};

module.exports = { create, list, update, remove };
