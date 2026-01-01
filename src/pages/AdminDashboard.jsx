import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import DashboardLayout from '../components/DashboardLayout';

const AdminDashboard = () => {
    const { user } = useAuth();
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchRequests = async () => {
        try {
            const res = await api.get('/theatre-owner-request');
            setRequests(res.data.requests || []);
        } catch (error) {
            console.error("Failed to fetch requests", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRequests();
    }, []);

    const handleAction = async (id, action) => {
        try {
            await api.patch(`/theatre-owner-request/${id}/${action}`);
            fetchRequests();
        } catch (error) {
            console.error(`Failed to ${action} request`, error);
            alert(`Failed to ${action} request`);
        }
    };

    if (!user || user.role !== 'SUPER_ADMIN') {
        return <div className="p-8">Access Denied. You must be an admin.</div>;
    }

    return (
        <DashboardLayout title="Theatre Requests">
            {loading ? (
                <div className="text-center py-10">
                    <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary mx-auto"></div>
                </div>
            ) : requests.length === 0 ? (
                <div className="glass-card p-12 text-center text-gray-400 rounded-2xl">
                    No pending requests at the moment.
                </div>
            ) : (
                <div className="grid gap-6">
                    {requests.map(req => (
                        <motion.div
                            key={req.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="glass-card p-6 rounded-xl flex flex-col md:flex-row justify-between items-start gap-4 hover:shadow-lg transition-shadow"
                        >
                            <div className="flex-1">
                                <div className="flex items-center gap-3 mb-2">
                                    <h3 className="text-xl font-bold text-gray-900">{req.theatre_name || req.name}</h3>
                                    <span className={`px-2 py-0.5 rounded-full text-[10px] uppercase font-bold tracking-wider ${req.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                                            req.status === 'approved' ? 'bg-green-100 text-green-700' :
                                                'bg-red-100 text-red-700'
                                        }`}>
                                        {req.status}
                                    </span>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2 text-sm text-gray-600">
                                    <p><span className="font-bold text-gray-400 text-xs uppercase w-20 inline-block">Owner:</span> {req.name}</p>
                                    <p><span className="font-bold text-gray-400 text-xs uppercase w-20 inline-block">NIC:</span> {req.nic || 'N/A'}</p>
                                    <p><span className="font-bold text-gray-400 text-xs uppercase w-20 inline-block">Email:</span> {req.email}</p>
                                    <p><span className="font-bold text-gray-400 text-xs uppercase w-20 inline-block">Phone:</span> {req.phone_number}</p>
                                    <p><span className="font-bold text-gray-400 text-xs uppercase w-20 inline-block">Location:</span> {req.location}</p>
                                    <p><span className="font-bold text-gray-400 text-xs uppercase w-20 inline-block">Screens:</span> {req.screens_count}</p>
                                </div>

                                {req.seat_info && (
                                    <div className="mt-3 text-xs bg-gray-50 p-3 rounded-lg border border-gray-100 italic text-gray-500">
                                        "{req.seat_info}"
                                    </div>
                                )}
                            </div>

                            {req.status === 'pending' && (
                                <div className="flex gap-3 w-full md:w-auto self-start mt-2 md:mt-0">
                                    <button
                                        onClick={() => handleAction(req.id, 'approve')}
                                        className="flex-1 md:flex-none px-6 py-2 bg-primary hover:bg-primary-hover text-white rounded-lg font-bold text-sm shadow-md transition-all"
                                    >
                                        Approve
                                    </button>
                                    <button
                                        onClick={() => handleAction(req.id, 'reject')}
                                        className="flex-1 md:flex-none px-6 py-2 bg-white border border-gray-200 hover:bg-gray-50 text-gray-500 rounded-lg font-bold text-sm transition-all"
                                    >
                                        Reject
                                    </button>
                                </div>
                            )}
                        </motion.div>
                    ))}
                </div>
            )}
        </DashboardLayout>
    );
};

export default AdminDashboard;
