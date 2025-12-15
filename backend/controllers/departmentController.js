const Department = require('../models/departmentModel');

const create = async (req, res) => {
    try {
        const { name } = req.body;
        if (!name) return res.status(400).json({ error: 'Name is required' });

        const id = await Department.create({ name });
        res.status(201).json({ id, name });
    } catch (error) {
        if (error.code === '23505') {
            return res.status(400).json({ error: 'Department already exists' });
        }
        res.status(500).json({ error: 'Server error' });
    }
};

const list = async (req, res) => {
    try {
        const departments = await Department.findAll();
        res.json(departments);
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
};

const update = async (req, res) => {
    try {
        const { id } = req.params;
        const { name } = req.body;
        await Department.update(id, { name });
        res.json({ message: 'Department updated' });
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
};

const remove = async (req, res) => {
    try {
        const { id } = req.params;
        await Department.delete(id);
        res.json({ message: 'Department deleted' });
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
};

module.exports = { create, list, update, remove };
