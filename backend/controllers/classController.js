const Class = require('../models/classModel');

const create = async (req, res) => {
    try {
        const { name, department_id, class_teacher_id } = req.body;

        const id = await Class.create({ name, department_id, class_teacher_id });
        res.status(201).json({ id, name });
    } catch (error) {
        console.error(error);
        if (error.code === '23505') {
            return res.status(400).json({ error: 'Class name already exists' });
        }
        res.status(500).json({ error: 'Server error' });
    }
};

const list = async (req, res) => {
    try {
        const classes = await Class.findAll();
        res.json(classes);
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
};

const update = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, department_id, class_teacher_id } = req.body;

        await Class.update(id, { name, department_id, class_teacher_id });
        res.json({ message: 'Class updated' });
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
};

const remove = async (req, res) => {
    try {
        const { id } = req.params;
        await Class.delete(id);
        res.json({ message: 'Class deleted' });
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
};

module.exports = { create, list, update, remove };
