
import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardLayout from '../components/DashboardLayout';
import ReportsSection from '../components/dashboard/ReportsSection';
import DestructiveActionModal from '../components/DestructiveActionModal';
import PartnerApprovalModal from '../components/admin/PartnerApprovalModal';
import { Users, Film, Building, Activity, DollarSign, TrendingUp, Calendar, Trash2, Check, X, Search, Shield } from 'lucide-react';
import { Bar, Doughnut } from 'react-chartjs-2';
import 'chart.js/auto';
import { getImageUrl } from '../utils/imageUtils';

const SuperAdminDashboard = () => {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState('requests');
    const [theatres, setTheatres] = useState([]);
    const [itemToDelete, setItemToDelete] = useState(null); // For DestructiveModal

    // Movies State
    const [movies, setMovies] = useState([]);
    const [upcomingMovies, setUpcomingMovies] = useState([]);

    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState('PENDING');

    // ... (Removed Owner Management State, existing code)
    const [rejectingId, setRejectingId] = useState(null);
    const [rejectionReason, setRejectionReason] = useState('');
    const [selectedRequest, setSelectedRequest] = useState(null);
    const [isApprovalModalOpen, setIsApprovalModalOpen] = useState(false);

    const [viewingImages, setViewingImages] = useState(null);
    const [imageFilter, setImageFilter] = useState('All');

    const fetchData = async (isInitial = false) => {
        setLoading(true);
        try {
            // Stats fetching should happen always on mount OR when specific tabs are active
            const promises = [];

            // 1. Always fetch Pending Requests for the stat count if not already done
            if (activeTab === 'requests' || isInitial) {
                promises.push(api.get('/theatre-owner-request', { params: { status: statusFilter } }).then(res => setRequests(res.data.requests || [])));
            }

            // 2. Fetch Theatres if on tab OR initial mount for the Quick Stat
            if (activeTab === 'theatres' || isInitial) {
                promises.push(api.get('/theatres/public').then(res => setTheatres(res.data.theatres || [])));
            }

            // 3. Fetch Movies if on tab OR initial mount for the Quick Stat
            if (activeTab === 'movies' || isInitial) {
                promises.push(Promise.all([
                    api.get('/movies'),
                    api.get('/movies/upcoming')
                ]).then(([nowRes, upRes]) => {
                    setMovies(nowRes.data.movies || []);
                    setUpcomingMovies(upRes.data.movies || []);
                }));
            }

            await Promise.all(promises);
        } catch (error) {
            console.error("Failed to fetch data", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        // First mount: Fetch EVERYTHING for stats
        fetchData(true);
    }, []);

    useEffect(() => {
        // Tab or filter changes: Fetch specific tab data
        fetchData(false);
    }, [statusFilter, activeTab]);

    // ... (Rest of existing handlers: handleDeleteTheatre, handleApprove, etc...)

    const handleDeleteTheatre = async (password) => {
        if (!itemToDelete) return;
        try {
            await api.delete(`/theatres/${itemToDelete.id}`, { data: { password } });
            setItemToDelete(null);
            fetchData();
            alert(`Theatre "${itemToDelete.name}" deleted successfully.`);
        } catch (err) {
            alert(err.response?.data?.message || "Failed to delete theatre");
        }
    };

    // Open the full approval modal (same as Partner Requests page)
    const handleApprove = (request) => {
        setSelectedRequest(request);
        setIsApprovalModalOpen(true);
    };

    const handleApprovalSuccess = () => {
        setIsApprovalModalOpen(false);
        setSelectedRequest(null);
        fetchData();
    };

    const handleReject = async () => {
        try {
            await api.patch(`/theatre-owner-request/${rejectingId}/reject`, { reason: rejectionReason });
            setRejectingId(null);
            setRejectionReason('');
            fetchData();
        } catch (error) {
            alert(error.response?.data?.message || "Failed to reject request");
        }
    };

    const handleResend = async (id) => {
        try {
            await api.patch(`/theatre-owner-request/${id}/resend-credentials`);
            alert("New credentials sent successfully");
        } catch (error) {
            alert(error.response?.data?.message || "Failed to resend credentials");
        }
    };

    const handleSetFeatured = async (reqId, imagePath) => {
        try {
            await api.patch(`/theatre-owner-request/${reqId}/featured-image`, { featuredImage: imagePath });
            setRequests(prev => prev.map(r => r.id === reqId ? { ...r, featuredImage: imagePath } : r));
            if (viewingImages && viewingImages.id === reqId) {
                setViewingImages(prev => ({ ...prev, featuredImage: imagePath }));
            }
        } catch (error) {
            alert("Failed to set featured image");
        }
    };

    const handleViewImages = (req) => {
        setViewingImages(req);
        setImageFilter('All');
    };

    return (
        <DashboardLayout title="Admin Central">
            <div className="flex flex-wrap gap-4 mb-8 items-center justify-between">
                <div className="flex gap-4 bg-white p-1.5 rounded-2xl border border-gray-100 shadow-sm w-fit">
                    {['requests', 'movies', 'theatres', 'analytics', 'users'].map(tab => (
                        <button
                            key={tab}
                            onClick={() => {
                                if (tab === 'users') {
                                    window.location.href = user?.role === 'SUPER_ADMIN' ? '/super-admin/users' : '/admin/users';
                                } else {
                                    setActiveTab(tab);
                                }
                            }}
                            className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === tab ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-gray-400 hover:bg-gray-50 hover:text-gray-600'}`}
                        >
                            {tab.charAt(0).toUpperCase() + tab.slice(1)}
                        </button>
                    ))}
                </div>

                {activeTab === 'requests' && (
                    <div className="flex gap-2">
                        {['PENDING', 'APPROVED', 'REJECTED'].map(status => (
                            <button
                                key={status}
                                onClick={() => setStatusFilter(status)}
                                className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${statusFilter === status ? 'bg-gray-800 text-white border-gray-800' : 'bg-white text-gray-400 border-gray-100 hover:border-gray-200'}`}
                            >
                                {status}
                            </button>
                        ))}
                    </div>
                )}
                {activeTab === 'movies' && (
                    <div className="text-sm font-bold text-gray-400 px-2">
                        Managing {movies.length + upcomingMovies.length} Titles
                    </div>
                )}
            </div>

            {/* Quick Stats Overview */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                {[
                    { label: 'Total Partners', value: theatres.length, icon: Building, color: 'text-blue-600', bg: 'bg-blue-50' },
                    { label: 'Active Movies', value: movies.length, icon: Film, color: 'text-purple-600', bg: 'bg-purple-50' },
                    { label: 'Pending Requests', value: requests.filter(r => r.status === 'PENDING').length, icon: Activity, color: 'text-yellow-600', bg: 'bg-yellow-50' },
                    { label: 'System Access', value: user?.role, icon: Shield, color: 'text-emerald-600', bg: 'bg-emerald-50' }
                ].map((stat, i) => (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        key={i}
                        className="bg-white p-6 rounded-[2rem] border border-gray-50 shadow-sm"
                    >
                        <div className="flex items-center gap-4">
                            <div className={`w-12 h-12 ${stat.bg} ${stat.color} rounded-2xl flex items-center justify-center`}>
                                <stat.icon className="w-6 h-6" />
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">{stat.label}</p>
                                <p className="text-xl font-black text-gray-900">{stat.value}</p>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>

            {loading ? (
                <div className="text-center py-20">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary mx-auto"></div>
                </div>
            ) : (
                <div className="space-y-8 pb-20">
                    {activeTab === 'movies' && (
                        <div className="space-y-12">
                            {/* Section 1: Now Screening */}
                            <section>
                                <div className="flex items-center gap-2 mb-6">
                                    <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">🎬</div>
                                    <h2 className="text-xl font-black text-gray-900">Now Screening</h2>
                                </div>

                                {movies.length === 0 ? (
                                    <p className="text-gray-400 text-sm ml-10">No active movies.</p>
                                ) : (
                                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
                                        {movies.map(movie => (
                                            <div key={movie.id} className="bg-white rounded-2xl p-3 border border-gray-100 hover:shadow-lg transition-all group">
                                                <div className="aspect-[2/3] rounded-xl overflow-hidden bg-gray-100 mb-3 relative">
                                                    <img
                                                        src={getImageUrl(movie.poster, 'movie')}
                                                        alt={movie.title}
                                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                                                        onError={(e) => { e.target.src = 'https://via.placeholder.com/150?text=No+Poster'; }}
                                                    />
                                                    <div className="absolute top-2 right-2 bg-black/60 text-white text-[10px] font-bold px-2 py-1 rounded-md backdrop-blur-sm">
                                                        {movie.language}
                                                    </div>
                                                </div>
                                                <h3 className="font-bold text-gray-900 text-sm truncate">{movie.title}</h3>
                                                <p className="text-xs text-gray-500 mt-1">{movie.genre}</p>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </section>

                            <hr className="border-gray-100" />

                            {/* Section 2: Upcoming */}
                            <section>
                                <div className="flex items-center gap-2 mb-6">
                                    <div className="w-8 h-8 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center">🗓️</div>
                                    <h2 className="text-xl font-black text-gray-900">Upcoming Movies</h2>
                                </div>

                                {upcomingMovies.length === 0 ? (
                                    <p className="text-gray-400 text-sm ml-10">No upcoming movies.</p>
                                ) : (
                                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
                                        {upcomingMovies.map(movie => (
                                            <div key={movie.id} className="bg-white rounded-2xl p-3 border border-gray-100 hover:shadow-lg transition-all group opacity-80 hover:opacity-100">
                                                <div className="aspect-[2/3] rounded-xl overflow-hidden bg-gray-100 mb-3 relative">
                                                    <img
                                                        src={getImageUrl(movie.poster, 'movie')}
                                                        alt={movie.title}
                                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                                                        onError={(e) => { e.target.src = 'https://via.placeholder.com/150?text=No+Poster'; }}
                                                    />
                                                    <div className="absolute bottom-2 left-2 bg-purple-600 text-white text-[10px] font-bold px-2 py-1 rounded-md shadow-sm">
                                                        {new Date(movie.releaseDate).toLocaleDateString()}
                                                    </div>
                                                </div>
                                                <h3 className="font-bold text-gray-900 text-sm truncate">{movie.title}</h3>
                                                <p className="text-xs text-gray-500 mt-1">{movie.genre}</p>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </section>
                        </div>
                    )}

                    {activeTab === 'theatres' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {theatres.map(theatre => (
                                <div key={theatre.id} className="glass-card p-6 rounded-3xl border border-gray-100 hover:shadow-xl transition-all group relative">
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center text-2xl">🏛️</div>
                                        <button
                                            onClick={() => setItemToDelete(theatre)}
                                            className="p-2 bg-red-50 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-colors"
                                            title="Delete Theatre"
                                        >
                                            <span className="sr-only">Delete</span>
                                            🗑️
                                        </button>
                                    </div>
                                    <h3 className="text-xl font-black text-gray-900 mb-1">{theatre.name}</h3>
                                    <p className="text-sm text-gray-500 font-medium mb-4">{theatre.location || 'No location'}</p>

                                    <div className="text-xs font-bold text-gray-400 bg-gray-50 p-3 rounded-xl">
                                        Owner ID: {theatre.ownerId || 'N/A'}
                                    </div>
                                </div>
                            ))}
                            {theatres.length === 0 && (
                                <div className="col-span-full text-center py-20 text-gray-400 font-medium">No active theatres found.</div>
                            )}
                        </div>
                    )}

                    {activeTab === 'requests' && (
                        // ... existing requests code ...
                        <div className="grid gap-6">
                            {requests.length === 0 ? (
                                <div className="glass-card p-20 text-center text-gray-400 rounded-3xl">No {statusFilter.toLowerCase()} requests found.</div>
                            ) : (
                                requests.map(req => (
                                    <motion.div
                                        key={req.id}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="glass-card p-8 rounded-3xl border border-gray-50 hover:shadow-xl transition-all group"
                                    >
                                        <div className="flex flex-col lg:flex-row justify-between gap-8">
                                            <div className="flex-1 space-y-6">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-12 h-12 bg-primary/10 text-primary rounded-2xl flex items-center justify-center text-xl font-bold">
                                                        {req.theatre_name[0]}
                                                    </div>
                                                    <div>
                                                        <h3 className="text-2xl font-black text-gray-900 leading-tight">{req.theatre_name}</h3>
                                                        <p className="text-gray-400 font-bold uppercase text-[10px] tracking-widest">{req.owner_name} • {new Date(req.createdAt).toLocaleDateString()}</p>
                                                    </div>
                                                    <span className={`px-3 py-1 rounded-full text-[10px] uppercase font-black tracking-widest ml-auto lg:ml-0 ${req.status === 'PENDING' ? 'bg-yellow-100 text-yellow-700' : req.status === 'APPROVED' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                                        {req.status}
                                                    </span>
                                                </div>

                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-4">
                                                    <div className="space-y-1">
                                                        <label className="text-[10px] font-black text-gray-300 uppercase tracking-widest">Address</label>
                                                        <p className="text-sm text-gray-600 font-medium leading-relaxed">{req.address}</p>
                                                    </div>
                                                    <div className="space-y-1">
                                                        <label className="text-[10px] font-black text-gray-300 uppercase tracking-widest">Contact Information</label>
                                                        <div className="text-sm text-gray-600 font-medium whitespace-nowrap">
                                                            <p>Email: {req.email}</p>
                                                            <p>Mobile: {req.mobile_number}</p>
                                                            {req.phone_number && <p>Phone: {req.phone_number}</p>}
                                                        </div>
                                                    </div>
                                                    <div className="space-y-1">
                                                        <label className="text-[10px] font-black text-gray-300 uppercase tracking-widest">Screens</label>
                                                        <p className="text-sm text-gray-600 font-black">{req.number_of_screens} Screens Available</p>
                                                    </div>
                                                    {req.notes && (
                                                        <div className="space-y-1">
                                                            <label className="text-[10px] font-black text-gray-300 uppercase tracking-widest">Notes</label>
                                                            <p className="text-sm text-gray-500 italic font-medium">"{req.notes}"</p>
                                                        </div>
                                                    )}
                                                </div>

                                                {/* Photos Section */}
                                                {req.images && req.images.length > 0 && (
                                                    <div className="pt-2">
                                                        <button
                                                            onClick={() => handleViewImages(req)}
                                                            className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-xl text-xs font-bold text-gray-600 transition-colors"
                                                        >
                                                            <span>📷 View {req.images.length} Photos</span>
                                                            {req.featuredImage && <span className="text-green-600 text-[10px] bg-green-100 px-2 py-0.5 rounded-full">Featured Set</span>}
                                                        </button>
                                                    </div>
                                                )}

                                                {req.status === 'REJECTED' && req.rejection_reason && (
                                                    <div className="p-4 bg-red-50 rounded-2xl border border-red-100">
                                                        <label className="text-[10px] font-black text-red-400 uppercase tracking-widest block mb-1">Rejection Reason</label>
                                                        <p className="text-sm text-red-700 font-medium">{req.rejection_reason}</p>
                                                    </div>
                                                )}
                                            </div>

                                            <div className="flex flex-row lg:flex-col gap-3 min-w-[200px]">
                                                {req.status === 'PENDING' ? (
                                                    <>
                                                        <button
                                                            onClick={() => handleApprove(req)}
                                                            className="flex-1 px-6 py-4 bg-primary text-white rounded-2xl font-black text-sm shadow-lg shadow-primary/20 hover:scale-105 active:scale-95 transition-all"
                                                        >
                                                            Approve
                                                        </button>
                                                        <button
                                                            onClick={() => setRejectingId(req.id)}
                                                            className="flex-1 px-6 py-4 bg-white border border-gray-200 text-gray-500 rounded-2xl font-black text-sm hover:bg-red-50 hover:text-red-500 hover:border-red-100 transition-all"
                                                        >
                                                            Reject
                                                        </button>
                                                    </>
                                                ) : req.status === 'APPROVED' ? (
                                                    <div className="space-y-3">
                                                        <div className="p-4 bg-green-50 rounded-2xl border border-green-100 text-center">
                                                            <p className="text-[10px] font-black text-green-400 uppercase tracking-widest mb-1">Approved On</p>
                                                            <p className="text-xs text-green-700 font-bold">{new Date(req.processed_at || req.updatedAt).toLocaleDateString()}</p>
                                                        </div>
                                                        <button
                                                            onClick={() => handleResend(req.id)}
                                                            className="w-full px-4 py-3 bg-white border border-gray-200 text-gray-500 rounded-xl font-bold text-[10px] uppercase tracking-widest hover:bg-gray-50 transition-all"
                                                        >
                                                            Resend Credentials
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100 text-center">
                                                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Rejected On</p>
                                                        <p className="text-xs text-gray-600 font-bold">{new Date(req.processed_at || req.updatedAt).toLocaleDateString()}</p>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </motion.div>
                                ))
                            )}
                        </div>
                    )}

                    {/* Owners and Security Sections Removed */}

                    {activeTab === 'analytics' && (
                        <ReportsSection />
                    )}
                </div>
            )
            }

            {/* Rejection Modal (Unchanged) */}
            <AnimatePresence>
                {rejectingId && (
                    //... existing ...
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-6"
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="bg-white rounded-3xl p-8 max-w-lg w-full shadow-2xl"
                        >
                            <h3 className="text-2xl font-black mb-2 text-gray-900">Reject Request 🚫</h3>
                            <p className="text-gray-500 font-medium mb-6 text-sm">Please provide a reason for rejecting this partnership request. This will be sent to the owner.</p>

                            <textarea
                                rows="4"
                                className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:bg-white focus:ring-2 focus:ring-red-500/20 transition-all font-medium mb-6"
                                placeholder="e.g. Incomplete information, area already served, etc."
                                value={rejectionReason}
                                onChange={e => setRejectionReason(e.target.value)}
                            ></textarea>

                            <div className="flex gap-4">
                                <button
                                    onClick={handleReject}
                                    disabled={!rejectionReason.trim()}
                                    className="flex-1 py-4 bg-red-500 text-white rounded-2xl font-black shadow-lg shadow-red-500/20 disabled:opacity-50"
                                >
                                    Confirm Rejection
                                </button>
                                <button
                                    onClick={() => setRejectingId(null)}
                                    className="flex-1 py-4 bg-white border border-gray-100 text-gray-400 rounded-2xl font-black"
                                >
                                    Cancel
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Destructive Action Modal */}
            <DestructiveActionModal
                isOpen={!!itemToDelete}
                onClose={() => setItemToDelete(null)}
                onConfirm={handleDeleteTheatre}
                title={`Delete ${itemToDelete?.name}?`}
                message={`Are you sure you want to delete ${itemToDelete?.name}? This will remove it from the platform but keep historical data.`}
                requirePassword={true}
            />

            {/* Partner Approval Modal (same as dedicated Partner Requests page) */}
            {selectedRequest && (
                <PartnerApprovalModal
                    isOpen={isApprovalModalOpen}
                    onClose={() => { setIsApprovalModalOpen(false); setSelectedRequest(null); }}
                    request={selectedRequest}
                    onSuccess={handleApprovalSuccess}
                />
            )}

            {/* Images Modal (Unchanged) */}
            <AnimatePresence>
                {viewingImages && (
                    //... existing ...
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-6"
                        onClick={() => setViewingImages(null)}
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="bg-white rounded-3xl p-8 max-w-5xl w-full h-[80vh] shadow-2xl flex flex-col"
                            onClick={e => e.stopPropagation()}
                        >
                            <div className="flex justify-between items-center mb-6">
                                <div>
                                    <h3 className="text-2xl font-black text-gray-900">Theatre Photos</h3>
                                    <p className="text-gray-500 font-medium">{viewingImages.theatre_name}</p>
                                </div>
                                <div className="flex items-center gap-4">
                                    <select
                                        value={imageFilter}
                                        onChange={(e) => setImageFilter(e.target.value)}
                                        className="text-xs font-bold bg-gray-50 border border-gray-100 rounded-xl px-4 py-2 outline-none focus:ring-2 focus:ring-primary/20"
                                    >
                                        <option value="All">All Photos</option>
                                        <option value="Theatre Front / Exterior">Front / Exterior</option>
                                        <option value="Lobby / Waiting Area">Lobby / Area</option>
                                        <option value="Ticket Counter">Ticket Counter</option>
                                        <option value="Screening Hall">Screening Hall</option>
                                        <option value="Seating Area">Seating Area</option>
                                        <option value="Projection Room">Projection Room</option>
                                        <option value="Other">Other Category</option>
                                    </select>
                                    <button onClick={() => setViewingImages(null)} className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center hover:bg-gray-200 transition-colors">✕</button>
                                </div>
                            </div>

                            <div className="flex-1 overflow-y-auto custom-scrollbar grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 pr-2">
                                {viewingImages.images && viewingImages.images
                                    .filter(img => imageFilter === 'All' || img.type.startsWith(imageFilter))
                                    .map((img, idx) => (
                                        <div key={idx} className="relative group rounded-2xl overflow-hidden border border-gray-100 aspect-video bg-gray-50">
                                            <img
                                                src={getImageUrl(img.path)}
                                                alt={img.type}
                                                className="w-full h-full object-cover"
                                                onError={(e) => { e.target.src = 'https://via.placeholder.com/400?text=Error'; }}
                                            />
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-4">
                                                <p className="text-white font-bold text-sm mb-2">{img.type}</p>
                                                {viewingImages.featuredImage === img.path ? (
                                                    <button disabled className="w-full py-2 bg-green-500 text-white text-xs font-bold rounded-lg cursor-default">
                                                        ✓ Featured Image
                                                    </button>
                                                ) : (
                                                    <button
                                                        onClick={() => handleSetFeatured(viewingImages.id, img.path)}
                                                        className="w-full py-2 bg-white text-gray-900 text-xs font-bold rounded-lg hover:bg-gray-100 transition-colors"
                                                    >
                                                        Set as Featured
                                                    </button>
                                                )}
                                            </div>
                                            {viewingImages.featuredImage === img.path && (
                                                <div className="absolute top-2 right-2 bg-green-500 text-white text-[10px] font-bold px-2 py-1 rounded-full shadow-lg">
                                                    Featured
                                                </div>
                                            )}
                                        </div>
                                    ))}
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </DashboardLayout >
    );
};

export default SuperAdminDashboard;
