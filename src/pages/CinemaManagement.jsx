import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';
import api from '../services/api';

const CinemaManagement = () => {
    const navigate = useNavigate();
    const [theatres, setTheatres] = useState([]);
    const [loading, setLoading] = useState(true);

    // Edit Modal State
    const [editModal, setEditModal] = useState({
        isOpen: false,
        theatreId: null,
        name: '',
        location: '',
        address: '',
        bookingFee: ''
    });

    useEffect(() => {
        fetchTheatres();
    }, []);

    const fetchTheatres = async () => {
        try {
            const res = await api.get('/theatres');
            setTheatres(res.data.theatres || []);
        } catch (err) {
            console.error("Failed to fetch theatres", err);
        } finally {
            setLoading(false);
        }
    };

    const handleEditClick = (theatre) => {
        setEditModal({
            isOpen: true,
            theatreId: theatre.id,
            name: theatre.name,
            location: theatre.location,
            address: theatre.address || '',
            bookingFee: theatre.bookingFee || '100.00'
        });
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            await api.put(`/theatres/${editModal.theatreId}`, {
                name: editModal.name,
                location: editModal.location,
                address: editModal.address,
                bookingFee: editModal.bookingFee
            });
            alert("Theatre updated successfully!");
            setEditModal({ ...editModal, isOpen: false });
            fetchTheatres();
        } catch (err) {
            console.error(err);
            alert(err.response?.data?.message || "Failed to update theatre");
        }
    };

    return (
        <DashboardLayout title="Cinema Management">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="p-4 font-semibold text-gray-600">Theatre Name</th>
                                <th className="p-4 font-semibold text-gray-600">Location</th>
                                <th className="p-4 font-semibold text-gray-600">Screens</th>
                                <th className="p-4 font-semibold text-gray-600">Status</th>
                                <th className="p-4 font-semibold text-gray-600">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {loading ? (
                                <tr><td colSpan="5" className="p-8 text-center text-gray-400">Loading...</td></tr>
                            ) : theatres.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="p-8 text-center text-gray-500">
                                        No theatres registered yet.
                                    </td>
                                </tr>
                            ) : (
                                theatres.map((t) => (
                                    <tr key={t.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="p-4 font-medium text-gray-900">{t.name}</td>
                                        <td className="p-4 text-gray-600">{t.location}</td>
                                        <td className="p-4 text-gray-600">
                                            {t.Screens?.length || 0} Screens
                                        </td>
                                        <td className="p-4">
                                            <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold">
                                                ACTIVE
                                            </span>
                                        </td>
                                        <td className="p-4 flex gap-2">
                                            <button
                                                onClick={() => navigate(`/theatre/${t.id}/screens`)}
                                                className="bg-blue-600 text-white px-4 py-1.5 rounded-lg text-sm font-bold hover:bg-blue-700 shadow-sm"
                                            >
                                                Screens
                                            </button>
                                            <button
                                                onClick={() => handleEditClick(t)}
                                                className="bg-gray-600 text-white px-4 py-1.5 rounded-lg text-sm font-bold hover:bg-gray-700 shadow-sm"
                                            >
                                                Edit
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Edit Modal */}
            {editModal.isOpen && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl w-full max-w-md p-8 shadow-2xl animate-in fade-in zoom-in duration-200">
                        <h2 className="text-2xl font-bold text-gray-900 mb-6">Edit Theatre Details</h2>
                        <form onSubmit={handleUpdate} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-gray-700">Theatre Name</label>
                                <input
                                    type="text"
                                    required
                                    value={editModal.name}
                                    onChange={(e) => setEditModal({ ...editModal, name: e.target.value })}
                                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-primary/50"
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-bold text-gray-700">Location (City)</label>
                                <input
                                    type="text"
                                    required
                                    value={editModal.location}
                                    onChange={(e) => setEditModal({ ...editModal, location: e.target.value })}
                                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-primary/50"
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-bold text-gray-700">Full Address</label>
                                <textarea
                                    value={editModal.address}
                                    onChange={(e) => setEditModal({ ...editModal, address: e.target.value })}
                                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-primary/50"
                                    rows="3"
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-bold text-gray-700">Booking Fee (Rs per seat)</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    required
                                    value={editModal.bookingFee}
                                    onChange={(e) => setEditModal({ ...editModal, bookingFee: e.target.value })}
                                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-primary/50"
                                />
                            </div>

                            <div className="flex gap-4 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setEditModal({ ...editModal, isOpen: false })}
                                    className="flex-1 py-3 bg-gray-100 text-gray-700 font-bold rounded-xl hover:bg-gray-200 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 py-3 bg-primary text-white font-bold rounded-xl hover:bg-primary-dark transition-colors shadow-lg shadow-primary/20"
                                >
                                    Save Changes
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
};

export default CinemaManagement;
