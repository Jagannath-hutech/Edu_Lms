import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { dashboardAPI, teacherAPI, studentAPI, departmentAPI, courseAPI } from '../api';
import {
    HiOutlineAcademicCap,
    HiOutlineUserGroup,
    HiOutlineBookOpen,
    HiOutlineClipboardList,
    HiOutlineCalendar
} from 'react-icons/hi';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const COLORS = ['#6366f1', '#8b5cf6', '#a855f7', '#ec4899', '#14b8a6'];

const StatCard = ({ icon: Icon, label, value, color, delay }) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay }}
        whileHover={{ scale: 1.02, y: -5 }}
        className="glass rounded-2xl p-6 border border-white/10"
    >
        <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center mb-4 shadow-lg`}>
            <Icon className="w-7 h-7 text-white" />
        </div>
        <p className="text-4xl font-bold text-white mb-1">{value}</p>
        <p className="text-indigo-300">{label}</p>
    </motion.div>
);

const Dashboard = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const response = await dashboardAPI.getStats();
            setStats(response.data);
        } catch (err) {
            console.error('Failed to fetch stats:', err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="animate-spin h-12 w-12 border-4 border-indigo-500 border-t-transparent rounded-full"></div>
            </div>
        );
    }

    const statsCards = [
        { icon: HiOutlineAcademicCap, label: 'Departments', value: stats?.summary?.departments || 0, color: 'from-blue-500 to-cyan-500' },
        { icon: HiOutlineUserGroup, label: 'Teachers', value: stats?.summary?.teachers || 0, color: 'from-green-500 to-emerald-500' },
        { icon: HiOutlineAcademicCap, label: 'Students', value: stats?.summary?.students || 0, color: 'from-yellow-500 to-orange-500' },
        { icon: HiOutlineBookOpen, label: 'Classes', value: stats?.summary?.classes || 0, color: 'from-pink-500 to-rose-500' },
        { icon: HiOutlineClipboardList, label: 'Courses', value: stats?.summary?.courses || 0, color: 'from-purple-500 to-violet-500' },
    ];

    const chartData = statsCards.map((s, i) => ({
        name: s.label,
        value: s.value,
        fill: COLORS[i]
    }));

    return (
        <div className="space-y-8">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
            >
                <h1 className="text-3xl font-bold text-white">Dashboard</h1>
                <p className="text-indigo-300 mt-1">Welcome back! Here's an overview of your college.</p>
            </motion.div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
                {statsCards.map((stat, index) => (
                    <StatCard key={stat.label} {...stat} delay={index * 0.1} />
                ))}
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Bar Chart */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="glass rounded-2xl p-6 border border-white/10"
                >
                    <h3 className="text-xl font-bold text-white mb-6">Overview Statistics</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                            <XAxis dataKey="name" stroke="#a5b4fc" />
                            <YAxis stroke="#a5b4fc" />
                            <Tooltip
                                contentStyle={{
                                    background: 'rgba(30, 27, 75, 0.9)',
                                    border: '1px solid rgba(255,255,255,0.1)',
                                    borderRadius: '12px',
                                    color: 'white'
                                }}
                            />
                            <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                                {chartData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.fill} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </motion.div>

                {/* Pie Chart */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 }}
                    className="glass rounded-2xl p-6 border border-white/10"
                >
                    <h3 className="text-xl font-bold text-white mb-6">Distribution</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                            <Pie
                                data={chartData}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={100}
                                paddingAngle={5}
                                dataKey="value"
                            >
                                {chartData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip
                                contentStyle={{
                                    background: 'rgba(30, 27, 75, 0.9)',
                                    border: '1px solid rgba(255,255,255,0.1)',
                                    borderRadius: '12px',
                                    color: 'white'
                                }}
                            />
                        </PieChart>
                    </ResponsiveContainer>
                    <div className="flex flex-wrap justify-center gap-4 mt-4">
                        {chartData.map((entry, index) => (
                            <div key={entry.name} className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-full" style={{ background: COLORS[index] }}></div>
                                <span className="text-indigo-200 text-sm">{entry.name}</span>
                            </div>
                        ))}
                    </div>
                </motion.div>
            </div>

            {/* Teacher Load Table */}
            {stats?.teacherLoad?.length > 0 && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.7 }}
                    className="glass rounded-2xl p-6 border border-white/10"
                >
                    <h3 className="text-xl font-bold text-white mb-6">👨‍🏫 Teacher Course Load</h3>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-white/10">
                                    <th className="text-left py-4 px-4 text-indigo-300 font-medium">Teacher</th>
                                    <th className="text-left py-4 px-4 text-indigo-300 font-medium">Courses</th>
                                    <th className="text-left py-4 px-4 text-indigo-300 font-medium">Load</th>
                                    <th className="text-left py-4 px-4 text-indigo-300 font-medium">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {stats.teacherLoad.map((teacher, index) => (
                                    <motion.tr
                                        key={index}
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: 0.8 + index * 0.1 }}
                                        className="border-b border-white/5 hover:bg-white/5 transition-colors"
                                    >
                                        <td className="py-4 px-4 text-white font-medium">{teacher.name}</td>
                                        <td className="py-4 px-4 text-white">{teacher.course_count}</td>
                                        <td className="py-4 px-4">
                                            <div className="w-full bg-white/10 rounded-full h-2">
                                                <div
                                                    className={`h-2 rounded-full ${teacher.course_count >= 6 ? 'bg-red-500' :
                                                            teacher.course_count >= 4 ? 'bg-yellow-500' : 'bg-green-500'
                                                        }`}
                                                    style={{ width: `${(teacher.course_count / 6) * 100}%` }}
                                                ></div>
                                            </div>
                                        </td>
                                        <td className="py-4 px-4">
                                            <span className={`px-3 py-1 rounded-full text-sm ${teacher.course_count >= 6 ? 'bg-red-500/20 text-red-300' :
                                                    teacher.course_count >= 4 ? 'bg-yellow-500/20 text-yellow-300' : 'bg-green-500/20 text-green-300'
                                                }`}>
                                                {teacher.course_count >= 6 ? 'Full' : teacher.course_count >= 4 ? 'Moderate' : 'Available'}
                                            </span>
                                        </td>
                                    </motion.tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </motion.div>
            )}
        </div>
    );
};

export default Dashboard;
