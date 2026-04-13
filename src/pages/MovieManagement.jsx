
import React, { useState, useEffect } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import api from '../services/api';
import { Edit2, Trash2, Plus, X, Search, Filter, Calendar, Star, Clock, AlertCircle, ArrowUpCircle, Upload } from 'lucide-react';
import { getImageUrl } from '../utils/imageUtils';
import { motion, AnimatePresence } from 'framer-motion';
import DestructiveActionModal from '../components/DestructiveActionModal';

const MovieManagement = () => {
    const [movies, setMovies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('now-showing'); // 'now-showing' | 'upcoming'
    const [searchTerm, setSearchTerm] = useState('');

    // Modal States
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingMovie, setEditingMovie] = useState(null);
    const [itemToDelete, setItemToDelete] = useState(null);

    // Form State
    const [formData, setFormData] = useState({
        title: '',
        language: '',
        genre: '',
        duration: '',
        rating: '',
        releaseDate: '',
        certificate: '',
        description: '',
        poster: null,
        status: 'NOW_SHOWING', // Default
        adminPassword: '' // New security field
    });
    const [posterPreview, setPosterPreview] = useState(null);
    const [formError, setFormError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const fetchMovies = async () => {
        setLoading(true);
        try {
            const endpoint = activeTab === 'upcoming' ? '/movies/upcoming' : '/movies';
            const res = await api.get(endpoint);
            setMovies(res.data.movies || []);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMovies();
    }, [activeTab]);

    const filteredMovies = (movies || []).filter(m =>
        m.title.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setFormData({ ...formData, poster: file });
            setPosterPreview(URL.createObjectURL(file));
        }
    };

    const handleFormSubmit = async (e) => {
        e.preventDefault();
        setFormError('');

        if (!formData.adminPassword) {
            setFormError("Admin Password is required to confirm this action.");
            return;
        }

        setIsSubmitting(true);

        try {
            const data = new FormData();
            Object.keys(formData).forEach(key => {
                if (key === 'poster' && formData[key] instanceof File) {
                    data.append('poster', formData[key]);
                } else if (key !== 'adminPassword' && formData[key] !== null) {
                    data.append(key, formData[key]);
                }
            });

            // Password must be in body for verifyPassword middleware (multipart handles this if appended)
            data.append('password', formData.adminPassword);

            if (editingMovie) {
                await api.put(`/movies/${editingMovie.id}`, data, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
            } else {
                await api.post('/movies', data, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
            }

            setIsModalOpen(false);
            setEditingMovie(null);
            resetForm();
            fetchMovies();
        } catch (err) {
            console.error(err);
            setFormError(err.response?.data?.message || "Operation failed");
        } finally {
            setIsSubmitting(false);
        }
    };

    // ... (handlePromote: needs password too?)
    // Promote uses a specific route. Route now requires verifyPassword.
    // Frontend Promote button logic (handlePromote) doesn't prompt for password currently.
    // I need to update handlePromote to prompt for password or remove quick-promote. 
    // User requirement: "Apply to ALL ... Edit movies"
    // Promote is an "Edit".
    // I will refactor handlePromote to use a modal or simple prompt for now, or just leave it for verification step to catch it? 
    // No, I must fix it. I'll add a prompt.

    const handlePromote = async (movie) => {
        const password = window.prompt(`Enter Admin Password to promote "${movie.title}":`);
        if (!password) return;

        try {
            await api.put(`/movies/${movie.id}/promote`, { password });
            alert(`"${movie.title}" promoted to Now Screening!`);
            fetchMovies(); // Remove from Upcoming list
        } catch (err) {
            if (err.response?.status === 409) {
                // Duplicate detected
                if (window.confirm(`${err.response.data.message}\nDo you want to create a duplicate entry anyway?`)) {
                    // Force promote
                    try {
                        await api.put(`/movies/${movie.id}/promote`, { force: true, password });
                        alert("Promoted successfully (Duplicate created).");
                        fetchMovies();
                    } catch (forceErr) {
                        alert("Failed to promote: " + (forceErr.response?.data?.message || "Error"));
                    }
                }
            } else {
                alert("Failed to promote: " + (err.response?.data?.message || err.message));
            }
        }
    };

    const resetForm = () => {
        setFormData({
            title: '', language: '', genre: '', duration: '',
            rating: '', releaseDate: '', certificate: '', description: '', poster: null,
            status: activeTab === 'upcoming' ? 'UPCOMING' : 'NOW_SHOWING',
            adminPassword: ''
        });
        setPosterPreview(null);
    };

    // ... (openEdit same)
    const openEdit = (movie) => {
        setEditingMovie(movie);
        setFormData({
            title: movie.title,
            language: movie.language,
            genre: movie.genre,
            duration: movie.duration,
            rating: movie.rating || '',
            releaseDate: movie.releaseDate,
            certificate: movie.certificate || '',
            description: movie.description || '',
            poster: movie.poster,
            status: movie.status,
            adminPassword: ''
        });
        setPosterPreview(getImageUrl(movie.poster, 'movie'));
        setIsModalOpen(true);
    };

    const executeDelete = async (password) => {
        if (!itemToDelete) return;
        try {
            await api.delete(`/movies/${itemToDelete.id}`, { data: { password } });
            setItemToDelete(null);
            fetchMovies();
        } catch (err) {
            alert(err.response?.data?.message || "Delete failed");
        }
    };

    return (
        <DashboardLayout title="Movie Management">

            {/* Header Controls */}
            <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-8">

                {/* Tabs */}
                <div className="flex bg-gray-100 p-1 rounded-xl">
                    <button
                        onClick={() => setActiveTab('now-showing')}
                        className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'now-showing' ? 'bg-white shadow text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                        Now Screening
                    </button>
                    <button
                        onClick={() => setActiveTab('upcoming')}
                        className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'upcoming' ? 'bg-white shadow text-purple-600' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                        Upcoming Movies
                    </button>
                </div>

                <div className="flex gap-4 w-full md:w-auto">
                    <div className="relative flex-1 md:w-64">
                        <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border rounded-xl focus:ring-2 focus:ring-blue-100 outline-none"
                        />
                    </div>
                    <button
                        onClick={() => { resetForm(); setIsModalOpen(true); }}
                        className="bg-gray-900 text-white px-4 py-2 rounded-xl font-bold flex items-center gap-2 hover:bg-black transition-colors"
                    >
                        <Plus className="w-4 h-4" /> Add Movie
                    </button>
                </div>
            </div>

            {/* List */}
            {loading ? (
                <div className="text-center py-20 text-gray-500">Loading library...</div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    <AnimatePresence>
                        {filteredMovies.map(movie => (
                            <motion.div
                                key={movie.id}
                                layout
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-md transition-shadow group"
                            >
                                <div className="relative aspect-[2/3] overflow-hidden bg-gray-100">
                                    <img
                                        src={getImageUrl(movie.poster, 'movie')}
                                        alt={movie.title}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                        onError={(e) => { e.target.src = 'https://via.placeholder.com/150?text=No+Poster'; }}
                                    />
                                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">

                                        {/* Promote Button (Only for Upcoming) */}
                                        {activeTab === 'upcoming' && (
                                            <button
                                                onClick={() => handlePromote(movie)}
                                                title="Promote to Now Screening"
                                                className="p-3 bg-green-500/20 backdrop-blur rounded-full text-white hover:bg-green-500/80 transition-colors"
                                            >
                                                <ArrowUpCircle className="w-5 h-5" />
                                            </button>
                                        )}

                                        <button onClick={() => openEdit(movie)} className="p-3 bg-white/20 backdrop-blur rounded-full text-white hover:bg-white/40"><Edit2 className="w-5 h-5" /></button>
                                        <button onClick={() => setItemToDelete(movie)} className="p-3 bg-red-500/20 backdrop-blur rounded-full text-white hover:bg-red-500/80"><Trash2 className="w-5 h-5" /></button>
                                    </div>
                                    <div className="absolute top-2 right-2 px-2 py-1 bg-black/60 backdrop-blur rounded-lg text-xs font-bold text-white border border-white/20">
                                        {movie.certificate || 'U'}
                                    </div>
                                </div>
                                <div className="p-4">
                                    <h3 className="font-bold text-gray-900 truncate" title={movie.title}>{movie.title}</h3>
                                    <div className="flex justify-between items-center mt-2 text-sm text-gray-500">
                                        <span>{movie.language}</span>
                                        <span>{new Date(movie.releaseDate).getFullYear()}</span>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
            )}

            {!loading && filteredMovies.length === 0 && (
                <div className="text-center py-20 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                    <p className="text-gray-500">No movies found in {activeTab === 'now-showing' ? 'Now Screening' : 'Upcoming'}.</p>
                    <button onClick={() => { resetForm(); setIsModalOpen(true); }} className="mt-4 text-blue-600 font-bold hover:underline">Add First Movie</button>
                </div>
            )}

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                    <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
                        <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                            <h2 className="text-xl font-black text-gray-900">{editingMovie ? 'Edit Movie' : 'Add New Movie'}</h2>
                            <button onClick={() => setIsModalOpen(false)} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-200">✕</button>
                        </div>

                        <form onSubmit={handleFormSubmit} className="p-6 overflow-y-auto space-y-4">
                            {formError && (
                                <div className="p-4 bg-red-50 text-red-600 rounded-xl text-sm font-medium flex items-center gap-2">
                                    <AlertCircle className="w-5 h-5" /> {formError}
                                </div>
                            )}

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Left Col: Image */}
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">Movie Poster</label>
                                    <div className="relative aspect-[2/3] bg-gray-100 rounded-xl overflow-hidden border-2 border-dashed border-gray-300 hover:border-blue-400 transition-colors group">
                                        {posterPreview ? (
                                            <img src={posterPreview} alt="Preview" className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-400">
                                                <Upload className="w-8 h-8 mb-2" />
                                                <span className="text-xs">Click to upload</span>
                                            </div>
                                        )}
                                        <input type="file" accept="image/*" onChange={handleFileChange} className="absolute inset-0 opacity-0 cursor-pointer" />
                                    </div>
                                </div>

                                {/* Right Col: Fields */}
                                <div className="space-y-4">
                                    {/* Status Selector */}
                                    <div>
                                        <label className="text-xs font-bold text-gray-500 uppercase">List In</label>
                                        <select value={formData.status} onChange={e => setFormData({ ...formData, status: e.target.value })} className="w-full p-3 border rounded-lg bg-gray-50">
                                            <option value="NOW_SHOWING">Now Screening</option>
                                            <option value="UPCOMING">Upcoming Movies</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label className="text-xs font-bold text-gray-500 uppercase">Title</label>
                                        <input required value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} className="w-full p-3 border rounded-lg" placeholder="e.g. Avatar 2" />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="text-xs font-bold text-gray-500 uppercase">Language</label>
                                            <input required value={formData.language} onChange={e => setFormData({ ...formData, language: e.target.value })} className="w-full p-3 border rounded-lg" placeholder="English" />
                                        </div>
                                        <div>
                                            <label className="text-xs font-bold text-gray-500 uppercase">Certificate</label>
                                            <select value={formData.certificate} onChange={e => setFormData({ ...formData, certificate: e.target.value })} className="w-full p-3 border rounded-lg">
                                                <option value="">Select</option>
                                                <option value="U">U</option>
                                                <option value="UA">U/A</option>
                                                <option value="A">A</option>
                                                <option value="S">S</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="text-xs font-bold text-gray-500 uppercase">Duration (min)</label>
                                            <input type="number" required value={formData.duration} onChange={e => setFormData({ ...formData, duration: e.target.value })} className="w-full p-3 border rounded-lg" placeholder="120" />
                                        </div>
                                        <div>
                                            <label className="text-xs font-bold text-gray-500 uppercase">Release Date</label>
                                            <input type="date" required value={formData.releaseDate} onChange={e => setFormData({ ...formData, releaseDate: e.target.value })} className="w-full p-3 border rounded-lg" />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="text-xs font-bold text-gray-500 uppercase">Genre</label>
                                        <input value={formData.genre} onChange={e => setFormData({ ...formData, genre: e.target.value })} className="w-full p-3 border rounded-lg" placeholder="Action, Adventure" />
                                    </div>
                                    <div>
                                        <label className="text-xs font-bold text-gray-500 uppercase">Description</label>
                                        <textarea rows={3} value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} className="w-full p-3 border rounded-lg" placeholder="Movie synopsis..." />
                                    </div>
                                </div>
                            </div>



                            <div className="bg-red-50 p-4 rounded-xl border border-red-100 mt-4">
                                <label className="block text-sm font-bold text-gray-800 mb-2">Admin Security Confirmation <span className="text-red-500">*</span></label>
                                <input
                                    type="password"
                                    required
                                    value={formData.adminPassword || ''}
                                    onChange={e => setFormData({ ...formData, adminPassword: e.target.value })}
                                    className="w-full p-3 border rounded-lg bg-white"
                                    placeholder="Enter your admin password to save changes"
                                />
                            </div>

                            <div className="pt-4 border-t border-gray-100 flex justify-end gap-3">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="px-6 py-2 text-gray-500 font-bold hover:bg-gray-100 rounded-lg">Cancel</button>
                                <button type="submit" disabled={isSubmitting} className="px-8 py-2 bg-gray-900 text-white font-bold rounded-lg hover:bg-black transition-all disabled:opacity-50">
                                    {isSubmitting ? 'Saving...' : (editingMovie ? 'Update Movie' : 'Create Movie')}
                                </button>
                            </div>
                        </form>
                    </motion.div>
                </div>
            )
            }

            <DestructiveActionModal
                isOpen={!!itemToDelete}
                onClose={() => setItemToDelete(null)}
                onConfirm={executeDelete}
                title={`Delete ${itemToDelete?.title}?`}
                message="This action cannot be undone. All associated shows may also be cancelled."
                requirePassword={true}
            />
        </DashboardLayout >
    );
};

export default MovieManagement;
