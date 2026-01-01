import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import Navbar from '../components/Navbar';
import { motion } from 'framer-motion';

const TheatreShowPage = () => {
    const { id } = useParams();
    const [theatre, setTheatre] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchTheatreDetails = async () => {
            try {
                // In a real app we might have a specific endpoint for single theatre details 
                // including screens/shows. For now, we fetch all public and find.
                // Optimally: GET /api/theatres/:id with include Screens
                // Since we only have /theatres/public that returns all, we use that for MVP or assume an endpoint exists.
                // Let's assume we need to filter if endpoint not specific.
                // Actually, let's try to fetch specifically if possible or filter.

                // NOTE: Based on backend, we likely need to implement GET /api/theatres/:id or just filter from public list.
                // Let's rely on filter from Public list for safety as we didn't explicitly check backend for single theatre get.
                const res = await api.get('/theatres/public');
                const found = res.data.theatres.find(t => t.id === id);

                if (found) {
                    setTheatre(found);
                } else {
                    setError('Theatre not found');
                }
            } catch (err) {
                console.error("Failed to fetch theatre details", err);
                setError('Failed to load theatre details.');
            } finally {
                setLoading(false);
            }
        };

        fetchTheatreDetails();
    }, [id]);

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
            </div>
        );
    }

    if (error || !theatre) {
        return (
            <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center">
                <Navbar />
                <h2 className="text-2xl font-bold text-gray-800 mb-4">Theatre Not Found</h2>
                <Link to="/" className="text-primary hover:underline">Back to Home</Link>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />

            {/* Theatre Hero */}
            <div className="bg-white pt-32 pb-12 border-b border-gray-200">
                <div className="max-w-7xl mx-auto px-6 text-center">
                    <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">{theatre.name}</h1>
                    <div className="flex items-center justify-center gap-6 text-gray-500">
                        <span className="flex items-center gap-2">
                            <span className="bg-primary/10 text-primary p-2 rounded-full">📍</span>
                            {theatre.location}
                        </span>
                        <span className="flex items-center gap-2">
                            <span className="bg-primary/10 text-primary p-2 rounded-full">🎬</span>
                            {theatre.Screens ? theatre.Screens.length : 0} Screens
                        </span>
                    </div>
                </div>
            </div>

            {/* Showtimes List */}
            <div className="max-w-7xl mx-auto px-6 py-12">
                <h2 className="text-2xl font-bold text-gray-800 mb-8">Now Showing</h2>

                {!theatre.Screens || theatre.Screens.length === 0 ? (
                    <div className="glass-panel p-12 text-center text-gray-400">
                        No screens or shows scheduled currently.
                    </div>
                ) : (
                    <div className="grid gap-6">
                        {theatre.Screens.map((screen) => (
                            <motion.div
                                key={screen.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
                            >
                                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                                    <div className="flex-1">
                                        <h3 className="text-xl font-bold text-gray-900 mb-1">{screen.name}</h3>
                                        <p className="text-sm text-gray-500">Premium Digital Projection • Dolby Sound</p>
                                    </div>

                                    <div className="flex flex-wrap gap-3">
                                        {screen.showTimes && screen.showTimes.length > 0 ? (
                                            screen.showTimes.map((time, idx) => (
                                                <Link
                                                    key={idx}
                                                    to={`/booking/${screen.id}?time=${time}`}
                                                    className="px-6 py-3 bg-gray-50 border border-gray-200 text-gray-700 font-bold rounded-xl hover:bg-primary hover:text-white hover:border-primary transition-all text-sm"
                                                >
                                                    {time}
                                                </Link>
                                            ))
                                        ) : (
                                            <span className="text-gray-400 text-sm italic">No shows scheduled</span>
                                        )}
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default TheatreShowPage;
