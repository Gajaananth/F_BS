import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import { getImageUrl } from '../utils/imageUtils';

const PartnerRequestForm = ({ isOpen, onClose }) => {
    const [formData, setFormData] = useState({
        owner_name: '',
        theatre_name: '',
        address: '',
        number_of_screens: 1,
        mobile_number: '',
        phone_number: '',
        email: '',
        notes: ''
    });

    const [images, setImages] = useState([]);
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');

    const IMAGE_TYPES = [
        'Theatre Front / Exterior',
        'Lobby / Waiting Area',
        'Ticket Counter',
        'Screening Hall',
        'Seating Area',
        'Projection Room',
        'Other'
    ];

    const handleFiles = (files) => {
        const validFiles = [];
        const maxFiles = 10;
        if (images.length + files.length > maxFiles) {
            setError(`Maximum ${maxFiles} images allowed`);
            return;
        }

        Array.from(files).forEach(file => {
            if (!['image/jpeg', 'image/png', 'image/jpg', 'image/webp'].includes(file.type)) {
                setError('Only JPG, PNG and WEBP formats are allowed');
                return;
            }
            if (file.size > 10 * 1024 * 1024) {
                setError('File size must be less than 10MB');
                return;
            }
            validFiles.push({
                file,
                preview: URL.createObjectURL(file),
                type: '', // No default - must be selected
                customType: '',
                error: false
            });
        });

        if (validFiles.length > 0) {
            setImages(prev => [...prev, ...validFiles]);
            setError('');
        }
    };

    const removeImage = (index) => {
        setImages(prev => prev.filter((_, i) => i !== index));
    };

    const updateImageType = (index, type) => {
        setImages(prev => prev.map((img, i) => i === index ? { ...img, type, customType: type === 'Other' ? img.customType : '', error: false } : img));
    };

    const updateCustomType = (index, customType) => {
        setImages(prev => prev.map((img, i) => i === index ? { ...img, customType, error: false } : img));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (images.length < 2) {
            setError('Please upload at least 2 images of your theatre');
            return;
        }

        // Validate that all images have types
        let hasErrors = false;
        const validatedImages = images.map(img => {
            const isInvalidType = !img.type;
            const isInvalidOther = img.type === 'Other' && !img.customType.trim();

            if (isInvalidType || isInvalidOther) {
                hasErrors = true;
                return { ...img, error: true };
            }
            return { ...img, error: false };
        });

        if (hasErrors) {
            setImages(validatedImages);
            setError('Please select a location for every uploaded photo.');
            return;
        }

        setLoading(true);
        setError('');

        try {
            const data = new FormData();
            Object.keys(formData).forEach(key => data.append(key, formData[key]));
            images.forEach((img) => {
                data.append('images', img.file);
                const finalType = img.type === 'Other' ? `Other: ${img.customType}` : img.type;
                data.append('imageTypes', finalType);
            });

            await api.post('/theatre-owner-request', data, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setSuccess(true);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to submit request');
        } finally {
            setLoading(false);
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] overflow-y-auto">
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
                        className="relative w-full max-w-4xl mx-auto mt-0 sm:mt-10 mb-10 bg-white shadow-2xl rounded-b-[40px] sm:rounded-[40px] overflow-hidden"
                    >
                        <div className="p-8 md:p-12">
                            <button
                                onClick={onClose}
                                className="absolute top-6 right-6 w-10 h-10 flex items-center justify-center rounded-full bg-gray-50 text-gray-400 hover:text-gray-900 transition-colors"
                            >
                                <span className="text-2xl">×</span>
                            </button>

                            {!success ? (
                                <>
                                    <div className="mb-10 text-center">
                                        <span className="text-primary font-black uppercase tracking-[0.3em] text-xs mb-3 block">Partnership</span>
                                        <h3 className="text-3xl font-black text-gray-900 mb-2">Partner With Us 🤝</h3>
                                        <p className="text-gray-500 font-medium">Join Sri Lanka's premium movie ticketing network.</p>
                                    </div>

                                    <form onSubmit={handleSubmit} className="space-y-8">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div className="space-y-2">
                                                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Owner Name</label>
                                                <input
                                                    type="text"
                                                    required
                                                    className="w-full px-5 py-4 bg-gray-50 border-none rounded-2xl outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium"
                                                    placeholder="Enter full name"
                                                    value={formData.owner_name}
                                                    onChange={e => setFormData({ ...formData, owner_name: e.target.value })}
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Email Address</label>
                                                <input
                                                    type="email"
                                                    required
                                                    className="w-full px-5 py-4 bg-gray-50 border-none rounded-2xl outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium"
                                                    placeholder="owner@theatre.com"
                                                    value={formData.email}
                                                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                                                />
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div className="space-y-2">
                                                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Theatre Name</label>
                                                <input
                                                    type="text"
                                                    required
                                                    className="w-full px-5 py-4 bg-gray-50 border-none rounded-2xl outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium"
                                                    placeholder="e.g. Cinema Central"
                                                    value={formData.theatre_name}
                                                    onChange={e => setFormData({ ...formData, theatre_name: e.target.value })}
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">No. of Screens</label>
                                                <input
                                                    type="number"
                                                    min="1"
                                                    required
                                                    className="w-full px-5 py-4 bg-gray-50 border-none rounded-2xl outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium"
                                                    value={formData.number_of_screens}
                                                    onChange={e => setFormData({ ...formData, number_of_screens: parseInt(e.target.value) })}
                                                />
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Address</label>
                                            <textarea
                                                required
                                                rows="2"
                                                className="w-full px-5 py-4 bg-gray-50 border-none rounded-2xl outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium resize-none"
                                                placeholder="Full address of your theatre"
                                                value={formData.address}
                                                onChange={e => setFormData({ ...formData, address: e.target.value })}
                                            />
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div className="space-y-2">
                                                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Mobile Number</label>
                                                <input
                                                    type="tel"
                                                    required
                                                    className="w-full px-5 py-4 bg-gray-50 border-none rounded-2xl outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium"
                                                    placeholder="+94 7X XXX XXXX"
                                                    value={formData.mobile_number}
                                                    onChange={e => setFormData({ ...formData, mobile_number: e.target.value })}
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Phone (Optional)</label>
                                                <input
                                                    type="tel"
                                                    className="w-full px-5 py-4 bg-gray-50 border-none rounded-2xl outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium"
                                                    placeholder="Landline"
                                                    value={formData.phone_number}
                                                    onChange={e => setFormData({ ...formData, phone_number: e.target.value })}
                                                />
                                            </div>
                                        </div>

                                        <div className="space-y-4">
                                            <div className="flex justify-between items-center">
                                                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">
                                                    Theatre Photos <span className="text-primary normal-case ml-2">(Min 2, Max 10)</span>
                                                </label>
                                            </div>

                                            <div className="space-y-4">
                                                {images.map((img, idx) => (
                                                    <div key={idx} className="bg-gray-50 p-4 rounded-[32px] border border-gray-100 flex flex-col sm:flex-row gap-6 items-start sm:items-center">
                                                        <div className="relative group shrink-0">
                                                            <img src={img.preview} alt="Preview" className="w-32 h-32 rounded-3xl object-cover bg-white shadow-sm" />
                                                            <button
                                                                type="button"
                                                                onClick={() => removeImage(idx)}
                                                                className="absolute -top-2 -right-2 w-8 h-8 bg-white text-red-500 rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform"
                                                            >
                                                                ×
                                                            </button>
                                                        </div>

                                                        <div className="flex-1 w-full space-y-3">
                                                            <div>
                                                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2 ml-1">
                                                                    Select where this photo was taken
                                                                </label>
                                                                <select
                                                                    value={img.type}
                                                                    onChange={(e) => updateImageType(idx, e.target.value)}
                                                                    className={`w-full px-5 py-3 bg-white border ${img.error && !img.type ? 'border-red-500 ring-4 ring-red-500/10' : 'border-gray-100'} rounded-2xl outline-none focus:ring-4 focus:ring-primary/10 transition-all font-bold text-sm`}
                                                                >
                                                                    <option value="" disabled>-- Select Location --</option>
                                                                    {IMAGE_TYPES.map(type => (
                                                                        <option key={type} value={type}>{type}</option>
                                                                    ))}
                                                                </select>
                                                            </div>

                                                            {img.type === 'Other' && (
                                                                <motion.input
                                                                    initial={{ opacity: 0, y: -10 }}
                                                                    animate={{ opacity: 1, y: 0 }}
                                                                    type="text"
                                                                    placeholder="Specify location..."
                                                                    className={`w-full px-5 py-3 bg-white border ${img.error && !img.customType.trim() ? 'border-red-500 ring-4 ring-red-500/10' : 'border-gray-100'} rounded-2xl outline-none focus:ring-4 focus:ring-primary/10 transition-all font-bold text-sm`}
                                                                    value={img.customType}
                                                                    onChange={(e) => updateCustomType(idx, e.target.value)}
                                                                    required
                                                                />
                                                            )}

                                                            {img.error && (
                                                                <p className="text-[10px] text-red-500 font-black uppercase tracking-wider ml-1">Action Required: Tag this photo</p>
                                                            )}
                                                        </div>
                                                    </div>
                                                ))}

                                                {images.length < 10 && (
                                                    <label className="w-full py-8 rounded-[32px] border-2 border-dashed border-gray-200 flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 hover:border-primary/30 transition-all group">
                                                        <span className="text-4xl mb-2 group-hover:scale-110 transition-transform">📸</span>
                                                        <span className="text-xs font-black text-gray-400 uppercase tracking-widest">Add More Photos ({images.length}/10)</span>
                                                        <input
                                                            type="file"
                                                            className="hidden"
                                                            multiple
                                                            accept="image/*"
                                                            onChange={(e) => handleFiles(e.target.files)}
                                                        />
                                                    </label>
                                                )}
                                            </div>
                                        </div>

                                        {error && (
                                            <div className="p-4 bg-red-50 text-red-600 rounded-2xl text-sm font-bold text-center border border-red-100">
                                                {error}
                                            </div>
                                        )}

                                        <div className="flex flex-col sm:flex-row gap-4">
                                            <button
                                                type="submit"
                                                disabled={loading}
                                                className="flex-1 px-8 py-4 bg-primary hover:bg-primary-hover text-white rounded-2xl font-black shadow-xl shadow-primary/20 transition-all disabled:opacity-50"
                                            >
                                                {loading ? 'Processing...' : 'Submit Partnership Request'}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={onClose}
                                                className="px-8 py-4 text-gray-400 hover:text-gray-600 font-bold transition-colors"
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    </form>
                                </>
                            ) : (
                                <div className="text-center py-10">
                                    <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6 text-4xl">✓</div>
                                    <h3 className="text-2xl font-black text-gray-900 mb-2">Request Received!</h3>
                                    <p className="text-gray-500 font-medium mb-8 max-w-sm mx-auto">
                                        We've received your request. Our team will review it and get back to you via email shortly.
                                    </p>
                                    <button
                                        onClick={onClose}
                                        className="btn-primary px-10 py-4 rounded-2xl font-bold"
                                    >
                                        Close Window
                                    </button>
                                </div>
                            )}
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default PartnerRequestForm;
