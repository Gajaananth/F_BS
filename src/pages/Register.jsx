import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

const Register = () => {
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
                className="glass-panel w-full max-w-md rounded-3xl p-10 z-10 mx-4 text-center"
            >
                <div className="w-20 h-20 bg-primary/10 text-primary rounded-3xl flex items-center justify-center mx-auto mb-6">
                    <span className="text-4xl">✨</span>
                </div>
                <h2 className="text-3xl font-black text-gray-900 mb-4">Create Account</h2>

                <div className="bg-primary/5 border border-primary/10 p-8 rounded-2xl mb-8">
                    <p className="text-gray-600 font-bold leading-relaxed">
                        This feature is for future use, currently unavailable.
                    </p>
                </div>

                <div className="space-y-4">
                    <Link to="/login" className="block w-full py-5 bg-gray-900 text-white rounded-2xl font-black shadow-xl shadow-gray-200 transform transition-all hover:bg-black active:scale-[0.98]">
                        Return to Login
                    </Link>

                    <Link to="/" className="block text-gray-400 hover:text-gray-600 text-xs font-bold transition-all">
                        ← Back to Platform
                    </Link>
                </div>
            </motion.div>
        </div>
    );
};

export default Register;
