import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { FiEye, FiEyeOff } from 'react-icons/fi';

const AuthModal = ({ isOpen, onClose, initialMode = 'login' }) => {
    const [mode, setMode] = useState(initialMode);
    const { login, register } = useAuth();
    const navigate = useNavigate();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [name, setName] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        // Disabled for audience members - only management roles login via direct portals
        setError(mode === 'login'
            ? 'This login is reserved for future use. You cannot log in at this time.'
            : 'Account creation is coming soon. This feature is not active yet.');
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto">
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm"
                    />

                    {/* Sliding Panel */}
                    <motion.div
                        initial={{ y: '-100%' }}
                        animate={{ y: 0 }}
                        exit={{ y: '-100%' }}
                        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                        className="relative w-full max-w-lg bg-white shadow-2xl rounded-b-[40px] overflow-hidden"
                    >
                        <div className="p-10 md:p-12">
                            <button
                                onClick={onClose}
                                className="absolute top-6 right-6 w-10 h-10 flex items-center justify-center rounded-full bg-gray-50 text-gray-400 hover:text-gray-900 transition-colors"
                            >
                                <span className="text-2xl">×</span>
                            </button>

                            <div className="text-center mb-10">
                                <span className="text-4xl mb-4 block">🎬</span>
                                <h3 className="text-3xl font-black text-gray-900 mb-2">
                                    {mode === 'login' ? 'Welcome Back!' : 'Create Account'}
                                </h3>
                                <p className="text-gray-500 font-medium">
                                    {mode === 'login'
                                        ? 'Sign in to access your bookings'
                                        : 'Join us for a premium movie experience'}
                                </p>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-6">
                                {mode === 'register' && (
                                    <div className="space-y-2 opacity-60">
                                        <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Full Name</label>
                                        <input
                                            type="text"
                                            disabled
                                            readOnly
                                            className="w-full px-5 py-4 bg-gray-100 border-none rounded-2xl outline-none cursor-not-allowed font-medium text-gray-500"
                                            placeholder="Enter your name"
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                        />
                                    </div>
                                )}

                                <div className="space-y-2 opacity-60">
                                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Email Address</label>
                                    <input
                                        type="email"
                                        disabled
                                        readOnly
                                        className="w-full px-5 py-4 bg-gray-100 border-none rounded-2xl outline-none cursor-not-allowed font-medium text-gray-500"
                                        placeholder="name@example.com"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                    />
                                </div>

                                <div className="space-y-2 opacity-60">
                                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Password</label>
                                    <div className="relative group">
                                        <input
                                            type={showPassword ? "text" : "password"}
                                            disabled
                                            readOnly
                                            className="w-full px-5 py-4 bg-gray-100 border-none rounded-2xl outline-none cursor-not-allowed font-medium text-gray-500 pr-14"
                                            placeholder="••••••••"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                        />
                                        <button
                                            type="button"
                                            disabled
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center text-gray-300 cursor-not-allowed transition-colors rounded-xl"
                                            aria-label={showPassword ? "Hide password" : "Show password"}
                                        >
                                            {showPassword ? <FiEyeOff size={20} /> : <FiEye size={20} />}
                                        </button>
                                    </div>
                                </div>

                                <div className="bg-primary/5 border border-primary/10 rounded-2xl p-4 text-center">
                                    <p className="text-sm font-bold text-primary">
                                        {mode === 'login'
                                            ? '🚀 This login is reserved for future use. You cannot log in at this time.'
                                            : '✨ Account creation is coming soon. This feature is not active yet.'}
                                    </p>
                                </div>

                                {error && (
                                    <div className="p-4 bg-red-50 text-red-600 rounded-2xl text-sm font-bold text-center border border-red-100">
                                        {error}
                                    </div>
                                )}

                                <button
                                    type="submit"
                                    disabled={true}
                                    className="w-full py-4 bg-gray-100 text-gray-400 rounded-2xl font-black transition-all cursor-not-allowed text-lg"
                                >
                                    Feature Coming Soon
                                </button>
                            </form>

                            <div className="mt-8 text-center">
                                <p className="text-gray-500 font-medium">
                                    {mode === 'login' ? "Don't have an account?" : "Already have an account?"}{' '}
                                    <button
                                        onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
                                        className="text-primary font-bold hover:underline"
                                    >
                                        {mode === 'login' ? 'Create one' : 'Sign in'}
                                    </button>
                                </p>
                            </div>

                            <div className="mt-10 pt-8 border-t border-gray-100 flex justify-center gap-6">
                                <button className="text-xs font-bold text-gray-400 uppercase tracking-widest hover:text-primary transition-colors">Help</button>
                                <button className="text-xs font-bold text-gray-400 uppercase tracking-widest hover:text-primary transition-colors">Privacy</button>
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default AuthModal;
