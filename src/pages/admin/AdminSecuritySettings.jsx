import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../services/api';
import DashboardLayout from '../../components/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import { Mail, Lock, Shield, Check, X, AlertCircle } from 'lucide-react';

const AdminSecuritySettings = () => {
    const { user, logout } = useAuth();

    // Email Change State
    const [emailPassword, setEmailPassword] = useState('');
    const [newEmail, setNewEmail] = useState('');
    const [emailLoading, setEmailLoading] = useState(false);
    const [emailError, setEmailError] = useState('');
    const [emailSuccess, setEmailSuccess] = useState('');

    // Password Change State
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [passwordLoading, setPasswordLoading] = useState(false);
    const [passwordError, setPasswordError] = useState('');
    const [passwordSuccess, setPasswordSuccess] = useState('');

    // Password strength validation
    const validatePasswordStrength = (password) => {
        const checks = {
            length: password.length >= 8,
            uppercase: /[A-Z]/.test(password),
            lowercase: /[a-z]/.test(password),
            number: /[0-9]/.test(password),
            special: /[!@#$%^&*(),.?":{}|<>]/.test(password)
        };
        return checks;
    };

    const passwordChecks = validatePasswordStrength(newPassword);
    const isPasswordStrong = Object.values(passwordChecks).every(v => v);

    // Handle Email Change
    const handleEmailChange = async (e) => {
        e.preventDefault();
        setEmailError('');
        setEmailSuccess('');
        setEmailLoading(true);

        try {
            const response = await api.post('/auth/change-email', {
                currentPassword: emailPassword,
                newEmail
            });

            setEmailSuccess(response.data.message);

            // Auto-logout after 3 seconds
            setTimeout(() => {
                logout();
            }, 3000);

        } catch (error) {
            setEmailError(error.response?.data?.message || 'Failed to update email. Please try again.');
        } finally {
            setEmailLoading(false);
        }
    };

    // Handle Password Change
    const handlePasswordChange = async (e) => {
        e.preventDefault();
        setPasswordError('');
        setPasswordSuccess('');

        if (newPassword !== confirmPassword) {
            setPasswordError('New password and confirmation do not match');
            return;
        }

        if (!isPasswordStrong) {
            setPasswordError('Password does not meet strength requirements');
            return;
        }

        setPasswordLoading(true);

        try {
            const response = await api.post('/auth/change-password', {
                currentPassword,
                newPassword,
                confirmPassword
            });

            setPasswordSuccess(response.data.message);

            // Auto-logout after 3 seconds
            setTimeout(() => {
                logout();
            }, 3000);

        } catch (error) {
            setPasswordError(error.response?.data?.message || 'Failed to update password. Please try again.');
        } finally {
            setPasswordLoading(false);
        }
    };

    return (
        <DashboardLayout title="Security Settings">
            <div className="max-w-4xl mx-auto p-8">
                {/* Header */}
                <div className="mb-10">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="w-16 h-16 bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl flex items-center justify-center shadow-lg">
                            <Shield className="w-8 h-8 text-white" />
                        </div>
                        <div>
                            <h1 className="text-3xl font-black text-gray-900">Security Settings</h1>
                            <p className="text-gray-500 font-medium">Manage your account credentials</p>
                        </div>
                    </div>

                    {/* Current User Info */}
                    <div className="p-6 bg-blue-50 rounded-2xl border border-blue-100 flex items-start gap-4">
                        <div className="text-2xl">ℹ️</div>
                        <div>
                            <p className="text-blue-900 font-bold">{user?.name}</p>
                            <p className="text-blue-600 text-sm">{user?.email}</p>
                            <span className="inline-flex items-center gap-1 text-[10px] font-black bg-blue-200 text-blue-700 px-2 py-0.5 rounded-full uppercase tracking-widest mt-2">
                                {user?.role}
                            </span>
                        </div>
                    </div>
                </div>

                <div className="space-y-8">
                    {/* Change Email Section */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="glass-card p-8 rounded-3xl border border-gray-100 shadow-lg"
                    >
                        <div className="flex items-center gap-3 mb-6">
                            <Mail className="w-5 h-5 text-gray-400" />
                            <h2 className="text-xl font-black text-gray-900">Change Email Address</h2>
                        </div>

                        <AnimatePresence>
                            {emailSuccess && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="mb-6 p-4 bg-green-50 text-green-700 rounded-xl border border-green-200 flex items-start gap-3"
                                >
                                    <Check className="w-5 h-5 flex-shrink-0 mt-0.5" />
                                    <div>
                                        <p className="font-bold">{emailSuccess}</p>
                                        <p className="text-sm mt-1">Logging out in 3 seconds...</p>
                                    </div>
                                </motion.div>
                            )}

                            {emailError && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="mb-6 p-4 bg-red-50 text-red-700 rounded-xl border border-red-200 flex items-start gap-3"
                                >
                                    <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                                    <p className="font-bold">{emailError}</p>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <form onSubmit={handleEmailChange} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">
                                    Current Email
                                </label>
                                <input
                                    type="email"
                                    value={user?.email || ''}
                                    disabled
                                    className="w-full px-5 py-4 bg-gray-100 border border-gray-200 rounded-2xl text-gray-500 font-medium cursor-not-allowed"
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">
                                    New Email Address *
                                </label>
                                <input
                                    type="email"
                                    required
                                    value={newEmail}
                                    onChange={(e) => setNewEmail(e.target.value)}
                                    className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-gray-800 placeholder-gray-400 focus:bg-white focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                                    placeholder="newemail@example.com"
                                    disabled={emailLoading || emailSuccess}
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">
                                    Current Password (Required) *
                                </label>
                                <input
                                    type="password"
                                    required
                                    value={emailPassword}
                                    onChange={(e) => setEmailPassword(e.target.value)}
                                    className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-gray-800 placeholder-gray-400 focus:bg-white focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                                    placeholder="Enter your current password"
                                    disabled={emailLoading || emailSuccess}
                                />
                            </div>

                            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-xl">
                                <p className="text-yellow-800 text-sm font-bold flex items-start gap-2">
                                    <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                                    <span>Changing your email will log you out of all sessions. You'll need to log in again with your new email.</span>
                                </p>
                            </div>

                            <button
                                type="submit"
                                disabled={emailLoading || emailSuccess || !newEmail || !emailPassword}
                                className="w-full py-5 bg-primary text-white rounded-2xl font-black shadow-lg shadow-primary/20 hover:bg-primary-hover active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {emailLoading ? 'Updating Email...' : emailSuccess ? 'Email Updated!' : 'Update Email Address'}
                            </button>
                        </form>
                    </motion.div>

                    {/* Change Password Section */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="glass-card p-8 rounded-3xl border border-gray-100 shadow-lg"
                    >
                        <div className="flex items-center gap-3 mb-6">
                            <Lock className="w-5 h-5 text-gray-400" />
                            <h2 className="text-xl font-black text-gray-900">Change Password</h2>
                        </div>

                        <AnimatePresence>
                            {passwordSuccess && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="mb-6 p-4 bg-green-50 text-green-700 rounded-xl border border-green-200 flex items-start gap-3"
                                >
                                    <Check className="w-5 h-5 flex-shrink-0 mt-0.5" />
                                    <div>
                                        <p className="font-bold">{passwordSuccess}</p>
                                        <p className="text-sm mt-1">Logging out in 3 seconds...</p>
                                    </div>
                                </motion.div>
                            )}

                            {passwordError && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="mb-6 p-4 bg-red-50 text-red-700 rounded-xl border border-red-200 flex items-start gap-3"
                                >
                                    <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                                    <p className="font-bold">{passwordError}</p>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <form onSubmit={handlePasswordChange} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">
                                    Current Password *
                                </label>
                                <input
                                    type="password"
                                    required
                                    value={currentPassword}
                                    onChange={(e) => setCurrentPassword(e.target.value)}
                                    className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-gray-800 placeholder-gray-400 focus:bg-white focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                                    placeholder="Enter your current password"
                                    disabled={passwordLoading || passwordSuccess}
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">
                                        New Password *
                                    </label>
                                    <input
                                        type="password"
                                        required
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-gray-800 placeholder-gray-400 focus:bg-white focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                                        placeholder="Min 8 characters"
                                        disabled={passwordLoading || passwordSuccess}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">
                                        Confirm New Password *
                                    </label>
                                    <input
                                        type="password"
                                        required
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-gray-800 placeholder-gray-400 focus:bg-white focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                                        placeholder="Re-enter new password"
                                        disabled={passwordLoading || passwordSuccess}
                                    />
                                </div>
                            </div>

                            {/* Password Strength Indicator */}
                            {newPassword && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    className="p-4 bg-gray-50 rounded-xl space-y-2"
                                >
                                    <p className="text-xs font-black text-gray-400 uppercase tracking-widest">Password Requirements</p>
                                    <div className="grid grid-cols-2 gap-2">
                                        <PasswordCheck label="8+ characters" met={passwordChecks.length} />
                                        <PasswordCheck label="Uppercase letter" met={passwordChecks.uppercase} />
                                        <PasswordCheck label="Lowercase letter" met={passwordChecks.lowercase} />
                                        <PasswordCheck label="Number" met={passwordChecks.number} />
                                        <PasswordCheck label="Special character" met={passwordChecks.special} />
                                    </div>
                                </motion.div>
                            )}

                            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-xl">
                                <p className="text-yellow-800 text-sm font-bold flex items-start gap-2">
                                    <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                                    <span>Changing your password will log you out of all sessions. You'll need to log in again with your new password.</span>
                                </p>
                            </div>

                            <button
                                type="submit"
                                disabled={passwordLoading || passwordSuccess || !currentPassword || !newPassword || !confirmPassword || !isPasswordStrong}
                                className="w-full py-5 bg-gray-900 text-white rounded-2xl font-black shadow-lg shadow-gray-900/20 hover:bg-black active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {passwordLoading ? 'Updating Password...' : passwordSuccess ? 'Password Updated!' : 'Update Password'}
                            </button>
                        </form>
                    </motion.div>
                </div>
            </div>
        </DashboardLayout>
    );
};

// Password Check Component
const PasswordCheck = ({ label, met }) => (
    <div className="flex items-center gap-2 text-sm">
        {met ? (
            <Check className="w-4 h-4 text-green-600" />
        ) : (
            <X className="w-4 h-4 text-gray-300" />
        )}
        <span className={`font-medium ${met ? 'text-green-700' : 'text-gray-400'}`}>
            {label}
        </span>
    </div>
);

export default AdminSecuritySettings;
