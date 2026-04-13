import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../services/api'; // Ensure this points to your axios instance
import { Trash2, Edit2, Search, MapPin, User, Mail, Shield, Check, X, AlertTriangle, Lock } from 'lucide-react';
import { getImageUrl } from '../../utils/imageUtils';

const AdminCinemas = () => {
    const [theatres, setTheatres] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedTheatre, setSelectedTheatre] = useState(null);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [error, setError] = useState('');

    const fetchTheatres = async () => {
        try {
            console.log("Fetching theatres...");
            const res = await api.get('/theatres/admin/all');
            console.log("API Response:", res.data);
            setTheatres(res.data.theatres || []);
            setLoading(false);
        } catch (err) {
            console.error("Failed to fetch theatres:", err);
            setError(err.response?.data?.message || err.message || "Failed to load theatres");
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTheatres();
    }, []);

    const handleEditClick = (theatre) => {
        setSelectedTheatre(theatre);
        setIsEditModalOpen(true);
    };

    const handleDeleteClick = (theatre) => {
        setSelectedTheatre(theatre);
        setIsDeleteModalOpen(true);
    };

    const filteredTheatres = (theatres || []).filter(t => {
        const matches = t.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            t.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (t.owner?.name || '').toLowerCase().includes(searchTerm.toLowerCase());
        return matches;
    });
    console.log("Filtered Theatres:", filteredTheatres.length, filteredTheatres);

    if (loading) return (
        <div className="flex justify-center items-center min-h-[400px]">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
        </div>
    );

    return (
        <div className="p-8 max-w-7xl mx-auto">
            <header className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-gray-900 mb-2">Manage Cinemas</h1>
                    <p className="text-gray-500">View, edit, and manage all registered theatres.</p>
                </div>
                <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                    <input
                        type="text"
                        placeholder="Search cinemas, locations, owners..."
                        className="pl-12 pr-6 py-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 w-full md:w-80 shadow-sm"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </header>

            <div className="grid gap-6">
                {filteredTheatres.map(theatre => (
                    <motion.div
                        key={theatre.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white p-6 rounded-[24px] shadow-sm border border-gray-100 flex flex-col md:flex-row gap-6 items-start hover:shadow-md transition-shadow"
                    >
                        <div className="w-full md:w-32 h-32 bg-gray-100 rounded-2xl overflow-hidden shrink-0">
                            {theatre.image ? (
                                <img
                                    src={getImageUrl(theatre.image, 'theatre')}
                                    alt={theatre.name}
                                    className="w-full h-full object-cover"
                                    onError={(e) => { e.target.src = 'https://via.placeholder.com/150?text=No+Image'; }}
                                />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-3xl">🏢</div>
                            )}
                        </div>

                        <div className="flex-1 space-y-2">
                            <div className="flex justify-between items-start">
                                <h3 className="text-xl font-bold text-gray-900">{theatre.name}</h3>
                                <div className="flex gap-2">
                                    <button onClick={() => handleEditClick(theatre)} className="p-2 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-100 transition-colors">
                                        <Edit2 size={18} />
                                    </button>
                                    <button onClick={() => handleDeleteClick(theatre)} className="p-2 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition-colors">
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            </div>

                            <div className="flex items-center gap-2 text-gray-500 text-sm font-medium">
                                <MapPin size={14} /> {theatre.location}
                            </div>

                            <div className="pt-2 flex flex-wrap gap-4 text-sm">
                                <div className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100">
                                    <User size={14} className="text-gray-400" />
                                    <span className="font-semibold text-gray-700">{theatre.owner?.name || 'No Owner'}</span>
                                </div>
                                <div className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100">
                                    <Mail size={14} className="text-gray-400" />
                                    <span className="text-gray-600">{theatre.owner?.email || 'N/A'}</span>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Edit Modal */}
            <AnimatePresence>
                {isEditModalOpen && selectedTheatre && (
                    <EditTheatreModal
                        theatre={selectedTheatre}
                        onClose={() => setIsEditModalOpen(false)}
                        onSuccess={() => { fetchTheatres(); setIsEditModalOpen(false); }}
                    />
                )}
            </AnimatePresence>

            {/* Delete Modal */}
            <AnimatePresence>
                {isDeleteModalOpen && selectedTheatre && (
                    <DeleteTheatreModal
                        theatre={selectedTheatre}
                        onClose={() => setIsDeleteModalOpen(false)}
                        onSuccess={() => { fetchTheatres(); setIsDeleteModalOpen(false); }}
                    />
                )}
            </AnimatePresence>
        </div>
    );
};

// --- Sub-components (Modals) ---

const EditTheatreModal = ({ theatre, onClose, onSuccess }) => {
    const [formData, setFormData] = useState({
        name: theatre.name,
        location: theatre.location || '',
        status: theatre.status || 'ACTIVE',
        owner_name: theatre.owner?.name || '',
        owner_email: theatre.owner?.email || '',
        mobile_number: theatre.owner?.phone_number || '',
        bookingFee: theatre.bookingFee || '100.00',
        owner_password: '', // Only if changing
    });
    const [adminPassword, setAdminPassword] = useState('');
    const [isConfirming, setIsConfirming] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const [image, setImage] = useState(null);
    const [imagePreview, setImagePreview] = useState(getImageUrl(theatre.image, 'theatre'));
    const fileInputRef = React.useRef(null);

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImage(file);
            setImagePreview(URL.createObjectURL(file));
        }
    };

    // Helper to trigger confirmation
    const initiateSave = (e) => {
        e.preventDefault();
        setError('');
        setIsConfirming(true);
    };

    const handleConfirmSave = async () => {
        if (!adminPassword) {
            setError("Admin password is required to confirm changes.");
            return;
        }
        setLoading(true);
        setError('');

        try {
            const data = new FormData();
            data.append('name', formData.name);
            data.append('location', formData.location);
            data.append('status', formData.status);
            data.append('bookingFee', formData.bookingFee);

            // Owner Details
            data.append('owner_name', formData.owner_name);
            data.append('owner_email', formData.owner_email);
            data.append('mobile_number', formData.mobile_number);

            if (formData.owner_password) data.append('owner_password', formData.owner_password);

            // Admin Auth
            data.append('password', adminPassword);

            // Image handling: Prioritize new file, then fall back to existing if selected from gallery
            if (image) {
                data.append('image', image);
            } else if (formData.selectedImage) {
                // Logic to handle "selected from gallery" if backend supports reusing path string as 'image'
                // Since backend: `if (req.file) ... else if (image) theatre.image = image`
                data.append('image', formData.selectedImage);
            }

            await api.patch(`/theatres/admin/${theatre.id}`, data, {
                headers: { 'Content-Type': 'multipart/form-data' } // Browser sets boundary automatically
            });

            onSuccess();
        } catch (err) {
            console.error("Update failed:", err);
            setError(err.response?.data?.message || 'Update failed');
            setIsConfirming(false); // Go back to edit if failed
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm" onClick={onClose}>
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl max-h-[90vh] flex flex-col"
                onClick={e => e.stopPropagation()}
            >
                {/* Header */}
                <div className="p-6 border-b border-gray-100 flex justify-between items-center shrink-0">
                    <h2 className="text-xl font-black">{isConfirming ? 'Confirm Changes' : 'Edit Theatre Details'}</h2>
                    <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200">×</button>
                </div>

                {/* Body */}
                <div className="overflow-y-auto p-6 scrollbar-hide">
                    {isConfirming ? (
                        <div className="space-y-6 text-center">
                            <div className="w-16 h-16 bg-blue-100 text-primary rounded-full flex items-center justify-center mx-auto text-3xl">🛡️</div>
                            <div>
                                <h3 className="text-lg font-bold text-gray-900">Authenticate Action</h3>
                                <p className="text-gray-500 text-sm mt-1">Please enter your admin password to save these changes.</p>
                            </div>

                            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 text-left">
                                <label className="text-xs font-bold text-gray-500 uppercase block mb-2">Admin Password</label>
                                <input
                                    type="password"
                                    autoFocus
                                    className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 outline-none"
                                    placeholder="Enter password..."
                                    value={adminPassword}
                                    onChange={e => setAdminPassword(e.target.value)}
                                    disabled={loading}
                                />
                            </div>

                            {error && <p className="text-red-500 font-bold text-sm bg-red-50 p-2 rounded-lg">{error}</p>}

                            <div className="flex gap-3">
                                <button onClick={() => setIsConfirming(false)} className="flex-1 py-3 font-bold text-gray-500 bg-gray-100 rounded-xl hover:bg-gray-200">Back</button>
                                <button
                                    onClick={handleConfirmSave}
                                    disabled={loading || !adminPassword}
                                    className="flex-1 py-3 bg-primary text-white font-bold rounded-xl shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50"
                                >
                                    {loading ? 'Saving...' : 'Confirm & Save'}
                                </button>
                            </div>
                        </div>
                    ) : (
                        <form onSubmit={initiateSave} className="space-y-5">
                            {/* Image Upload */}
                            <div className="flex justify-center mb-2">
                                <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                                    <div className="w-full aspect-video bg-gray-100 rounded-xl overflow-hidden border-2 border-dashed border-gray-300 group-hover:border-primary transition-colors flex items-center justify-center">
                                        <img src={imagePreview || 'https://via.placeholder.com/300x150?text=No+Image'} alt="Preview" className="w-full h-full object-cover" />
                                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-sm font-bold">
                                            Click to Upload New Image
                                        </div>
                                    </div>
                                    <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageChange} />
                                </div>
                            </div>

                            {/* Theatre Info */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-gray-500 uppercase">Theatre Name</label>
                                    <input type="text" className="w-full px-4 py-2 bg-gray-50 rounded-xl border-transparent focus:bg-white focus:border-primary border-2 outline-none transition-all" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} required />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-gray-500 uppercase">Location</label>
                                    <input type="text" className="w-full px-4 py-2 bg-gray-50 rounded-xl border-transparent focus:bg-white focus:border-primary border-2 outline-none transition-all" value={formData.location} onChange={e => setFormData({ ...formData, location: e.target.value })} required />
                                </div>
                            </div>

                            {/* Status */}
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-gray-500 uppercase">Status</label>
                                <select
                                    className="w-full px-4 py-2 bg-gray-50 rounded-xl font-medium border-transparent focus:bg-white focus:border-primary border-2 outline-none"
                                    value={formData.status}
                                    onChange={e => setFormData({ ...formData, status: e.target.value })}
                                >
                                    <option value="ACTIVE">🟢 Active (Live & Booking)</option>
                                    <option value="INACTIVE">🔴 Inactive (Hidden)</option>
                                    <option value="PENDING">🟡 Pending Approval</option>
                                </select>
                            </div>

                            <div className="space-y-1">
                                <label className="text-xs font-bold text-gray-500 uppercase">Default Booking Fee (per seat)</label>
                                <div className="relative">
                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold">Rs</span>
                                    <input
                                        type="number"
                                        step="0.01"
                                        className="w-full pl-10 pr-4 py-2 bg-gray-50 rounded-xl border-transparent focus:bg-white focus:border-primary border-2 outline-none transition-all"
                                        value={formData.bookingFee}
                                        onChange={e => setFormData({ ...formData, bookingFee: e.target.value })}
                                        required
                                    />
                                </div>
                            </div>

                            <hr className="border-gray-100" />
                            <h4 className="text-sm font-black text-gray-900">Owner & Contact Details</h4>

                            <div className="space-y-3">
                                <div className="time-group">
                                    <label className="text-xs font-bold text-gray-500 uppercase">Owner Name</label>
                                    <input type="text" className="w-full px-4 py-2 bg-gray-50 rounded-xl" value={formData.owner_name} onChange={e => setFormData({ ...formData, owner_name: e.target.value })} />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                        <label className="text-xs font-bold text-gray-500 uppercase">Email</label>
                                        <input type="email" className="w-full px-4 py-2 bg-yellow-50 border border-yellow-100 rounded-xl" value={formData.owner_email} onChange={e => setFormData({ ...formData, owner_email: e.target.value })} required />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-xs font-bold text-gray-500 uppercase">Mobile</label>
                                        <input type="tel" className="w-full px-4 py-2 bg-gray-50 rounded-xl" value={formData.mobile_number} onChange={e => setFormData({ ...formData, mobile_number: e.target.value })} />
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-gray-500 uppercase">Reset Owner Password</label>
                                    <input type="password" placeholder="Leave empty to keep current" className="w-full px-4 py-2 bg-gray-50 rounded-xl" value={formData.owner_password} onChange={e => setFormData({ ...formData, owner_password: e.target.value })} />
                                </div>
                            </div>

                            {/* Gallery Selection (Optional) */}
                            {theatre.requestImages && theatre.requestImages.length > 0 && (
                                <div className="space-y-2 pt-2">
                                    <label className="text-xs font-bold text-gray-500 uppercase">Or Select from Request Images</label>
                                    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin">
                                        {theatre.requestImages.map((img, idx) => (
                                            <div
                                                key={idx}
                                                onClick={() => {
                                                    setImage(null);
                                                    setImagePreview(getImageUrl(img.path, 'request', theatre.requestId));
                                                    setFormData(prev => ({ ...prev, selectedImage: img.path }));
                                                }}
                                                className={`w-16 h-16 rounded-lg overflow-hidden cursor-pointer border-2 shrink-0 ${imagePreview?.includes(img.path) ? 'border-primary' : 'border-transparent'}`}
                                            >
                                                <img src={getImageUrl(img.path, 'request', theatre.requestId)} className="w-full h-full object-cover" />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {error && <p className="text-red-500 text-sm font-bold text-center">{error}</p>}

                            <div className="flex gap-3 pt-2">
                                <button type="button" onClick={onClose} className="flex-1 py-3 font-bold text-gray-500 hover:bg-gray-100 rounded-xl">Cancel</button>
                                <button type="submit" disabled={loading} className="flex-1 py-3 bg-primary text-white font-bold rounded-xl shadow-lg shadow-primary/20 hover:bg-primary/90">
                                    Review & Save
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </motion.div>
        </div>
    );
};

const DeleteTheatreModal = ({ theatre, onClose, onSuccess }) => {
    const [adminPassword, setAdminPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        // Play beep on open
        try { new Audio('https://codeskulptor-demos.commondatastorage.googleapis.com/GalaxyInvaders/alien_shoot.wav').play().catch(e => { }); } catch (e) { }
    }, []);

    const handleDelete = async () => {
        setLoading(true);
        setError('');
        try {
            await api.delete(`/theatres/${theatre.id}`, {
                data: { password: adminPassword } // Send in body for verifyPassword middleware
            });
            onSuccess();
        } catch (err) {
            setError(err.response?.data?.message || 'Delete failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm" onClick={onClose}>
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white w-full max-w-md rounded-3xl overflow-hidden shadow-2xl"
                onClick={e => e.stopPropagation()}
            >
                <div className="p-8 text-center space-y-4">
                    <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto text-3xl">⚠️</div>
                    <h2 className="text-2xl font-black text-gray-900">Delete Theatre?</h2>
                    <p className="text-gray-500">
                        Are you sure you want to delete <strong>{theatre.name}</strong>?
                        This action cannot be undone and will remove all screens, shows, and bookings.
                    </p>

                    <div className="p-4 bg-red-50 rounded-xl border border-red-100 text-left">
                        <label className="text-xs font-bold text-red-800 uppercase mb-2 block">Admin Password</label>
                        <input
                            type="password"
                            className="w-full px-4 py-2 bg-white border border-red-200 rounded-lg focus:ring-2 focus:ring-red-500/20 outline-none"
                            placeholder="Confirm with password"
                            value={adminPassword}
                            onChange={e => setAdminPassword(e.target.value)}
                        />
                    </div>

                    {error && <p className="text-sm font-bold text-red-600">{error}</p>}

                    <div className="flex gap-3 pt-4">
                        <button onClick={onClose} className="flex-1 py-3 font-bold text-gray-500 bg-gray-100 rounded-xl hover:bg-gray-200">Cancel</button>
                        <button
                            onClick={handleDelete}
                            disabled={loading || !adminPassword}
                            className="flex-1 py-3 bg-red-600 text-white font-bold rounded-xl shadow-lg shadow-red-600/20 hover:bg-red-700 disabled:opacity-50"
                        >
                            {loading ? 'Deleting...' : 'Delete Forever'}
                        </button>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default AdminCinemas;
