import React, { useState } from 'react';
import api from '../../services/api';
import { Building, User, Mail, Phone, Lock, Upload, CheckCircle } from 'lucide-react';

const AdminTheatreCreation = () => {
    const [formData, setFormData] = useState({
        theatre_name: '',
        location: '',
        number_of_screens: '',
        owner_name: '',
        email: '',
        mobile_number: '',
        owner_password: '',
        bookingFee: '100.00'
    });
    const [image, setImage] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (file.size > 5 * 1024 * 1024) {
                setError('Image size must be less than 5MB');
                return;
            }
            setImage(file);
            setImagePreview(URL.createObjectURL(file));
            setError('');
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess(false);

        try {
            const data = new FormData();
            Object.keys(formData).forEach(key => data.append(key, formData[key]));
            if (image) {
                data.append('image', image);
            }

            // Explicitly map admin_password to 'password' for verifyPassword middleware
            data.append('password', formData.admin_password);

            await api.post('/theatres/manual-create', data, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            setSuccess(true);
            setFormData({
                theatre_name: '',
                location: '',
                number_of_screens: '',
                owner_name: '',
                email: '',
                mobile_number: '',
                owner_password: '',
                bookingFee: '100.00'
            });
            setImage(null);
            setImagePreview(null);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to create theatre');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-8 max-w-4xl mx-auto">
            <header className="mb-10">
                <h1 className="text-3xl font-black text-gray-900 mb-2">Add New Theatre</h1>
                <p className="text-gray-500">Manually onboard a theatre and its owner.</p>
            </header>

            {success && (
                <div className="mb-8 p-6 bg-green-50 rounded-2xl border border-green-100 flex items-center gap-4">
                    <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-xl">✓</div>
                    <div>
                        <h3 className="text-lg font-bold text-green-900">Theatre Created Successfully!</h3>
                        <p className="text-green-700">Owner account created and credentials emailed.</p>
                    </div>
                </div>
            )}

            <form onSubmit={handleSubmit} className="bg-white p-8 rounded-[32px] shadow-sm border border-gray-100 space-y-8">
                {/* Theatre Details */}
                <div className="space-y-6">
                    <h3 className="text-sm font-black text-gray-400 uppercase tracking-wider flex items-center gap-2">
                        <Building size={16} /> Theatre Details
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-gray-500 ml-1">Theatre Name</label>
                            <input
                                type="text"
                                required
                                className="w-full px-5 py-3 bg-gray-50 rounded-xl border-none font-semibold focus:ring-2 focus:ring-primary/20"
                                placeholder="e.g. Cinema Central"
                                value={formData.theatre_name}
                                onChange={handleChange}
                                name="theatre_name"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-gray-500 ml-1">No. of Screens</label>
                            <input
                                type="number"
                                min="1"
                                required
                                className="w-full px-5 py-3 bg-gray-50 rounded-xl border-none font-semibold focus:ring-2 focus:ring-primary/20"
                                value={formData.number_of_screens}
                                onChange={handleChange}
                                name="number_of_screens"
                            />
                        </div>
                        <div className="md:col-span-2 space-y-2">
                            <label className="text-xs font-bold text-gray-500 ml-1">Location / Address</label>
                            <input
                                type="text"
                                required
                                className="w-full px-5 py-3 bg-gray-50 rounded-xl border-none font-semibold focus:ring-2 focus:ring-primary/20"
                                placeholder="Full address"
                                value={formData.location}
                                onChange={handleChange}
                                name="location"
                            />
                        </div>
                    </div>
                </div>

                <hr className="border-gray-100" />

                {/* Booking & Fees */}
                <div className="space-y-6">
                    <h3 className="text-sm font-black text-gray-400 uppercase tracking-wider flex items-center gap-2">
                        <Building size={16} /> Booking & Fees
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-gray-500 ml-1">Default Booking Fee (per seat)</label>
                            <div className="relative">
                                <span className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 font-bold leading-none mt-[1px]">Rs</span>
                                <input
                                    type="number"
                                    step="0.01"
                                    required
                                    className="w-full pl-12 pr-5 py-3 bg-gray-50 rounded-xl border-none font-semibold focus:ring-2 focus:ring-primary/20"
                                    placeholder="100.00"
                                    value={formData.bookingFee}
                                    onChange={handleChange}
                                    name="bookingFee"
                                />
                            </div>
                            <p className="text-[10px] text-gray-400 ml-1 italic font-medium">This fee will be applied to all screens by default.</p>
                        </div>
                    </div>
                </div>

                <hr className="border-gray-100" />

                {/* Owner Details */}
                <div className="space-y-6">
                    <h3 className="text-sm font-black text-gray-400 uppercase tracking-wider flex items-center gap-2">
                        <User size={16} /> Owner Details
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-gray-500 ml-1">Full Name</label>
                            <input
                                type="text"
                                required
                                className="w-full px-5 py-3 bg-gray-50 rounded-xl border-none font-semibold focus:ring-2 focus:ring-primary/20"
                                placeholder="Owner Name"
                                value={formData.owner_name}
                                onChange={handleChange}
                                name="owner_name"
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Owner Email</label>
                            <input type="email" name="email" placeholder="owner@theatre.com" required className="w-full p-4 bg-gray-50 border border-transparent rounded-2xl outline-none focus:bg-white focus:ring-2 focus:ring-primary/20 transition-all font-medium" value={formData.email} onChange={handleChange} />
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Initial Owner Password</label>
                            <input type="password" name="owner_password" placeholder="Secure Password" required className="w-full p-4 bg-gray-50 border border-transparent rounded-2xl outline-none focus:bg-white focus:ring-2 focus:ring-primary/20 transition-all font-medium" value={formData.owner_password} onChange={handleChange} />
                            <p className="text-[10px] text-gray-400 ml-1">This password will be emailed to the owner.</p>
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Mobile Number</label>
                            <input
                                type="tel"
                                required
                                className="w-full px-5 py-3 bg-gray-50 rounded-xl border-none font-semibold focus:ring-2 focus:ring-primary/20"
                                placeholder="+94 7X XXX XXXX"
                                value={formData.mobile_number}
                                onChange={e => setFormData({ ...formData, mobile_number: e.target.value })}
                            />
                        </div>
                    </div>
                </div>

                <hr className="border-gray-100" />

                {/* Image Upload */}
                <div className="space-y-6">
                    <h3 className="text-sm font-black text-gray-400 uppercase tracking-wider flex items-center gap-2">
                        <Upload size={16} /> Main Theatre Image
                    </h3>
                    <div className="flex items-start gap-6">
                        <label className="relative w-40 h-40 flex items-center justify-center bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200 cursor-pointer hover:bg-gray-100 transition-colors overflow-hidden">
                            {imagePreview ? (
                                <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                            ) : (
                                <div className="text-center p-4">
                                    <span className="text-2xl block mb-1">📷</span>
                                    <span className="text-[10px] font-bold text-gray-400 uppercase">Upload</span>
                                </div>
                            )}
                            <input type="file" className="hidden" accept="image/*" onChange={handleImageChange} required />
                        </label>
                        <div className="flex-1 text-sm text-gray-500 pt-2">
                            <p className="font-medium text-gray-900 mb-1">Upload a high-quality cover image.</p>
                            <p className="text-xs">Max size 5MB. JPG, PNG, or WEBP.</p>
                        </div>
                    </div>
                </div>

                <hr className="border-gray-100" />

                {/* Admin Confirmation */}
                <div className="p-6 bg-yellow-50 rounded-2xl border border-yellow-100 space-y-4">
                    <h4 className="font-bold text-yellow-900 flex items-center gap-2">
                        <Lock size={16} /> Security Check
                    </h4>
                    <div>
                        <label className="text-xs font-bold text-yellow-800 uppercase tracking-wider mb-2 block">Admin Password</label>
                        <div className="relative">
                            <input
                                type="password"
                                required
                                placeholder="Enter your password to confirm creation"
                                className="w-full px-5 py-3 bg-white border border-yellow-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-400/50"
                                value={formData.admin_password}
                                onChange={e => setFormData({ ...formData, admin_password: e.target.value })}
                            />
                        </div>
                    </div>
                </div>

                {error && (
                    <div className="p-4 bg-red-50 text-red-600 rounded-xl text-sm font-bold text-center">
                        {error}
                    </div>
                )}

                <div className="flex justify-end">
                    <button
                        type="submit"
                        disabled={loading}
                        className="px-10 py-4 bg-primary hover:bg-primary-hover text-white font-black rounded-xl shadow-lg shadow-primary/20 disabled:opacity-50 transition-all"
                    >
                        {loading ? 'Creating...' : 'Create Theatre'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default AdminTheatreCreation;
