import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { studentAPI, departmentAPI, classAPI } from '../api';
import { HiOutlinePlus, HiOutlinePencil, HiOutlineTrash, HiOutlineX, HiOutlineSearch } from 'react-icons/hi';

const Students = () => {
    const [students, setStudents] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [classes, setClasses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editItem, setEditItem] = useState(null);
    const [search, setSearch] = useState('');
    const [filterDept, setFilterDept] = useState('');
    const [formData, setFormData] = useState({
        name: '', email: '', department_id: '', class_id: ''
    });
    const [errors, setErrors] = useState({
        name: '', email: '', department_id: '', class_id: ''
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [studentsRes, deptsRes, classesRes] = await Promise.all([
                studentAPI.getAll(),
                departmentAPI.getAll(),
                classAPI.getAll()
            ]);
            setStudents(studentsRes.data);
            setDepartments(deptsRes.data);
            setClasses(classesRes.data);
        } catch (err) {
            console.error('Error:', err);
        } finally {
            setLoading(false);
        }
    };

    const validateForm = () => {
        const newErrors = {
            name: '',
            email: '',
            department_id: '',
            class_id: ''
        };

        // Validate Name (only for new students)
        if (!editItem) {
            if (!formData.name.trim()) {
                newErrors.name = 'Name is required';
            } else if (formData.name.trim().length < 2) {
                newErrors.name = 'Name must be at least 2 characters';
            } else if (formData.name.trim().length > 100) {
                newErrors.name = 'Name must be less than 100 characters';
            } else if (!/^[a-zA-Z\s.'-]+$/.test(formData.name.trim())) {
                newErrors.name = 'Name can only contain letters, spaces, and basic punctuation';
            }
        }

        // Validate Email (only for new students)
        if (!editItem) {
            if (!formData.email.trim()) {
                newErrors.email = 'Email is required';
            } else {
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(formData.email.trim())) {
                    newErrors.email = 'Please enter a valid email address';
                } else if (formData.email.trim().length > 255) {
                    newErrors.email = 'Email must be less than 255 characters';
                }
            }
        }

        // Validate Department
        if (!formData.department_id) {
            newErrors.department_id = 'Please select a department';
        }

        // Validate Class (optional but recommended)
        // Class validation is optional, but we can add it if needed

        setErrors(newErrors);
        return !Object.values(newErrors).some(error => error !== '');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!validateForm()) {
            return;
        }

        try {
            if (editItem) {
                await studentAPI.update(editItem.id, {
                    department_id: formData.department_id,
                    class_id: formData.class_id
                });
            } else {
                await studentAPI.create(formData);
            }
            fetchData();
            closeModal();
        } catch (err) {
            alert(err.response?.data?.error || 'Error occurred');
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Delete this student?')) return;
        try {
            await studentAPI.delete(id);
            fetchData();
        } catch (err) {
            alert(err.response?.data?.error || 'Error occurred');
        }
    };

    const openModal = (item = null) => {
        setEditItem(item);
        setFormData(item ? {
            name: item.name,
            email: item.email,
            department_id: item.department_id || '',
            class_id: item.class_id || ''
        } : { name: '', email: '', department_id: '', class_id: '' });
        setErrors({ name: '', email: '', department_id: '', class_id: '' });
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setEditItem(null);
        setErrors({ name: '', email: '', department_id: '', class_id: '' });
    };

    const filteredStudents = students.filter(s => {
        const matchesSearch = s.name.toLowerCase().includes(search.toLowerCase()) ||
            s.email.toLowerCase().includes(search.toLowerCase());
        const matchesDept = !filterDept || s.department_id == filterDept;
        return matchesSearch && matchesDept;
    });

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="animate-spin h-12 w-12 border-4 border-indigo-500 border-t-transparent rounded-full"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-white">Students</h1>
                    <p className="text-indigo-300 mt-1">Manage student records</p>
                </div>
                <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => openModal()}
                    className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl shadow-lg"
                >
                    <HiOutlinePlus className="w-5 h-5" />
                    Add Student
                </motion.button>
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                    <HiOutlineSearch className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-indigo-400" />
                    <input
                        type="text"
                        placeholder="Search students..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-indigo-300/50 focus:outline-none focus:border-indigo-500"
                    />
                </div>
                <select
                    value={filterDept}
                    onChange={(e) => setFilterDept(e.target.value)}
                    className="px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500"
                >
                    <option value="">All Departments</option>
                    {departments.map(d => (
                        <option key={d.id} value={d.id}>{d.name}</option>
                    ))}
                </select>
            </div>

            {/* Table */}
            <div className="glass rounded-2xl border border-white/10 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-white/10 bg-white/5">
                                <th className="text-left py-4 px-6 text-indigo-300 font-medium">Name</th>
                                <th className="text-left py-4 px-6 text-indigo-300 font-medium">Email</th>
                                <th className="text-left py-4 px-6 text-indigo-300 font-medium">Department</th>
                                <th className="text-left py-4 px-6 text-indigo-300 font-medium">Class</th>
                                <th className="text-right py-4 px-6 text-indigo-300 font-medium">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredStudents.map((student, index) => (
                                <motion.tr
                                    key={student.id}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: index * 0.05 }}
                                    className="border-b border-white/5 hover:bg-white/5"
                                >
                                    <td className="py-4 px-6">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center text-white font-medium">
                                                {student.name.charAt(0)}
                                            </div>
                                            <span className="text-white font-medium">{student.name}</span>
                                        </div>
                                    </td>
                                    <td className="py-4 px-6 text-indigo-200">{student.email}</td>
                                    <td className="py-4 px-6">
                                        <span className="px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-sm">
                                            {student.department_name || 'N/A'}
                                        </span>
                                    </td>
                                    <td className="py-4 px-6">
                                        <span className="px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 text-sm">
                                            {student.class_name || 'N/A'}
                                        </span>
                                    </td>
                                    <td className="py-4 px-6">
                                        <div className="flex justify-end gap-2">
                                            <button
                                                onClick={() => openModal(student)}
                                                className="p-2 rounded-lg bg-indigo-500/20 text-indigo-300 hover:bg-indigo-500/30"
                                            >
                                                <HiOutlinePencil className="w-4 h-4" />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(student.id)}
                                                className="p-2 rounded-lg bg-red-500/20 text-red-300 hover:bg-red-500/30"
                                            >
                                                <HiOutlineTrash className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </td>
                                </motion.tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal */}
            <AnimatePresence>
                {showModal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
                        onClick={closeModal}
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            onClick={(e) => e.stopPropagation()}
                            className="glass rounded-2xl p-6 w-full max-w-md border border-white/10"
                        >
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-xl font-bold text-white">
                                    {editItem ? 'Edit Student' : 'Add Student'}
                                </h2>
                                <button onClick={closeModal} className="text-indigo-300 hover:text-white">
                                    <HiOutlineX className="w-6 h-6" />
                                </button>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-4">
                                {!editItem && (
                                    <>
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
                                                placeholder="Enter full name"
                                            />
                                            {errors.name && (
                                                <p className="mt-1 text-sm text-red-400">{errors.name}</p>
                                            )}
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-indigo-200 mb-2">Email <span className="text-red-400">*</span></label>
                                            <input
                                                type="email"
                                                value={formData.email}
                                                onChange={(e) => {
                                                    setFormData({ ...formData, email: e.target.value });
                                                    if (errors.email) {
                                                        setErrors({ ...errors, email: '' });
                                                    }
                                                }}
                                                className={`w-full px-4 py-3 bg-white/5 border rounded-xl text-white focus:outline-none focus:ring-2 ${
                                                    errors.email 
                                                        ? 'border-red-500 focus:border-red-500 focus:ring-red-500/50' 
                                                        : 'border-white/10 focus:border-indigo-500 focus:ring-indigo-500/50'
                                                }`}
                                                placeholder="Enter email address"
                                            />
                                            {errors.email && (
                                                <p className="mt-1 text-sm text-red-400">{errors.email}</p>
                                            )}
                                        </div>
                                    </>
                                )}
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
                                        {departments.map(d => (
                                            <option key={d.id} value={d.id}>{d.name}</option>
                                        ))}
                                    </select>
                                    {errors.department_id && (
                                        <p className="mt-1 text-sm text-red-400">{errors.department_id}</p>
                                    )}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-indigo-200 mb-2">Class</label>
                                    <select
                                        value={formData.class_id}
                                        onChange={(e) => {
                                            setFormData({ ...formData, class_id: e.target.value });
                                            if (errors.class_id) {
                                                setErrors({ ...errors, class_id: '' });
                                            }
                                        }}
                                        className={`w-full px-4 py-3 bg-white/5 border rounded-xl text-white focus:outline-none focus:ring-2 ${
                                            errors.class_id 
                                                ? 'border-red-500 focus:border-red-500 focus:ring-red-500/50' 
                                                : 'border-white/10 focus:border-indigo-500 focus:ring-indigo-500/50'
                                        }`}
                                    >
                                        <option value="">Select Class</option>
                                        {classes.map(c => (
                                            <option key={c.id} value={c.id}>{c.name}</option>
                                        ))}
                                    </select>
                                    {errors.class_id && (
                                        <p className="mt-1 text-sm text-red-400">{errors.class_id}</p>
                                    )}
                                </div>

                                <div className="flex gap-3 pt-4">
                                    <button type="button" onClick={closeModal} className="flex-1 px-4 py-3 bg-white/5 border border-white/10 text-white rounded-xl hover:bg-white/10">
                                        Cancel
                                    </button>
                                    <button type="submit" className="flex-1 px-4 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl">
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

export default Students;
