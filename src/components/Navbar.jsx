
import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { getImageUrl } from '../utils/imageUtils'; // Added import for getImageUrl
import { User } from 'lucide-react'; // Added import for User icon

const Navbar = ({ onPartnerRequest, onAuthRequest }) => {
    const { user, logout } = useAuth();
    const location = useLocation();
    const [scrolled, setScrolled] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    // Detect scroll for adjusting style
    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 20);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Close mobile menu on route change
    useEffect(() => {
        const timer = setTimeout(() => {
            setMobileMenuOpen(false);
        }, 0);
        return () => clearTimeout(timer);
    }, [location.pathname]);

    const navLinks = [
        { name: 'Home', path: '/' },
        { name: 'Movies', path: '/#movies' },
        { name: 'Theatres', path: '/#theatres' },
        { name: 'Upcoming', path: '/#upcoming' },
    ];

    return (
        <>
            <motion.nav
                initial={{ y: -100 }}
                animate={{ y: 0 }}
                transition={{ type: 'spring', stiffness: 100, damping: 20 }}
                className={`fixed top-3 sm:top-6 left-1/2 transform -translate-x-1/2 z-50 w-[95%] max-w-7xl rounded-full px-4 sm:px-6 py-3 flex justify-between items-center transition-all duration-300 glass-nav`}
            >
                {/* Left: Logo */}
                <Link to="/" className="flex items-center gap-2 group">
                    <img
                        src="/assets/logos/logo5.jpg"
                        alt="Pick My Show"
                        className="h-9 w-9 rounded-xl object-cover shadow-sm group-hover:scale-110 transition-transform duration-300"
                    />
                    <span className="font-bold text-xl bg-clip-text text-transparent bg-gradient-to-r from-primary to-emerald-600 hidden sm:block">
                        Pick My Show
                    </span>
                </Link>

                {/* Center: Desktop Menu Items */}
                <div className="hidden lg:flex items-center gap-8 bg-white/40 px-8 py-2 rounded-full border border-white/20 shadow-sm">
                    {navLinks.map((link, idx) => (
                        <Link
                            key={idx}
                            to={link.path}
                            className={`text-sm font-medium transition-colors hover:text-primary ${location.pathname === link.path ? 'text-primary font-bold' : 'text-gray-600'} `}
                        >
                            {link.name}
                        </Link>
                    ))}
                </div>

                {/* Right: Desktop Actions */}
                <div className="hidden lg:flex items-center gap-3">
                    {user ? (
                        <div className="flex items-center gap-4">
                            <Link
                                to={
                                    user.role === 'THEATRE_OWNER' || user.role === 'SUB_MEMBER' ? '/theatre-owner/dashboard' :
                                        user.role === 'SUPER_ADMIN' ? '/super-admin/dashboard' :
                                            user.role === 'ADMIN' ? '/admin/dashboard' : '/'
                                }
                                className="text-sm font-bold text-gray-700 hover:text-primary transition-colors"
                            >
                                Dashboard
                            </Link>
                            <button
                                onClick={logout}
                                className="bg-red-50 text-red-500 px-4 py-2 rounded-full text-xs font-bold hover:bg-red-100 transition-colors"
                            >
                                Logout
                            </button>
                        </div>
                    ) : (
                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => {
                                    if (location.pathname === '/') {
                                        onPartnerRequest && onPartnerRequest();
                                    } else {
                                        window.location.href = '/partner/join';
                                    }
                                }}
                                className="px-5 py-2 rounded-full bg-primary hover:bg-primary-hover text-white text-sm font-bold shadow-lg shadow-primary/20 transition-all hover:scale-105"
                            >
                                Partner Request
                            </button>
                            <button
                                onClick={() => onAuthRequest && onAuthRequest('login')}
                                className="px-5 py-2 rounded-full bg-white/80 backdrop-blur-md border border-white/40 text-gray-800 text-sm font-bold shadow-lg shadow-black/5 transition-all hover:bg-white hover:scale-105"
                            >
                                Audience Login
                            </button>
                        </div>
                    )}
                </div>

                {/* Mobile: Hamburger Icon */}
                <button
                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    className="lg:hidden flex flex-col gap-1.5 w-11 h-11 justify-center items-center group"
                    aria-label="Toggle menu"
                >
                    <motion.span
                        animate={mobileMenuOpen ? { rotate: 45, y: 8 } : { rotate: 0, y: 0 }}
                        className="w-6 h-0.5 bg-gray-700 group-hover:bg-primary transition-colors"
                    />
                    <motion.span
                        animate={mobileMenuOpen ? { opacity: 0 } : { opacity: 1 }}
                        className="w-6 h-0.5 bg-gray-700 group-hover:bg-primary transition-colors"
                    />
                    <motion.span
                        animate={mobileMenuOpen ? { rotate: -45, y: -8 } : { rotate: 0, y: 0 }}
                        className="w-6 h-0.5 bg-gray-700 group-hover:bg-primary transition-colors"
                    />
                </button>
            </motion.nav>

            {/* Mobile Menu Slide-out */}
            <AnimatePresence>
                {mobileMenuOpen && (
                    <>
                        {/* Backdrop */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setMobileMenuOpen(false)}
                            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden"
                        />

                        {/* Slide-out Menu */}
                        <motion.div
                            initial={{ x: '100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '100%' }}
                            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                            className="fixed top-0 right-0 h-full w-80 max-w-[85vw] bg-white/95 backdrop-blur-xl shadow-2xl z-50 lg:hidden overflow-y-auto"
                        >
                            {/* Menu Header */}
                            <div className="p-6 border-b border-gray-100">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="flex items-center gap-2">
                                        <span className="text-2xl">🎬</span>
                                        <span className="font-bold text-lg bg-clip-text text-transparent bg-gradient-to-r from-primary to-emerald-600">
                                            Pick My Show
                                        </span>
                                    </div>
                                    <button
                                        onClick={() => setMobileMenuOpen(false)}
                                        className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
                                    >
                                        <span className="text-2xl text-gray-500">×</span>
                                    </button>
                                </div>
                                {user && (
                                    <div className="bg-gradient-to-r from-primary/10 to-emerald-600/10 p-3 rounded-xl flex items-center gap-3"> {/* Added flex and gap */}
                                        <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center overflow-hidden shadow-sm"> {/* Added wrapper for avatar */}
                                            {user.image ? (
                                                <img
                                                    src={getImageUrl(user.image, 'profile')}
                                                    alt={user.name}
                                                    className="w-full h-full object-cover"
                                                    onError={(e) => { e.target.src = 'https://via.placeholder.com/150?text=User'; }}
                                                />
                                            ) : (
                                                <User size={20} className="text-gray-600" />
                                            )}
                                        </div>
                                        <div>
                                            <p className="text-xs text-gray-500 mb-1">Logged in as</p>
                                            <p className="font-bold text-sm text-gray-800">{user.email || user.name}</p>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Navigation Links */}
                            <div className="p-6 space-y-2">
                                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">Navigation</p>
                                {navLinks.map((link, idx) => (
                                    <Link
                                        key={idx}
                                        to={link.path}
                                        className={`block px-4 py-3 rounded-xl font-medium transition-all ${location.pathname === link.path
                                            ? 'bg-primary text-white shadow-lg shadow-primary/20'
                                            : 'text-gray-700 hover:bg-gray-50 hover:text-primary'
                                            } `}
                                    >
                                        {link.name}
                                    </Link>
                                ))}
                            </div>

                            {/* Auth Links */}
                            <div className="p-6 border-t border-gray-100 space-y-3">
                                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Account</p>
                                {user ? (
                                    <>
                                        <Link
                                            to={
                                                user.role === 'THEATRE_OWNER' || user.role === 'SUB_MEMBER' ? '/theatre-owner/dashboard' :
                                                    user.role === 'SUPER_ADMIN' ? '/super-admin/dashboard' :
                                                        user.role === 'ADMIN' ? '/admin/dashboard' : '/'
                                            }
                                            className="block px-4 py-3 rounded-xl font-medium text-gray-700 hover:bg-gray-50 hover:text-primary transition-all"
                                        >
                                            Dashboard
                                        </Link>
                                        <button
                                            onClick={() => {
                                                logout();
                                                setMobileMenuOpen(false);
                                            }}
                                            className="w-full text-left px-4 py-3 rounded-xl font-medium bg-red-50 text-red-500 hover:bg-red-100 transition-all"
                                        >
                                            Logout
                                        </button>
                                    </>
                                ) : (
                                    <>
                                        <button
                                            onClick={() => {
                                                setMobileMenuOpen(false);
                                                if (location.pathname === '/') {
                                                    onPartnerRequest && onPartnerRequest();
                                                } else {
                                                    window.location.href = '/partner/join';
                                                }
                                            }}
                                            className="w-full text-left block px-4 py-3 rounded-xl font-bold bg-primary text-white shadow-lg shadow-primary/20 transition-all"
                                        >
                                            Partner Request
                                        </button>
                                        <button
                                            onClick={() => {
                                                setMobileMenuOpen(false);
                                                onAuthRequest && onAuthRequest('login');
                                            }}
                                            className="block px-4 py-3 rounded-xl font-bold bg-white border border-gray-100 text-gray-700 transition-all text-left w-full"
                                        >
                                            Audience Login
                                        </button>
                                    </>
                                )}
                            </div>

                            {/* Footer */}
                            <div className="p-6 border-t border-gray-100">
                                <p className="text-xs text-gray-400 text-center">© 2026 Pick My Show</p>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </>
    );
};

export default Navbar;
