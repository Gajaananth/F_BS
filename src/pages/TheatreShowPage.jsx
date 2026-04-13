import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useBooking } from '../context/BookingContext';
import api from '../services/api';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import AuthModal from '../components/AuthModal';
import PartnerRequestForm from '../components/PartnerRequestForm';

const TheatreShowPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const {
        setSelectedTheatre,
        setSelectedMovie,
        setSelectedDate,
        setSelectedTime
    } = useBooking();
    const [theatre, setTheatre] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isPartnerFormOpen, setIsPartnerFormOpen] = useState(false);
    const [authModal, setAuthModal] = useState({ isOpen: false, mode: 'login' });

    // Terms Modal State
    const handleShowTimeClick = (screenId, show, movieTitle) => {
        // Use show's date if available, else fallback to today
        const dateStr = show.date || new Date().toISOString().split('T')[0];
        const timeStr = typeof show === 'string' ? show : show.time;
        const showIdParam = show.id ? `&showId=${show.id}` : '';

        setSelectedTheatre(id);
        setSelectedMovie(movieTitle);
        setSelectedDate(dateStr);
        setSelectedTime(timeStr);
        navigate(`/booking/${screenId}?time=${timeStr}&movie=${encodeURIComponent(movieTitle)}&date=${dateStr}${showIdParam}`);
    };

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
                }
            } catch (err) {
                console.error("Failed to fetch theatre details", err);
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

    if (!theatre) {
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
            <Navbar
                onPartnerRequest={() => setIsPartnerFormOpen(true)}
                onAuthRequest={(mode) => setAuthModal({ isOpen: true, mode })}
            />

            {/* Theatre Hero */}
            <div className="bg-white pt-24 sm:pt-32 pb-12 border-b border-gray-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center">
                    <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">{theatre.name}</h1>
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6 text-gray-500">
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

            {/* Show Times List */}
            <div className="max-w-7xl mx-auto px-6 py-12">
                <h2 className="text-2xl font-bold text-gray-800 mb-8">Now Showing</h2>

                {!theatre.Screens || theatre.Screens.length === 0 ? (
                    <div className="glass-panel p-12 text-center text-gray-400">
                        No screens or shows scheduled currently.
                    </div>
                ) : (
                    <div className="grid gap-6">
                        {theatre.Screens.map((screen) => (
                            <div
                                key={screen.id}
                                className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
                            >
                                <div className="flex-1">
                                    <h3 className="text-xl font-bold text-gray-900 mb-4">{screen.name}</h3>

                                    {screen.showTimes && screen.showTimes.length > 0 ? (
                                        <div className="space-y-6">
                                            {/* Group shows by movie */}
                                            {Object.entries(
                                                (screen.showTimes || []).reduce((acc, show) => {
                                                    const movieTitle = typeof show === 'string' ? "Unknown Movie" : (show.Movie?.title || "Unknown Movie");
                                                    if (!acc[movieTitle]) acc[movieTitle] = [];
                                                    acc[movieTitle].push(show); // Push full show object (or string)
                                                    return acc;
                                                }, {})
                                            ).map(([movieTitle, showObjects]) => (
                                                <div key={movieTitle} className="bg-gray-50/50 p-4 rounded-xl border border-gray-100">
                                                    <h4 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                                                        <span className="w-2 h-2 rounded-full bg-primary"></span>
                                                        {movieTitle}
                                                    </h4>
                                                    <div className="flex flex-wrap gap-3">
                                                        {showObjects.map((show, idx) => (
                                                            <button
                                                                key={idx}
                                                                onClick={() => handleShowTimeClick(screen.id, show, movieTitle)}
                                                                className="px-6 py-2 bg-white border border-gray-200 text-gray-700 font-bold rounded-xl hover:bg-primary hover:text-white hover:border-primary transition-all text-xs shadow-sm cursor-pointer"
                                                            >
                                                                {typeof show === 'string' ? show : show.time}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <span className="text-gray-400 text-sm italic">No shows scheduled for this screen</span>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <Footer />

            <PartnerRequestForm
                isOpen={isPartnerFormOpen}
                onClose={() => setIsPartnerFormOpen(false)}
            />

            <AuthModal
                isOpen={authModal.isOpen}
                initialMode={authModal.mode}
                onClose={() => setAuthModal({ ...authModal, isOpen: false })}
            />
        </div>
    );
};

export default TheatreShowPage;
