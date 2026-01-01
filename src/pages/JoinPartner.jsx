import React, { useState } from 'react';
import api from '../services/api';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';

const JoinPartner = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone_number: '',
        nic: '',
        location: '',
        theatre_name: '',
        screens_count: 1,
        seat_info: ''
    });
    const [status, setStatus] = useState({ type: '', message: '' });
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setStatus({ type: '', message: '' });

        try {
            await api.post('/theatre-owner-request', formData);
            setStatus({ type: 'success', message: 'Request submitted successfully! We will contact you soon.' });
            // Clear form
            setFormData({
                name: '', email: '', phone_number: '', nic: '',
                location: '', theatre_name: '', screens_count: 1, seat_info: ''
            });
            setTimeout(() => navigate('/'), 3000);
        } catch (error) {
            setStatus({ type: 'error', message: error.response?.data?.message || 'Failed to submit request.' });
        }
        setLoading(false);
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            <Navbar />

            <div className="flex-1 flex items-center justify-center p-6 pt-32">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="max-w-4xl w-full glass-card rounded-3xl p-10 shadow-xl relative overflow-hidden"
                >
                    {/* Decorative Background Blob */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>

                    <div className="relative z-10 text-center mb-10">
                        <h1 className="text-4xl font-bold text-gray-900 mb-2">Partner with Us</h1>
                        <p className="text-gray-500">Join the largest cinema network. Manage screens, sell tickets, and grow.</p>
                    </div>

                    {status.message && (
                        <motion.div
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                            className={`p-4 rounded-xl mb-8 font-medium text-center ${status.type === 'success' ? 'bg-green-50 text-green-600 border border-green-200' : 'bg-red-50 text-red-600 border border-red-200'}`}
                        >
                            {status.message}
                        </motion.div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-8 relative z-10">
                        {/* Section 1: Owner Details */}
                        <div>
                            <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                                <span className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm">1</span>
                                Owner Details
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">Full Name</label>
                                    <input
                                        name="name" type="text" required placeholder="John Doe"
                                        className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                                        value={formData.name} onChange={handleChange}
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">NIC Number</label>
                                    <input
                                        name="nic" type="text" required placeholder="123456789V"
                                        className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                                        value={formData.nic} onChange={handleChange}
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">Email</label>
                                    <input
                                        name="email" type="email" required placeholder="john@example.com"
                                        className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                                        value={formData.email} onChange={handleChange}
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">Mobile Number</label>
                                    <input
                                        name="phone_number" type="tel" required placeholder="+94 77 123 4567"
                                        className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                                        value={formData.phone_number} onChange={handleChange}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Section 2: Theatre Details */}
                        <div>
                            <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                                <span className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm">2</span>
                                Theatre Details
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="col-span-1 md:col-span-2 space-y-1">
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">Theatre Name</label>
                                    <input
                                        name="theatre_name" type="text" required placeholder="Grand Cinema Plex"
                                        className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                                        value={formData.theatre_name} onChange={handleChange}
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">Location / City</label>
                                    <input
                                        name="location" type="text" required placeholder="Colombo 03"
                                        className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                                        value={formData.location} onChange={handleChange}
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">Number of Screens</label>
                                    <input
                                        name="screens_count" type="number" min="1" required
                                        className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                                        value={formData.screens_count} onChange={handleChange}
                                    />
                                </div>
                                <div className="col-span-1 md:col-span-2 space-y-1">
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">Initial Seating Info (Optional)</label>
                                    <textarea
                                        name="seat_info" rows="3" placeholder="e.g. 200 seats, balcony available, 4K projector..."
                                        className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                                        value={formData.seat_info} onChange={handleChange}
                                    ></textarea>
                                </div>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-4 mt-4 btn-primary rounded-xl font-bold text-lg shadow-lg shadow-primary/30 hover:shadow-primary/50 disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                            {loading ? 'Submitting Application...' : 'Submit Partnership Request'}
                        </button>
                    </form>
                </motion.div>
            </div>
        </div>
    );
};

export default JoinPartner;
