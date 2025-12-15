import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { classAPI, departmentAPI, teacherAPI } from '../api';
import { HiOutlinePlus, HiOutlinePencil, HiOutlineTrash, HiOutlineX, HiOutlineBookOpen } from 'react-icons/hi';

const Classes = () => {
    const [classes, setClasses] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [teachers, setTeachers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editItem, setEditItem] = useState(null);
    const [formData, setFormData] = useState({ name: '', department_id: '', class_teacher_id: '' });
    const [errors, setErrors] = useState({ name: '', department_id: '', class_teacher_id: '' });

    useEffect(() => { fetchData(); }, []);

    const fetchData = async () => {
        try {
            const [c, d, t] = await Promise.all([classAPI.getAll(), departmentAPI.getAll(), teacherAPI.getAll()]);
            setClasses(c.data); setDepartments(d.data); setTeachers(t.data);
        } catch (err) { console.error(err); } finally { setLoading(false); }
    };

    const validateForm = () => {
        const newErrors = {
            name: '',
            department_id: '',
            class_teacher_id: ''
        };

        // Validate Name
        if (!formData.name.trim()) {
            newErrors.name = 'Class name is required';
        } else if (formData.name.trim().length < 2) {
            newErrors.name = 'Class name must be at least 2 characters';
        } else if (formData.name.trim().length > 50) {
            newErrors.name = 'Class name must be less than 50 characters';
        } else if (!/^[a-zA-Z0-9\s.-]+$/.test(formData.name.trim())) {
            newErrors.name = 'Class name can only contain letters, numbers, spaces, dots, and hyphens';
        }

        // Validate Department
        if (!formData.department_id) {
            newErrors.department_id = 'Please select a department';
        }

        // Class Teacher is optional, no validation needed

        setErrors(newErrors);
        return !Object.values(newErrors).some(error => error !== '');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!validateForm()) {
            return;
        }

        try {
            editItem ? await classAPI.update(editItem.id, formData) : await classAPI.create(formData);
            fetchData(); closeModal();
        } catch (err) { alert(err.response?.data?.error || 'Error'); }
    };

    const handleDelete = async (id) => {
        if (!confirm('Delete?')) return;
        await classAPI.delete(id); fetchData();
    };

    const openModal = (item = null) => {
        setEditItem(item);
        setFormData(item ? { name: item.name, department_id: item.department_id || '', class_teacher_id: item.class_teacher_id || '' } : { name: '', department_id: '', class_teacher_id: '' });
        setErrors({ name: '', department_id: '', class_teacher_id: '' });
        setShowModal(true);
    };

    const closeModal = () => { 
        setShowModal(false); 
        setEditItem(null);
        setErrors({ name: '', department_id: '', class_teacher_id: '' });
    };

    if (loading) return <div className="flex items-center justify-center h-96"><div className="animate-spin h-12 w-12 border-4 border-indigo-500 border-t-transparent rounded-full"></div></div>;

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div><h1 className="text-3xl font-bold text-white">Classes</h1><p className="text-indigo-300 mt-1">Manage class sections</p></div>
                <motion.button whileHover={{ scale: 1.02 }} onClick={() => openModal()} className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl shadow-lg">
                    <HiOutlinePlus className="w-5 h-5" />Add Class
                </motion.button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {classes.map((cls, i) => (
                    <motion.div key={cls.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="glass rounded-2xl p-6 border border-white/10 group">
                        <div className="flex items-start justify-between">
                            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-pink-500 to-rose-600 flex items-center justify-center mb-4"><HiOutlineBookOpen className="w-7 h-7 text-white" /></div>
                            <div className="flex gap-2 opacity-0 group-hover:opacity-100">
                                <button onClick={() => openModal(cls)} className="p-2 rounded-lg bg-indigo-500/20 text-indigo-300"><HiOutlinePencil className="w-4 h-4" /></button>
                                <button onClick={() => handleDelete(cls.id)} className="p-2 rounded-lg bg-red-500/20 text-red-300"><HiOutlineTrash className="w-4 h-4" /></button>
                            </div>
                        </div>
                        <h3 className="text-xl font-bold text-white">{cls.name}</h3>
                        <p className="text-indigo-300 text-sm mt-1">{cls.department_name}</p>
                        <p className="text-indigo-400 text-sm mt-2">👨‍🏫 {cls.class_teacher_name || 'No teacher'}</p>
                    </motion.div>
                ))}
            </div>

            <AnimatePresence>
                {showModal && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={closeModal}>
                        <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }} onClick={(e) => e.stopPropagation()} className="glass rounded-2xl p-6 w-full max-w-md border border-white/10">
                            <div className="flex justify-between mb-6"><h2 className="text-xl font-bold text-white">{editItem ? 'Edit' : 'Add'} Class</h2><button onClick={closeModal}><HiOutlineX className="w-6 h-6 text-indigo-300" /></button></div>
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-indigo-200 mb-2">Name <span className="text-red-400">*</span></label>
                                    <input 
                                        type="text" 
                                        value={formData.name} 
                                        onChange={(e) => {
                                            setFormData({ ...formData, name: e.target.value });
                                            if (errors.name) {
                                                setErrors({ ...errors, name: '' });
                                            }
                                        }}
                                        className={`w-full px-4 py-3 bg-white/5 border rounded-xl text-white focus:outline-none focus:ring-2 ${
                                            errors.name 
                                                ? 'border-red-500 focus:border-red-500 focus:ring-red-500/50' 
                                                : 'border-white/10 focus:border-indigo-500 focus:ring-indigo-500/50'
                                        }`}
                                        placeholder="e.g., CSE-1, BCA-1"
                                    />
                                    {errors.name && (
                                        <p className="mt-1 text-sm text-red-400">{errors.name}</p>
                                    )}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-indigo-200 mb-2">Department <span className="text-red-400">*</span></label>
                                    <select 
                                        value={formData.department_id} 
                                        onChange={(e) => {
                                            setFormData({ ...formData, department_id: e.target.value });
                                            if (errors.department_id) {
                                                setErrors({ ...errors, department_id: '' });
                                            }
                                        }}
                                        className={`w-full px-4 py-3 bg-white/5 border rounded-xl text-white focus:outline-none focus:ring-2 ${
                                            errors.department_id 
                                                ? 'border-red-500 focus:border-red-500 focus:ring-red-500/50' 
                                                : 'border-white/10 focus:border-indigo-500 focus:ring-indigo-500/50'
                                        }`}
                                    >
                                        <option value="">Select Department</option>
                                        {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                                    </select>
                                    {errors.department_id && (
                                        <p className="mt-1 text-sm text-red-400">{errors.department_id}</p>
                                    )}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-indigo-200 mb-2">Class Teacher</label>
                                    <select 
                                        value={formData.class_teacher_id} 
                                        onChange={(e) => {
                                            setFormData({ ...formData, class_teacher_id: e.target.value });
                                            if (errors.class_teacher_id) {
                                                setErrors({ ...errors, class_teacher_id: '' });
                                            }
                                        }}
                                        className={`w-full px-4 py-3 bg-white/5 border rounded-xl text-white focus:outline-none focus:ring-2 ${
                                            errors.class_teacher_id 
                                                ? 'border-red-500 focus:border-red-500 focus:ring-red-500/50' 
                                                : 'border-white/10 focus:border-indigo-500 focus:ring-indigo-500/50'
                                        }`}
                                    >
                                        <option value="">Select Class Teacher (Optional)</option>
                                        {teachers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                                    </select>
                                    {errors.class_teacher_id && (
                                        <p className="mt-1 text-sm text-red-400">{errors.class_teacher_id}</p>
                                    )}
                                </div>
                                <div className="flex gap-3 pt-4">
                                    <button type="button" onClick={closeModal} className="flex-1 px-4 py-3 bg-white/5 border border-white/10 text-white rounded-xl hover:bg-white/10">
                                        Cancel
                                    </button>
                                    <button type="submit" className="flex-1 px-4 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:from-indigo-700 hover:to-purple-700">
                                        {editItem ? 'Update' : 'Create'}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default Classes;
