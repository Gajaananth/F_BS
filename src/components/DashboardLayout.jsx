import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';

const DashboardLayout = ({ children, title, actions }) => {
    const { logout, user } = useAuth();
    const location = useLocation();
    const [isSidebarOpen, setSidebarOpen] = useState(true);

    // Determine sidebar links based on role
    const links = user?.role === 'SUPER_ADMIN' ? [
        { label: 'Requests', path: '/admin/dashboard', icon: '📋' },
        { label: 'Analytics', path: '/admin/analytics', icon: '📊' }, // Future
        { label: 'Cinemas', path: '/admin/cinemas', icon: '🏢' }, // Future
    ] : user?.role === 'THEATRE_OWNER' ? [
        { label: 'My Theatres', path: '/owner/dashboard', icon: '🏛️' },
        { label: 'Reports', path: '/owner/reports', icon: '📈' }, // Future
    ] : [];

    return (
        <div className="min-h-screen bg-gray-50 flex">
            {/* Sidebar */}
            <motion.aside
                initial={{ width: 280 }}
                animate={{ width: isSidebarOpen ? 280 : 80 }}
                className="bg-white border-r border-gray-200 sticky top-0 h-screen overflow-y-auto flex flex-col z-20 shadow-sm"
            >
                <div className="p-6 flex items-center justify-between">
                    {isSidebarOpen ? (
                        <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-blue-600 truncate">
                            Pick My Show
                        </h1>
                    ) : (
                        <span className="text-2xl">🎬</span>
                    )}
                    <button onClick={() => setSidebarOpen(!isSidebarOpen)} className="p-1 rounded-md hover:bg-gray-100 text-gray-500">
                        {isSidebarOpen ? '◀' : '▶'}
                    </button>
                </div>

                <nav className="flex-1 px-4 space-y-2 mt-4">
                    {links.map((link) => {
                        const isActive = location.pathname === link.path;
                        return (
                            <Link
                                key={link.path}
                                to={link.path}
                                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${isActive ? 'bg-primary/10 text-primary font-bold' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}`}
                            >
                                <span className="text-xl">{link.icon}</span>
                                {isSidebarOpen && <span>{link.label}</span>}
                            </Link>
                        )
                    })}
                </nav>

                <div className="p-4 border-t border-gray-100">
                    <div className={`flex items-center gap-3 px-4 py-3 ${!isSidebarOpen && 'justify-center'}`}>
                        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-primary to-blue-500 flex items-center justify-center text-white font-bold text-xs">
                            {user?.name?.charAt(0) || 'U'}
                        </div>
                        {isSidebarOpen && (
                            <div className="overflow-hidden">
                                <p className="text-sm font-bold text-gray-800 truncate">{user?.name}</p>
                                <p className="text-xs text-gray-500 truncate">{user?.role}</p>
                            </div>
                        )}
                    </div>
                    <button
                        onClick={logout}
                        className={`w-full mt-2 flex items-center gap-2 justify-center px-4 py-2 rounded-lg text-red-500 hover:bg-red-50 text-sm font-medium transition-colors ${!isSidebarOpen && 'px-0'}`}
                    >
                        <span>🚪</span>
                        {isSidebarOpen && "Logout"}
                    </button>
                </div>
            </motion.aside>

            {/* Main Content */}
            <main className="flex-1 p-8 overflow-y-auto">
                {/* Header */}
                <header className="flex justify-between items-center mb-8">
                    <h2 className="text-3xl font-bold text-gray-800">{title}</h2>
                    <div className="flex gap-4">
                        {actions}
                    </div>
                </header>

                <div className="max-w-7xl mx-auto">
                    {children}
                </div>
            </main>
        </div>
    );
};

export default DashboardLayout;
