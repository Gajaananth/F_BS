import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../services/api';
import { AlertTriangle, Lock, CheckCircle, Image as ImageIcon } from 'lucide-react';
import { getImageUrl } from '../../utils/imageUtils';

const PartnerApprovalModal = ({ isOpen, onClose, request, onSuccess }) => {
    const [step, setStep] = useState(1);
    const [theatreData, setTheatreData] = useState({
        name: request.theatre_name,
        location: request.address,
        owner_name: request.owner_name,
        email: request.email,
        mobile: request.mobile_number
    });
    const [featuredImage, setFeaturedImage] = useState(null);
    const [password, setPassword] = useState(''); // Admin's password for confirmation
    const [initialPassword, setInitialPassword] = useState(''); // New Owner's password
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleConfirm = async () => {
        setLoading(true);
        setError('');

        try {
            // 1. Set Featured Image
            if (featuredImage) {
                await api.patch(`/theatre-owner-request/${request.id}/featured-image`, {
                    imagePath: featuredImage
                });
            }

            // 2. Approve Request
            await api.patch(`/theatre-owner-request/${request.id}/approve`, {
                password: password,
                initialPassword: initialPassword
            });

            onSuccess();
            onClose();
        } catch (err) {
            setError(err.response?.data?.message || 'Approval failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                    />

                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className="relative bg-white w-full max-w-2xl rounded-[32px] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
                        onClick={e => e.stopPropagation()}
                    >
                        <div className="p-8 border-b border-gray-100 flex justify-between items-center">
                            <div>
                                <h2 className="text-2xl font-black text-gray-900">Approve Partnership</h2>
                                <p className="text-sm text-gray-500 font-medium">Review details before creating account.</p>
                            </div>
                            <button onClick={onClose} className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 hover:text-gray-900 transition-colors">×</button>
                        </div>

                        <div className="overflow-y-auto p-8 space-y-8">
                            {/* Step 1: Verify Details */}
                            <div className="space-y-4">
                                <h3 className="text-sm font-black text-gray-400 uppercase tracking-wider flex items-center gap-2">
                                    <span className="w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center text-xs">1</span>
                                    Verify Details
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                        <label className="text-xs font-bold text-gray-500">Theatre Name</label>
                                        <input type="text" readOnly value={theatreData.name} className="w-full px-4 py-3 bg-gray-50 rounded-xl border-none font-semibold text-gray-700 focus:ring-0" />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-xs font-bold text-gray-500">Owner Name</label>
                                        <input type="text" readOnly value={theatreData.owner_name} className="w-full px-4 py-3 bg-gray-50 rounded-xl border-none font-semibold text-gray-700 focus:ring-0" />
                                    </div>
                                    <div className="space-y-1 md:col-span-2">
                                        <label className="text-xs font-bold text-gray-500">Location</label>
                                        <input type="text" readOnly value={theatreData.location} className="w-full px-4 py-3 bg-gray-50 rounded-xl border-none font-semibold text-gray-700 focus:ring-0" />
                                    </div>
                                </div>
                            </div>

                            {/* Step 2: Select Featured Image */}
                            <div className="space-y-4">
                                <h3 className="text-sm font-black text-gray-400 uppercase tracking-wider flex items-center gap-2">
                                    <span className="w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center text-xs">2</span>
                                    Select Featured Image
                                </h3>
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                                    {request.images.map((img, idx) => (
                                        <div
                                            key={idx}
                                            onClick={() => setFeaturedImage(img.path)}
                                            className={`relative aspect-[4/3] rounded-xl overflow-hidden cursor-pointer border-4 transition-all ${featuredImage === img.path ? 'border-primary ring-2 ring-primary/30' : 'border-transparent hover:border-gray-200'}`}
                                        >
                                            <img
                                                src={getImageUrl(img.path, 'request', request.id)}
                                                alt={img.type}
                                                className="w-full h-full object-cover"
                                            />
                                            {featuredImage === img.path && (
                                                <div className="absolute inset-0 bg-primary/20 flex items-center justify-center">
                                                    <div className="w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center shadow-lg">
                                                        <CheckCircle size={16} />
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                                {!featuredImage && <p className="text-xs text-red-500 font-bold">* Please select one image as the main display image.</p>}
                            </div>

                            {/* Step 3: Confirmation */}
                            <div className="p-6 bg-yellow-50 rounded-2xl border border-yellow-100 space-y-4">
                                <div className="flex items-start gap-4">
                                    <div className="w-10 h-10 bg-yellow-100 text-yellow-600 rounded-full flex items-center justify-center shrink-0">
                                        <AlertTriangle size={20} />
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-yellow-900">Final Confirmation</h4>
                                        <p className="text-sm text-yellow-800 mt-1">This action will automatically:</p>
                                        <ul className="list-disc list-inside text-sm text-yellow-800 mt-2 space-y-1">
                                            <li>Create a new Theatre Owner account</li>
                                            <li>Create a new Theatre entity</li>
                                            <li>Send login credentials to <strong>{request.email}</strong></li>
                                        </ul>
                                    </div>
                                </div>

                                <div className="space-y-4 pt-4 border-t border-yellow-200">
                                    <div>
                                        <label className="text-xs font-bold text-gray-600 uppercase tracking-widest ml-1 mb-2 block">Set Initial Owner Password</label>
                                        <input
                                            type="password"
                                            placeholder="Create a secure password for the owner"
                                            className="w-full px-5 py-3 bg-white border border-yellow-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-400/50 font-bold text-gray-900"
                                            value={initialPassword}
                                            onChange={(e) => setInitialPassword(e.target.value)}
                                        />
                                        <p className="text-[10px] text-gray-400 mt-1 ml-1">This password will be emailed to the owner.</p>
                                    </div>

                                    <div>
                                        <label className="text-xs font-bold text-yellow-800 uppercase tracking-widest mb-2 block flex items-center gap-1">
                                            <Lock size={12} /> Admin Confirmation
                                        </label>
                                        <input
                                            type="password"
                                            placeholder="Enter YOUR admin password"
                                            className="w-full px-5 py-3 bg-white border border-yellow-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-400/50"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                        />
                                    </div>
                                </div>
                            </div>

                            {error && (
                                <div className="p-4 bg-red-50 text-red-600 rounded-xl text-sm font-bold text-center">
                                    {error}
                                </div>
                            )}
                        </div>

                        <div className="p-8 border-t border-gray-100 bg-gray-50 flex justify-end gap-4">
                            <button
                                onClick={onClose}
                                className="px-6 py-3 font-bold text-gray-500 hover:text-gray-700"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleConfirm}
                                disabled={loading || !featuredImage || !password || !initialPassword}
                                className="px-8 py-3 bg-primary hover:bg-primary-hover text-white font-black rounded-xl shadow-lg shadow-primary/20 disabled:opacity-50 disabled:shadow-none transition-all flex items-center gap-2"
                            >
                                {loading ? 'Approving...' : 'Confirm & Create Theatre'}
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default PartnerApprovalModal;
