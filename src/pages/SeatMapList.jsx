import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';
import api from '../services/api';

const SeatMapList = () => {
    const { screenId } = useParams();
    const navigate = useNavigate();
    const [versions, setVersions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [publishing, setPublishing] = useState(null);

    useEffect(() => {
        if (screenId) fetchVersions();
    }, [screenId]);

    const fetchVersions = async () => {
        try {
            const res = await api.get(`/seat-maps/screen/${screenId}`);
            setVersions(res.data.versions || []);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handlePublish = async (versionId) => {
        setPublishing(versionId);
        try {
            await api.put(`/seat-maps/${versionId}/publish`);
            alert("Version published! All shows created from now on will use this map.");
            fetchVersions();
        } catch (err) {
            alert(err.response?.data?.message || err.message);
        } finally {
            setPublishing(null);
        }
    };

    return (
        <DashboardLayout title="Seat Map Versions">
            <div className="flex flex-col gap-6">
                <div className="flex justify-between items-center bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <div>
                        <h2 className="text-xl font-bold text-gray-900">Manage Seat Maps</h2>
                        <p className="text-gray-500 text-sm">Review and publish your seat map designs</p>
                    </div>
                    <button
                        onClick={() => navigate('/seat-map-builder')}
                        className="bg-blue-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-blue-700 transition-all shadow-md"
                    >
                        Create New Map
                    </button>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="p-4 font-semibold text-gray-600">Version</th>
                                <th className="p-4 font-semibold text-gray-600">Name</th>
                                <th className="p-4 font-semibold text-gray-600">Status</th>
                                <th className="p-4 font-semibold text-gray-600">Created At</th>
                                <th className="p-4 font-semibold text-gray-600">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {loading ? (
                                <tr><td colSpan="5" className="p-8 text-center text-gray-400">Loading versions...</td></tr>
                            ) : versions.length === 0 ? (
                                <tr><td colSpan="5" className="p-8 text-center text-gray-400">No versions found for this screen.</td></tr>
                            ) : (
                                versions.map((v) => (
                                    <tr key={v.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="p-4 font-mono text-sm text-gray-500">v{v.version}</td>
                                        <td className="p-4 text-gray-900 font-medium">{v.metadata?.name || 'Untitled Map'}</td>
                                        <td className="p-4">
                                            <span className={`px-3 py-1 rounded-full text-xs font-bold ${v.status === 'ACTIVE' ? 'bg-green-100 text-green-700' :
                                                    v.status === 'DRAFT' ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-700'
                                                }`}>
                                                {v.status}
                                            </span>
                                        </td>
                                        <td className="p-4 text-gray-500">
                                            {new Date(v.createdAt).toLocaleDateString()}
                                        </td>
                                        <td className="p-4">
                                            {v.status === 'DRAFT' && (
                                                <button
                                                    onClick={() => handlePublish(v.id)}
                                                    disabled={publishing === v.id}
                                                    className="bg-green-600 text-white px-4 py-1.5 rounded-lg text-sm font-bold hover:bg-green-700 disabled:opacity-50"
                                                >
                                                    {publishing === v.id ? 'Publishing...' : 'Publish'}
                                                </button>
                                            )}
                                            {v.status === 'ACTIVE' && (
                                                <span className="text-gray-400 text-sm italic">In Use</span>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </DashboardLayout>
    );
};

export default SeatMapList;
