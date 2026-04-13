import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiEye, FiEyeOff } from 'react-icons/fi';

const AdminLogin = () => {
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

        const result = await login(formData.email, formData.password, 'ADMIN');

        if (result.success) {
            if (result.user?.role !== 'ADMIN') {
                setError('Access denied. This portal is for Administrators only.');
            } else {
                navigate('/admin/dashboard');
            }
        } else {
            setError(result.message);
        }
        setIsLoading(false);
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 relative overflow-hidden font-inter">
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
                <div className="absolute top-[10%] right-[10%] w-[40%] h-[40%] bg-primary/10 rounded-full blur-[100px]"></div>
                <div className="absolute bottom-[10%] left-[10%] w-[30%] h-[30%] bg-blue-500/10 rounded-full blur-[80px]"></div>
            </div>

            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
                className="glass-panel w-full max-w-md rounded-3xl p-10 z-10 mx-4 border-white/60 bg-white/70 backdrop-blur-xl shadow-2xl"
            >
                <div className="text-center mb-10">
                    <div className="w-20 h-20 bg-primary/10 text-primary rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-sm border border-primary/20">
                        <span className="text-4xl">🛠️</span>
                    </div>
                    <h2 className="text-3xl font-black text-gray-900 mb-2">Admin Login</h2>
                    <p className="text-gray-500 font-medium">Platform Management Portal</p>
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
                        <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Admin Email</label>
                        <input
                            type="email"
                            required
                            className="w-full px-5 py-4 bg-gray-50/50 border border-gray-100 rounded-2xl text-gray-800 placeholder-gray-400 focus:bg-white focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                            placeholder="admin@pickmyshow.com"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Password</label>
                        <div className="relative group">
                            <input
                                type={showPassword ? "text" : "password"}
                                required
                                className="w-full px-5 py-4 bg-gray-50/50 border border-gray-100 rounded-2xl text-gray-800 placeholder-gray-400 focus:bg-white focus:ring-2 focus:ring-primary/20 outline-none transition-all pr-14"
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
                        className="w-full py-5 bg-gray-900 text-white rounded-2xl font-black shadow-xl shadow-gray-200 transform transition-all hover:bg-black active:scale-[0.98] disabled:opacity-50"
                    >
                        {isLoading ? 'Verifying...' : 'Log In to Admin'}
                    </button>
                </form>

                <div className="mt-8 text-center text-gray-400 text-xs font-medium uppercase tracking-widest">
                    Secure Access Only
                </div>
            </motion.div>
        </div>
    );
};

export default AdminLogin;
