import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';
import api from '../services/api';

const ScreenManagement = () => {
    const { theatreId } = useParams();
    const navigate = useNavigate();
    const [screens, setScreens] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editModal, setEditModal] = useState({ isOpen: false, screen: null });

    useEffect(() => {
        fetchScreens();
    }, [theatreId]);

    const fetchScreens = async () => {
        try {
            const res = await api.get(`/theatres/${theatreId}/screens`);
            setScreens(res.data.screens || []);
        } catch (err) {
            console.error("Failed to fetch screens", err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <DashboardLayout title="Screen Management">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="p-4 font-semibold text-gray-600">Screen Name</th>
                                <th className="p-4 font-semibold text-gray-600">Capacity</th>
                                <th className="p-4 font-semibold text-gray-600">Booking Fee</th>
                                <th className="p-4 font-semibold text-gray-600">Status</th>
                                <th className="p-4 font-semibold text-gray-600">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {loading ? (
                                <tr><td colSpan="4" className="p-8 text-center text-gray-400">Loading screens...</td></tr>
                            ) : screens.length === 0 ? (
                                <tr><td colSpan="4" className="p-8 text-center text-gray-400">No screens found for this theatre.</td></tr>
                            ) : (
                                screens.map((s) => (
                                    <tr key={s.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="p-4 font-medium text-gray-900">{s.name}</td>
                                        <td className="p-4 text-gray-600">{s.capacity || 'N/A'} Seats</td>
                                        <td className="p-4 text-gray-600 font-semibold">
                                            {s.bookingFee ? `Rs ${s.bookingFee}` : 'Theatre Default'}
                                        </td>
                                        <td className="p-4">
                                            <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold">
                                                ACTIVE
                                            </span>
                                        </td>
                                        <td className="p-4 flex gap-2">
                                            <button
                                                onClick={() => navigate(`/screen/${s.id}/seat-maps`)}
                                                className="bg-purple-600 text-white px-4 py-1.5 rounded-lg text-sm font-bold hover:bg-purple-700 shadow-sm"
                                            >
                                                Seat Maps
                                            </button>
                                            <button
                                                onClick={() => navigate(`/seat-map-builder?screenId=${s.id}`)}
                                                className="bg-blue-600 text-white px-4 py-1.5 rounded-lg text-sm font-bold hover:bg-blue-700 shadow-sm"
                                            >
                                                Build Map
                                            </button>
                                            <button
                                                onClick={() => setEditModal({ isOpen: true, screen: s, name: s.name, bookingFee: s.bookingFee || '' })}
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
                    <div className="bg-white rounded-3xl w-full max-w-md p-8 shadow-2xl">
                        <h2 className="text-2xl font-bold text-gray-900 mb-6">Edit Screen</h2>
                        <form onSubmit={async (e) => {
                            e.preventDefault();
                            try {
                                await api.put(`/theatres/screen/${editModal.screen.id}`, {
                                    name: editModal.name,
                                    bookingFee: editModal.bookingFee === '' ? null : editModal.bookingFee
                                });
                                setEditModal({ isOpen: false, screen: null });
                                fetchScreens();
                                alert("Screen updated successfully!");
                            } catch (err) {
                                alert(err.response?.data?.message || "Failed to update screen");
                            }
                        }} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-gray-700">Screen Name</label>
                                <input
                                    type="text"
                                    required
                                    value={editModal.name}
                                    onChange={(e) => setEditModal({ ...editModal, name: e.target.value })}
                                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-primary/50"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-gray-700">Booking Fee (Override Theatre Default)</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    placeholder="Leave empty to use theatre default"
                                    value={editModal.bookingFee}
                                    onChange={(e) => setEditModal({ ...editModal, bookingFee: e.target.value })}
                                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-primary/50"
                                />
                                <p className="text-[10px] text-gray-400 italic">Enter a value to set a specific fee for this screen, or leave blank to inherit theatre default.</p>
                            </div>
                            <div className="flex gap-4 pt-2">
                                <button type="button" onClick={() => setEditModal({ isOpen: false, screen: null })} className="flex-1 py-3 bg-gray-100 font-bold rounded-xl text-gray-600 hover:bg-gray-200">Cancel</button>
                                <button type="submit" className="flex-1 py-3 bg-primary text-white font-bold rounded-xl hover:bg-primary-dark shadow-lg shadow-primary/20">Save Changes</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
};

export default ScreenManagement;
