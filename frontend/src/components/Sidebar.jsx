import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import {
    HiOutlineHome,
    HiOutlineUserGroup,
    HiOutlineAcademicCap,
    HiOutlineBookOpen,
    HiOutlineClipboardList,
    HiOutlineCalendar,
    HiOutlineClock,
    HiOutlineDocumentText,
    HiOutlineUser,
    HiOutlineLogout,
    HiOutlineMenu,
    HiOutlineX,
    HiOutlineChevronLeft
} from 'react-icons/hi';

const menuItems = [
    { path: '/dashboard', icon: HiOutlineHome, label: 'Dashboard' },
    { path: '/departments', icon: HiOutlineAcademicCap, label: 'Departments' },
    { path: '/teachers', icon: HiOutlineUserGroup, label: 'Teachers' },
    { path: '/students', icon: HiOutlineAcademicCap, label: 'Students' },
    { path: '/classes', icon: HiOutlineBookOpen, label: 'Classes' },
    { path: '/courses', icon: HiOutlineClipboardList, label: 'Courses' },
    { path: '/timetable', icon: HiOutlineCalendar, label: 'Timetable' },
    { path: '/profile', icon: HiOutlineUser, label: 'Profile' },
];

const Sidebar = () => {
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [isMobileOpen, setIsMobileOpen] = useState(false);
    const { logout, user } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const sidebarVariants = {
        expanded: { width: '256px' },
        collapsed: { width: '80px' }
    };

    const NavItem = ({ item }) => (
        <NavLink
            to={item.path}
            onClick={() => setIsMobileOpen(false)}
            className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group
        ${isActive
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-500/30'
                    : 'text-indigo-200 hover:bg-white/10'
                }`
            }
        >
            <item.icon className="w-6 h-6 flex-shrink-0" />
            <AnimatePresence>
                {!isCollapsed && (
                    <motion.span
                        initial={{ opacity: 0, width: 0 }}
                        animate={{ opacity: 1, width: 'auto' }}
                        exit={{ opacity: 0, width: 0 }}
                        className="whitespace-nowrap overflow-hidden"
                    >
                        {item.label}
                    </motion.span>
                )}
            </AnimatePresence>
        </NavLink>
    );

    return (
        <>
            {/* Mobile Menu Button */}
            <button
                onClick={() => setIsMobileOpen(true)}
                className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-xl bg-indigo-600 text-white shadow-lg"
            >
                <HiOutlineMenu className="w-6 h-6" />
            </button>

            {/* Mobile Overlay */}
            <AnimatePresence>
                {isMobileOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setIsMobileOpen(false)}
                        className="lg:hidden fixed inset-0 bg-black/50 z-40"
                    />
                )}
            </AnimatePresence>

            {/* Sidebar */}
            <motion.aside
                variants={sidebarVariants}
                animate={isCollapsed ? 'collapsed' : 'expanded'}
                className={`
          fixed lg:relative h-screen z-50
          bg-gradient-to-b from-slate-900/95 via-purple-900/95 to-slate-900/95
          backdrop-blur-xl border-r border-white/10
          flex flex-col
          transition-transform duration-300
          ${isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
            >
                {/* Header */}
                <div className="p-4 border-b border-white/10">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg">
                                <HiOutlineBookOpen className="w-6 h-6 text-white" />
                            </div>
                            <AnimatePresence>
                                {!isCollapsed && (
                                    <motion.div
                                        initial={{ opacity: 0, width: 0 }}
                                        animate={{ opacity: 1, width: 'auto' }}
                                        exit={{ opacity: 0, width: 0 }}
                                    >
                                        <h1 className="text-xl font-bold text-white whitespace-nowrap">HLMS</h1>
                                        <p className="text-xs text-indigo-300 whitespace-nowrap">College Admin</p>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        {/* Mobile Close */}
                        <button
                            onClick={() => setIsMobileOpen(false)}
                            className="lg:hidden p-2 text-indigo-300 hover:text-white"
                        >
                            <HiOutlineX className="w-6 h-6" />
                        </button>
                    </div>
                </div>

                {/* Navigation */}
                <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
                    {menuItems.map((item) => (
                        <NavItem key={item.path} item={item} />
                    ))}
                </nav>

                {/* User Info & Logout */}
                <div className="p-4 border-t border-white/10 space-y-2">
                    {!isCollapsed && (
                        <div className="px-4 py-2">
                            <p className="text-white font-medium truncate">{user?.name}</p>
                            <p className="text-indigo-300 text-sm truncate">{user?.role}</p>
                        </div>
                    )}

                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-3 px-4 py-3 w-full rounded-xl text-red-300 hover:bg-red-500/20 transition-all"
                    >
                        <HiOutlineLogout className="w-6 h-6" />
                        {!isCollapsed && <span>Logout</span>}
                    </button>
                </div>

                {/* Collapse Button (Desktop) */}
                <button
                    onClick={() => setIsCollapsed(!isCollapsed)}
                    className="hidden lg:flex absolute -right-3 top-20 w-6 h-6 rounded-full bg-indigo-600 text-white items-center justify-center shadow-lg"
                >
                    <HiOutlineChevronLeft className={`w-4 h-4 transition-transform ${isCollapsed ? 'rotate-180' : ''}`} />
                </button>
            </motion.aside>
        </>
    );
};

export default Sidebar;
