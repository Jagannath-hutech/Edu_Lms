import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { timetableAPI, classAPI, courseAPI, teacherAPI } from '../api';
import { HiOutlinePlus, HiOutlineTrash, HiOutlineCalendar } from 'react-icons/hi';

const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const Timetable = () => {
    const [classes, setClasses] = useState([]);
    const [courses, setCourses] = useState([]);
    const [teachers, setTeachers] = useState([]);
    const [timetable, setTimetable] = useState([]);
    const [selectedClass, setSelectedClass] = useState('');
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({ course_id: '', teacher_id: '', day_of_week: 'Mon', start_time: '09:00', end_time: '10:00' });

    useEffect(() => { fetchInitialData(); }, []);

    useEffect(() => { if (selectedClass) fetchTimetable(); }, [selectedClass]);

    const fetchInitialData = async () => {
        try {
            const [c, co, t] = await Promise.all([classAPI.getAll(), courseAPI.getAll(), teacherAPI.getAll()]);
            setClasses(c.data); setCourses(co.data); setTeachers(t.data);
            if (c.data.length > 0) setSelectedClass(c.data[0].id);
        } catch (err) { console.error(err); } finally { setLoading(false); }
    };

    const fetchTimetable = async () => {
        try {
            const res = await timetableAPI.getByClass(selectedClass);
            setTimetable(res.data);
        } catch (err) { console.error(err); }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await timetableAPI.create({ ...formData, class_id: selectedClass });
            fetchTimetable(); setShowForm(false);
            setFormData({ course_id: '', teacher_id: '', day_of_week: 'Mon', start_time: '09:00', end_time: '10:00' });
        } catch (err) { alert(err.response?.data?.error || 'Error - check for conflicts'); }
    };

    const handleDelete = async (id) => {
        if (!confirm('Delete?')) return;
        await timetableAPI.delete(id); fetchTimetable();
    };

    if (loading) return <div className="flex items-center justify-center h-96"><div className="animate-spin h-12 w-12 border-4 border-indigo-500 border-t-transparent rounded-full"></div></div>;

    const selectedClassObj = classes.find(c => c.id == selectedClass);

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div><h1 className="text-3xl font-bold text-white">Timetable</h1><p className="text-indigo-300 mt-1">Manage class schedules</p></div>
                <div className="flex gap-4">
                    <select value={selectedClass} onChange={(e) => setSelectedClass(e.target.value)} className="px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white">
                        {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                    <motion.button whileHover={{ scale: 1.02 }} onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl">
                        <HiOutlinePlus className="w-5 h-5" />Add Slot
                    </motion.button>
                </div>
            </div>

            {showForm && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="glass rounded-2xl p-6 border border-white/10">
                    <h3 className="text-lg font-bold text-white mb-4">Add Timetable Entry for {selectedClassObj?.name}</h3>
                    <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
                        <select value={formData.course_id} onChange={(e) => setFormData({ ...formData, course_id: e.target.value })} required className="px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"><option value="">Course</option>{courses.filter(c => c.department_id == selectedClassObj?.department_id).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
                        <select value={formData.teacher_id} onChange={(e) => setFormData({ ...formData, teacher_id: e.target.value })} required className="px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"><option value="">Teacher</option>{teachers.filter(t => t.department_id == selectedClassObj?.department_id).map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</select>
                        <select value={formData.day_of_week} onChange={(e) => setFormData({ ...formData, day_of_week: e.target.value })} className="px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white">{days.map(d => <option key={d} value={d}>{d}</option>)}</select>
                        <input type="time" value={formData.start_time} onChange={(e) => setFormData({ ...formData, start_time: e.target.value })} className="px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white" />
                        <input type="time" value={formData.end_time} onChange={(e) => setFormData({ ...formData, end_time: e.target.value })} className="px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white" />
                        <button type="submit" className="px-4 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl">Add</button>
                    </form>
                </motion.div>
            )}

            <div className="glass rounded-2xl border border-white/10 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead><tr className="border-b border-white/10 bg-white/5">
                            <th className="py-4 px-6 text-left text-indigo-300">Day</th>
                            <th className="py-4 px-6 text-left text-indigo-300">Time</th>
                            <th className="py-4 px-6 text-left text-indigo-300">Course</th>
                            <th className="py-4 px-6 text-left text-indigo-300">Teacher</th>
                            <th className="py-4 px-6 text-right text-indigo-300">Action</th>
                        </tr></thead>
                        <tbody>
                            {timetable.map((entry, i) => (
                                <motion.tr key={entry.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.05 }} className="border-b border-white/5 hover:bg-white/5">
                                    <td className="py-4 px-6"><span className="px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300">{entry.day_of_week}</span></td>
                                    <td className="py-4 px-6 text-white">{entry.start_time.slice(0, 5)} - {entry.end_time.slice(0, 5)}</td>
                                    <td className="py-4 px-6 text-white font-medium">{entry.course_name}</td>
                                    <td className="py-4 px-6 text-indigo-200">{entry.teacher_name}</td>
                                    <td className="py-4 px-6 text-right"><button onClick={() => handleDelete(entry.id)} className="p-2 rounded-lg bg-red-500/20 text-red-300 hover:bg-red-500/30"><HiOutlineTrash className="w-4 h-4" /></button></td>
                                </motion.tr>
                            ))}
                            {timetable.length === 0 && <tr><td colSpan="5" className="py-8 text-center text-indigo-300">No timetable entries for this class</td></tr>}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Timetable;
