import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../services/api';
import PartnerApprovalModal from '../../components/admin/PartnerApprovalModal';
import { getImageUrl } from '../../utils/imageUtils';
import { Check, X, Clock, Eye, AlertCircle, Building, User, Phone, Mail, FileText } from 'lucide-react';

const AdminPartnerRequests = () => {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [selectedRequest, setSelectedRequest] = useState(null);
    const [isApprovalModalOpen, setIsApprovalModalOpen] = useState(false);
    const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);
    const [rejectingRequest, setRejectingRequest] = useState(null);

    const fetchRequests = async () => {
        try {
            const res = await api.get('/theatre-owner-request?status=PENDING');
            setRequests(res.data.requests);
            setLoading(false);
        } catch (err) {
            setError('Failed to load requests');
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRequests();
    }, []);


    const handleApproveClick = (request) => {
        setSelectedRequest(request);
        setIsApprovalModalOpen(true);
    };

    const handleRejectClick = (request) => {
        setRejectingRequest(request);
        setIsRejectModalOpen(true);
    };

    const handleApprove = async (id, featuredImage, adminPassword, initialPassword) => {
        try {
            await api.patch(`/theatre-owner-request/${id}/approve`, {
                featuredImage,
                password: adminPassword, // For verification middleware
                initialPassword: initialPassword // For new owner account
            });
            setRequests(prev => prev.map(req => req.id === id ? { ...req, status: 'APPROVED' } : req));
        } catch (error) {
            throw new Error(error.response?.data?.message || "Failed to approve request");
        }
    };

    const handleRejectSuccess = () => {
        fetchRequests();
        setIsRejectModalOpen(false);
        setRejectingRequest(null);
    };

    const handleApprovalSuccess = () => {
        fetchRequests();
        setIsApprovalModalOpen(false);
        setSelectedRequest(null);
    };

    if (loading) return <div className="p-8 text-center text-gray-500">Loading requests...</div>;

    return (
        <div className="p-8 max-w-7xl mx-auto">
            <header className="mb-10">
                <h1 className="text-3xl font-black text-gray-900 mb-2">Partner Requests</h1>
                <p className="text-gray-500">Review and approve theatre partnership applications.</p>
            </header>

            {error && (
                <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-xl flex items-center gap-3">
                    <AlertCircle size={20} />
                    {error}
                </div>
            )}

            {requests.length === 0 ? (
                <div className="text-center py-20 bg-gray-50 rounded-[40px] border-2 border-dashed border-gray-200">
                    <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6 text-4xl">📭</div>
                    <h3 className="text-xl font-bold text-gray-900">No Pending Requests</h3>
                    <p className="text-gray-500 mt-2">All caught up! Check back later.</p>
                </div>
            ) : (
                <div className="grid gap-6">
                    {requests.map(request => (
                        <motion.div
                            key={request.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-white p-6 rounded-[32px] shadow-sm border border-gray-100 flex flex-col lg:flex-row gap-8"
                        >
                            {/* Images Grid */}
                            <div className="w-full lg:w-1/3 shrink-0">
                                <div className="grid grid-cols-2 gap-2 h-48">
                                    {request.images.slice(0, 4).map((img, idx) => (
                                        <div key={idx} className="relative group overflow-hidden rounded-xl bg-gray-100">
                                            <img
                                                src={getImageUrl(img.path, 'request', request.id)}
                                                alt={img.type}
                                                className="w-full h-full object-cover transition-transform group-hover:scale-110"
                                                onError={(e) => { e.target.src = 'https://via.placeholder.com/150?text=Error'; }}
                                            />
                                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                <span className="text-xs text-white font-bold px-2 py-1 bg-black/50 rounded-lg">{img.type}</span>
                                            </div>
                                        </div>
                                    ))}
                                    {request.images.length > 4 && (
                                        <div className="absolute bottom-2 right-2 bg-black/60 text-white text-xs font-bold px-2 py-1 rounded-lg">
                                            +{request.images.length - 4} more
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Details */}
                            <div className="flex-1 space-y-4">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <h3 className="text-2xl font-black text-gray-900">{request.theatre_name}</h3>
                                        <div className="flex items-center gap-2 text-gray-500 mt-1 text-sm font-medium">
                                            <Building size={14} />
                                            <span>{request.number_of_screens} Screen(s)</span>
                                            <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                                            <span>{request.address}</span>
                                        </div>
                                    </div>
                                    <span className="px-3 py-1 bg-yellow-100 text-yellow-700 text-xs font-black uppercase tracking-wider rounded-full flex items-center gap-1">
                                        <Clock size={12} /> Pending
                                    </span>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-gray-50 rounded-2xl text-sm">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center">
                                            <User size={16} />
                                        </div>
                                        <div>
                                            <p className="text-xs text-gray-400 font-bold uppercase">Owner</p>
                                            <p className="font-semibold text-gray-900">{request.owner_name}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center">
                                            <Mail size={16} />
                                        </div>
                                        <div>
                                            <p className="text-xs text-gray-400 font-bold uppercase">Email</p>
                                            <p className="font-semibold text-gray-900">{request.email}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 bg-green-100 text-green-600 rounded-full flex items-center justify-center">
                                            <Phone size={16} />
                                        </div>
                                        <div>
                                            <p className="text-xs text-gray-400 font-bold uppercase">Mobile</p>
                                            <p className="font-semibold text-gray-900">{request.mobile_number}</p>
                                        </div>
                                    </div>
                                    {request.phone_number && (
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 bg-gray-200 text-gray-600 rounded-full flex items-center justify-center">
                                                <Phone size={16} />
                                            </div>
                                            <div>
                                                <p className="text-xs text-gray-400 font-bold uppercase">Landline</p>
                                                <p className="font-semibold text-gray-900">{request.phone_number}</p>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {request.notes && (
                                    <div className="p-4 bg-yellow-50 text-yellow-800 rounded-2xl text-sm italic">
                                        "{request.notes}"
                                    </div>
                                )}

                                <div className="pt-4 flex items-center gap-4">
                                    <button
                                        onClick={() => handleRejectClick(request)}
                                        className="flex-1 px-6 py-3 bg-white border-2 border-red-50 text-red-600 font-bold rounded-xl hover:bg-red-50 transition-colors flex justify-center items-center gap-2"
                                    >
                                        <X size={18} /> Reject
                                    </button>
                                    <button
                                        onClick={() => handleApproveClick(request)}
                                        className="flex-[2] px-6 py-3 bg-primary text-white font-bold rounded-xl shadow-lg shadow-primary/30 hover:bg-primary-hover transition-all flex justify-center items-center gap-2"
                                    >
                                        <Check size={18} /> Review & Approve
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}

            {selectedRequest && (
                <PartnerApprovalModal
                    isOpen={isApprovalModalOpen}
                    onClose={() => setIsApprovalModalOpen(false)}
                    request={selectedRequest}
                    onSuccess={handleApprovalSuccess}
                />
            )}

            <AnimatePresence>
                {isRejectModalOpen && rejectingRequest && (
                    <RejectRequestModal
                        request={rejectingRequest}
                        onClose={() => setIsRejectModalOpen(false)}
                        onSuccess={handleRejectSuccess}
                    />
                )}
            </AnimatePresence>
        </div>
    );
};

const RejectRequestModal = ({ request, onClose, onSuccess }) => {
    const [reason, setReason] = useState('');
    const [adminPassword, setAdminPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.patch(`/theatre-owner-request/${request.id}/reject`, { reason, password: adminPassword });
            onSuccess();
        } catch (error) {
            console.error("Failed to reject:", error);
            alert("Failed to reject request: " + (error.response?.data?.message || error.message));
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm" onClick={onClose}>
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white w-full max-w-md rounded-3xl overflow-hidden shadow-2xl"
                onClick={e => e.stopPropagation()}
            >
                <div className="p-8 space-y-6">
                    <div className="text-center">
                        <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto text-3xl mb-4">
                            <X size={32} />
                        </div>
                        <h2 className="text-2xl font-black text-gray-900">Reject Request?</h2>
                        <p className="text-gray-500 mt-2">
                            You are about to reject the request for <strong>{request.theatre_name}</strong>.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-gray-700">Reason for Rejection <span className="text-red-500">*</span></label>
                            <textarea
                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500/20 min-h-[100px]"
                                placeholder="e.g. Incomplete documentation, location incorrect..."
                                value={reason}
                                onChange={e => setReason(e.target.value)}
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-bold text-gray-700">Admin Password <span className="text-red-500">*</span></label>
                            <input
                                type="password"
                                required
                                value={adminPassword}
                                onChange={e => setAdminPassword(e.target.value)}
                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500/20"
                                placeholder="Confirm with your password"
                            />
                        </div>

                        <div className="flex gap-3 pt-2">
                            <button
                                type="button"
                                onClick={onClose}
                                className="flex-1 py-3 font-bold text-gray-500 bg-gray-100 rounded-xl hover:bg-gray-200"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={loading}
                                className="flex-1 py-3 bg-red-600 text-white font-bold rounded-xl shadow-lg shadow-red-600/20 hover:bg-red-700 disabled:opacity-50"
                            >
                                {loading ? 'Rejecting...' : 'Confirm Reject'}
                            </button>
                        </div>
                    </form>
                </div>
            </motion.div>
        </div>
    );
};

export default AdminPartnerRequests;
