import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import api from '../services/api';
import { getImageUrl } from '../utils/imageUtils';

const JoinPartner = () => {
    const navigate = useNavigate();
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

    // Image Upload State
    const [images, setImages] = useState([]);
    const [dragActive, setDragActive] = useState(false);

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

    // Handle Drag Events
    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    // Handle Drop
    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFiles(e.dataTransfer.files);
        }
    };

    // Handle File Input
    const handleFileInput = (e) => {
        if (e.target.files && e.target.files[0]) {
            handleFiles(e.target.files);
        }
    };

    // Process Files
    const handleFiles = (files) => {
        const validFiles = [];
        const maxFiles = 10;
        const currentCount = images.length;

        if (currentCount + files.length > maxFiles) {
            setError(`Maximum ${maxFiles} images allowed`);
            return;
        }

        Array.from(files).forEach(file => {
            // Validate Type
            // Validate Type
            if (!['image/jpeg', 'image/png', 'image/jpg', 'image/webp'].includes(file.type)) {
                setError('Only JPG, PNG and WEBP formats are allowed');
                return;
            }
            // Validate Size (10MB)
            if (file.size > 10 * 1024 * 1024) {
                setError('File size must be less than 10MB');
                return;
            }

            validFiles.push({
                file,
                preview: URL.createObjectURL(file),
                type: '', // No default - must be selected
                customType: '',
                error: false // Per-image error state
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

        // Validation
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
        <div className="min-h-screen bg-gray-50 flex flex-col">
            <Navbar />

            <div className="flex-1 flex items-center justify-center p-6 pt-32 pb-20">
                <motion.div
                    initial={{ opacity: 0, y: -100 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ type: "spring", damping: 25, stiffness: 200 }}
                    className="max-w-4xl w-full glass-card rounded-3xl p-8 md:p-12 shadow-xl relative overflow-hidden"
                >
                    <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>

                    <AnimatePresence mode='wait'>
                        {!success ? (
                            <motion.div
                                key="form"
                                initial={{ opacity: 1 }}
                                exit={{ opacity: 0, x: -20 }}
                            >
                                <div className="mb-8">
                                    <h3 className="text-3xl font-extrabold text-gray-900 mb-2">Partner With Us 🤝</h3>
                                    <p className="text-gray-500 font-medium">Register your theatre to start selling tickets online.</p>
                                </div>

                                <form onSubmit={handleSubmit} className="space-y-8">
                                    {/* Personal & Theatre Details */}
                                    <div className="space-y-6">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div className="space-y-2">
                                                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Owner Name</label>
                                                <input
                                                    type="text"
                                                    required
                                                    className="w-full px-4 py-4 bg-white/50 border border-gray-100 rounded-2xl outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium"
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
                                                    className="w-full px-4 py-4 bg-white/50 border border-gray-100 rounded-2xl outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium"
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
                                                    className="w-full px-4 py-4 bg-white/50 border border-gray-100 rounded-2xl outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium"
                                                    placeholder="e.g. Cinema Central"
                                                    value={formData.theatre_name}
                                                    onChange={e => setFormData({ ...formData, theatre_name: e.target.value })}
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Number of Screens</label>
                                                <input
                                                    type="number"
                                                    min="1"
                                                    required
                                                    className="w-full px-4 py-4 bg-white/50 border border-gray-100 rounded-2xl outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium"
                                                    value={formData.number_of_screens}
                                                    onChange={e => setFormData({ ...formData, number_of_screens: parseInt(e.target.value) })}
                                                />
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Theatre Address</label>
                                            <textarea
                                                required
                                                rows="2"
                                                className="w-full px-4 py-4 bg-white/50 border border-gray-100 rounded-2xl outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium resize-none"
                                                placeholder="Full address of your theatre"
                                                value={formData.address}
                                                onChange={e => setFormData({ ...formData, address: e.target.value })}
                                            ></textarea>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div className="space-y-2">
                                                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Mobile Number</label>
                                                <input
                                                    type="tel"
                                                    required
                                                    className="w-full px-4 py-4 bg-white/50 border border-gray-100 rounded-2xl outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium"
                                                    placeholder="+94 7X XXX XXXX"
                                                    value={formData.mobile_number}
                                                    onChange={e => setFormData({ ...formData, mobile_number: e.target.value })}
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Phone Number (Optional)</label>
                                                <input
                                                    type="tel"
                                                    className="w-full px-4 py-4 bg-white/50 border border-gray-100 rounded-2xl outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium"
                                                    placeholder="Landline number"
                                                    value={formData.phone_number}
                                                    onChange={e => setFormData({ ...formData, phone_number: e.target.value })}
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Image Upload Section */}
                                    <div className="space-y-4">
                                        <div className="flex justify-between items-center">
                                            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">
                                                Theatre Photos <span className="text-primary normal-case ml-2">(Min 2, Max 10)</span>
                                            </label>
                                            <span className="text-xs font-medium text-gray-400">{images.length}/10 uploaded</span>
                                        </div>

                                        {/* Drag & Drop Zone */}
                                        <div
                                            className={`relative border-2 border-dashed rounded-3xl p-8 text-center transition-all ${dragActive ? 'bg-primary/5 border-primary scale-[1.01]' : 'bg-white/30 border-gray-300 hover:bg-white/50'}`}
                                            onDragEnter={handleDrag}
                                            onDragLeave={handleDrag}
                                            onDragOver={handleDrag}
                                            onDrop={handleDrop}
                                        >
                                            <input
                                                type="file"
                                                id="file-upload"
                                                className="hidden"
                                                multiple
                                                accept="image/png, image/jpeg, image/jpg"
                                                onChange={handleFileInput}
                                            />
                                            <label htmlFor="file-upload" className="cursor-pointer block h-full">
                                                <span className="text-5xl block mb-4">📸</span>
                                                <span className="text-lg font-bold text-gray-700 block">
                                                    Click to Upload or Drag Photos Here
                                                </span>
                                                <span className="text-sm text-gray-400 mt-2 block">
                                                    JPG, PNG, WEBP (Max 10MB per file)
                                                </span>
                                            </label>
                                        </div>

                                        {/* Image Previews */}
                                        <AnimatePresence>
                                            {images.length > 0 && (
                                                <motion.div
                                                    initial={{ opacity: 0, height: 0 }}
                                                    animate={{ opacity: 1, height: 'auto' }}
                                                    className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4"
                                                >
                                                    {images.map((img, idx) => (
                                                        <motion.div
                                                            key={idx}
                                                            initial={{ opacity: 0, scale: 0.9 }}
                                                            animate={{ opacity: 1, scale: 1 }}
                                                            exit={{ opacity: 0, scale: 0.9 }}
                                                            className="bg-white p-3 rounded-2xl shadow-sm border border-gray-100 flex gap-4 items-center"
                                                        >
                                                            <img
                                                                src={img.preview}
                                                                alt={`Upload ${idx + 1}`}
                                                                className="w-20 h-20 rounded-xl object-cover bg-gray-100 shrink-0"
                                                            />
                                                            <div className="flex-1 min-w-0">
                                                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2">
                                                                    Select where this photo was taken
                                                                </label>
                                                                <select
                                                                    value={img.type}
                                                                    onChange={(e) => updateImageType(idx, e.target.value)}
                                                                    className={`w-full text-sm font-medium bg-gray-50 border ${img.error && !img.type ? 'border-red-500 ring-2 ring-red-500/10' : 'border-none'} rounded-lg focus:ring-2 focus:ring-primary/20 py-2`}
                                                                >
                                                                    <option value="" disabled>-- Select Location --</option>
                                                                    {IMAGE_TYPES.map(type => (
                                                                        <option key={type} value={type}>{type}</option>
                                                                    ))}
                                                                </select>

                                                                {img.type === 'Other' && (
                                                                    <motion.input
                                                                        initial={{ opacity: 0, y: -10 }}
                                                                        animate={{ opacity: 1, y: 0 }}
                                                                        type="text"
                                                                        placeholder="Specify location..."
                                                                        className={`w-full mt-2 text-sm font-medium bg-gray-50 border ${img.error && !img.customType.trim() ? 'border-red-500 ring-2 ring-red-500/10' : 'border-gray-100'} rounded-lg focus:ring-2 focus:ring-primary/20 py-2 px-3`}
                                                                        value={img.customType}
                                                                        onChange={(e) => updateCustomType(idx, e.target.value)}
                                                                        required
                                                                    />
                                                                )}

                                                                {img.error && (
                                                                    <p className="text-[10px] text-red-500 font-bold mt-1">Required field</p>
                                                                )}
                                                            </div>
                                                            <button
                                                                type="button"
                                                                onClick={() => removeImage(idx)}
                                                                className="w-8 h-8 rounded-full bg-red-50 text-red-500 hover:bg-red-100 flex items-center justify-center transition-colors shrink-0"
                                                            >
                                                                ✕
                                                            </button>
                                                        </motion.div>
                                                    ))}
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Additional Notes</label>
                                        <textarea
                                            rows="3"
                                            className="w-full px-4 py-4 bg-white/50 border border-gray-100 rounded-2xl outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium resize-none"
                                            placeholder="Tell us more about your theatre..."
                                            value={formData.notes}
                                            onChange={e => setFormData({ ...formData, notes: e.target.value })}
                                        ></textarea>
                                    </div>

                                    {error && (
                                        <div className="p-4 bg-red-50 text-red-600 rounded-xl text-sm font-bold border border-red-100">
                                            {error}
                                        </div>
                                    )}

                                    <div className="pt-4 flex flex-col md:flex-row gap-4">
                                        <button
                                            type="submit"
                                            disabled={loading}
                                            className="flex-1 btn-primary py-4 rounded-2xl font-bold shadow-lg shadow-primary/20 disabled:opacity-50"
                                        >
                                            {loading ? 'Submitting Request...' : 'Submit Partnership Request'}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => navigate('/')}
                                            className="px-8 py-4 bg-white border border-gray-100 text-gray-400 hover:text-gray-600 rounded-2xl font-bold transition-all"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </form>
                            </motion.div>
                        ) : (
                            <motion.div
                                key="success"
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="text-center py-12"
                            >
                                <div className="w-24 h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-8 text-5xl">✅</div>
                                <h3 className="text-3xl font-extrabold text-gray-900 mb-4">Request Submitted!</h3>
                                <p className="text-gray-500 font-medium mb-10 max-w-sm mx-auto">
                                    Thank you for your interest. Our administration team has received your request and will review it shortly.
                                    You will receive an email update soon.
                                </p>
                                <button
                                    onClick={() => navigate('/')}
                                    className="btn-primary px-10 py-4 rounded-2xl font-bold shadow-lg shadow-primary/20"
                                >
                                    Return to Home
                                </button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </motion.div>
            </div>
        </div>
    );
};

export default JoinPartner;
