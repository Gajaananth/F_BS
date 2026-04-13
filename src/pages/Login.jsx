import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiEye, FiEyeOff } from 'react-icons/fi';

const AudienceLogin = () => {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        const result = await login(formData.email, formData.password);

        if (result.success) {
            if (['ADMIN', 'SUPER_ADMIN', 'THEATRE_OWNER', 'SUB_MEMBER'].includes(result.user?.role)) {
                setError('Management roles must login via their direct portal URLs.');
            } else {
                navigate('/');
            }
        } else {
            setError(result.message);
        }
        setIsLoading(false);
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-white relative overflow-hidden">
            {/* Background Decor */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
                <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] bg-primary/5 rounded-full blur-[100px]"></div>
                <div className="absolute top-[30%] right-[10%] w-[30%] h-[30%] bg-blue-500/5 rounded-full blur-[80px]"></div>
            </div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="glass-panel w-full max-w-md rounded-3xl p-10 z-10 mx-4"
            >
                <div className="text-center mb-10">
                    <div className="w-20 h-20 bg-primary/10 text-primary rounded-3xl flex items-center justify-center mx-auto mb-6">
                        <span className="text-4xl">🎬</span>
                    </div>
                    <h2 className="text-3xl font-black text-gray-900 mb-2">Audience Login</h2>
                    <p className="text-gray-500 font-medium">Welcome back to Pick My Show</p>
                </div>

                {error && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="bg-red-50 text-red-600 border border-red-100 p-4 rounded-2xl mb-8 text-sm text-center font-bold"
                    >
                        {error}
                    </motion.div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Email Address</label>
                        <input
                            type="email"
                            required
                            className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-gray-800 placeholder-gray-400 focus:bg-white focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                            placeholder="alex@example.com"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        />
                    </div>

                    <div className="space-y-2">
                        <div className="flex justify-between items-center ml-1">
                            <label className="text-xs font-black text-gray-400 uppercase tracking-widest">Password</label>
                            <Link to="/change-password" title="Feature for future use" className="text-xs font-bold text-primary hover:underline">Forgot?</Link>
                        </div>
                        <div className="relative group">
                            <input
                                type={showPassword ? "text" : "password"}
                                required
                                className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-gray-800 placeholder-gray-400 focus:bg-white focus:ring-2 focus:ring-primary/20 outline-none transition-all pr-14"
                                placeholder="••••••••"
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center text-gray-400 hover:text-primary transition-colors rounded-xl hover:bg-primary/5"
                                aria-label={showPassword ? "Hide password" : "Show password"}
                            >
                                {showPassword ? <FiEyeOff size={20} /> : <FiEye size={20} />}
                            </button>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full py-5 bg-primary text-white rounded-2xl font-black shadow-xl shadow-primary/20 transform transition-all hover:bg-primary-hover active:scale-[0.98] disabled:opacity-50"
                    >
                        {isLoading ? 'Signing In...' : 'Sign In'}
                    </button>
                </form>

                <div className="mt-12 text-center">
                    <p className="text-gray-400 text-sm font-medium">New here?</p>
                    <Link to="/register" className="text-primary font-bold hover:underline decoration-2 underline-offset-4">Create an Account</Link>
                </div>

                <div className="mt-10 pt-8 border-t border-gray-100/50">
                    <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest mb-4">Management Portals</p>
                    <div className="flex justify-center gap-6">
                        <Link to="/theatre-owner/login" className="text-xs font-bold text-gray-500 hover:text-emerald-600 transition-colors flex items-center gap-1.5">
                            🏢 Theatre Owner
                        </Link>
                        <Link to="/admin/login" className="text-xs font-bold text-gray-500 hover:text-amber-600 transition-colors flex items-center gap-1.5">
                            🛡️ Administrator
                        </Link>
                    </div>
                </div>

                <div className="mt-8 text-center">
                    <Link to="/" className="text-gray-400 hover:text-gray-600 text-xs font-bold transition-all">
                        ← Back to Platform
                    </Link>
                </div>
            </motion.div>
        </div>
    );
};

export default AudienceLogin;
