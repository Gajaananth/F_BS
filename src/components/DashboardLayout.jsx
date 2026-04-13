import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';

const DashboardLayout = ({ children, title, actions }) => {
    const { logout, user } = useAuth();
    const location = useLocation();
    const [isSidebarOpen, setSidebarOpen] = useState(true);

    const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);

    // Determine sidebar links based on role
    const links = [];

    if (user?.role === 'SUPER_ADMIN' || user?.role === 'ADMIN') {
        const prefix = user.role === 'SUPER_ADMIN' ? '/super-admin' : '/admin';
        links.push(
            { label: 'Dashboard', path: `${prefix}/dashboard`, icon: '📋' },
            { label: 'Users', path: `${prefix}/users`, icon: '👥' },
            { label: 'Partner Requests', path: `${prefix}/partner-requests`, icon: '🤝' },
            { label: 'Add Theatre', path: `${prefix}/theatre/create`, icon: '🏗️' },
            { label: 'Cinemas', path: `${prefix}/cinemas`, icon: '🏢' },
            { label: 'Movies', path: `${prefix}/movies`, icon: '🎬' },
            { label: 'Analytics', path: `${prefix}/analytics`, icon: '📊' },
            { label: 'Security', path: `${prefix}/security`, icon: '🔒' }
        );
    } else if (user?.role === 'THEATRE_OWNER' || user?.role === 'SUB_MEMBER') {
        links.push(
            { label: 'Owner Portal', path: '/theatre-owner/dashboard', icon: '📊' },
            { label: 'Seat Maps', path: '/theatre-owner/seat-maps', icon: '🪑' },
            { label: 'Shows', path: '/theatre-owner/shows', icon: '📅' }
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 flex">
            {/* Mobile Header */}
            <div className="lg:hidden fixed top-0 w-full bg-white z-30 border-b border-gray-200 px-4 py-3 flex justify-between items-center">
                <div className="font-bold text-lg bg-clip-text text-transparent bg-gradient-to-r from-primary to-blue-600">Pick My Show</div>
                <button onClick={() => setMobileMenuOpen(!isMobileMenuOpen)} className="p-2 -mr-2">
                    <span className="text-2xl">☰</span>
                </button>
            </div>

            {/* Sidebar Desktop & Mobile Overlay */}
            <>
                {/* Mobile Backdrop */}
                <AnimatePresence>
                    {isMobileMenuOpen && (
                        <motion.div
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                            onClick={() => setMobileMenuOpen(false)}
                            className="fixed inset-0 bg-black/50 z-40 lg:hidden" // z-40 below sidebar z-50
                        />
                    )}
                </AnimatePresence>

                {/* Sidebar */}
                <motion.aside
                    initial={false}
                    animate={{
                        width: isSidebarOpen ? 280 : 80,
                        x: window.innerWidth < 1024 ? (isMobileMenuOpen ? 0 : -280) : 0
                    }}
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    className={`bg-white border-r border-gray-200 fixed lg:sticky top-0 h-screen overflow-y-auto flex flex-col z-50 shadow-xl lg:shadow-sm ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
                        }`}
                >
                    <div className="p-6 flex items-center justify-between">
                        {isSidebarOpen ? (
                            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-blue-600 truncate">
                                Pick My Show
                            </h1>
                        ) : (
                            <span className="text-2xl">🎬</span>
                        )}
                        <button onClick={() => setSidebarOpen(!isSidebarOpen)} className="hidden lg:block p-1 rounded-md hover:bg-gray-100 text-gray-500">
                            {isSidebarOpen ? '◀' : '▶'}
                        </button>
                        <button onClick={() => setMobileMenuOpen(false)} className="lg:hidden p-1 rounded-md hover:bg-gray-100 text-gray-500">
                            ×
                        </button>
                    </div>

                    <nav className="flex-1 px-4 space-y-2 mt-4">
                        {links.map((link) => {
                            const isActive = location.pathname === link.path;
                            return (
                                <Link
                                    key={link.path}
                                    to={link.path}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${isActive ? 'bg-primary/10 text-primary font-bold' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}`}
                                >
                                    <span className="text-xl">{link.icon}</span>
                                    {(isSidebarOpen || window.innerWidth < 1024) && <span>{link.label}</span>}
                                </Link>
                            )
                        })}
                    </nav>

                    <div className="p-4 border-t border-gray-100">
                        <div className={`flex items-center gap-3 px-4 py-3 ${(!isSidebarOpen && window.innerWidth >= 1024) && 'justify-center'}`}>
                            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-primary to-blue-500 flex items-center justify-center text-white font-bold text-xs shrink-0">
                                {user?.name?.charAt(0) || 'U'}
                            </div>
                            {(isSidebarOpen || window.innerWidth < 1024) && (
                                <div className="overflow-hidden">
                                    <p className="text-sm font-bold text-gray-800 truncate">{user?.name}</p>
                                    <p className="text-xs text-gray-500 truncate">{user?.role}</p>
                                </div>
                            )}
                        </div>
                        <button
                            onClick={logout}
                            className={`w-full mt-2 flex items-center gap-2 justify-center px-4 py-2 rounded-lg text-red-500 hover:bg-red-50 text-sm font-medium transition-colors ${(!isSidebarOpen && window.innerWidth >= 1024) && 'px-0'}`}
                        >
                            <span>🚪</span>
                            {(isSidebarOpen || window.innerWidth < 1024) && "Logout"}
                        </button>
                    </div>
                </motion.aside>
            </>

            {/* Main Content */}
            <main className="flex-1 p-4 lg:p-8 overflow-y-auto mt-14 lg:mt-0 w-full">
                {/* Header */}
                <header className="flex flex-col md:flex-row md:justify-between md:items-center mb-6 gap-4">
                    <h2 className="text-2xl md:text-3xl font-bold text-gray-800">{title}</h2>
                    <div className="flex gap-4 self-end md:self-auto">
                        {actions}
                    </div>
                </header>

                <div className="max-w-7xl mx-auto w-full">
                    {children}
                </div>
            </main>
        </div>
    );
};

export default DashboardLayout;
