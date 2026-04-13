import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useBooking } from '../context/BookingContext';
import api from '../services/api';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import AuthModal from '../components/AuthModal';
import PartnerRequestForm from '../components/PartnerRequestForm';
import { getImageUrl } from '../utils/imageUtils';

const MovieShowPage = () => {
    const { movieId } = useParams();
    const navigate = useNavigate();
    const {
        setSelectedTheatre,
        setSelectedMovie,
        setSelectedDate,
        setSelectedTime
    } = useBooking();
    const [movie, setMovie] = useState(null);
    const [theatres, setTheatres] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isPartnerFormOpen, setIsPartnerFormOpen] = useState(false);
    const [authModal, setAuthModal] = useState({ isOpen: false, mode: 'login' });

    // ... (fetchData omitted for brevity if using replace_file_content properly)

    // Actually I should provide the full context for replace_file_content to work best or use specific lines.
    // Let's use specific lines for the click handler.

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [movieRes, theatresRes] = await Promise.all([
                    api.get(`/movies/${movieId}`),
                    api.get('/theatres/public')
                ]);
                const movieData = movieRes.data.movie;
                if (!movieData) {
                    console.error("Movie not found in response", movieRes.data);
                    setMovie(null);
                    return;
                }
                setMovie(movieData);

                // Filter theatres that are showing this movie
                if (theatresRes.data.theatres) {
                    const filtered = theatresRes.data.theatres.filter(theatre =>
                        theatre.Screens?.some(screen => {
                            const legacyShows = screen.showTimes || [];
                            return legacyShows.some(show => {
                                // Casing-insensitive or direct match? Usually backend returns exact title.
                                return (typeof show === 'object' && show.movie === movieData.title) ||
                                    (typeof show === 'string' && show === movieData.title);
                            });
                        })
                    );
                    setTheatres(filtered);
                }
            } catch (err) {
                console.error("Failed to fetch movie shows", err);
                setMovie(null);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [movieId]);

    if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-primary"></div></div>;

    if (!movie) return <div className="min-h-screen flex flex-col items-center justify-center"><Navbar /><h2 className="text-2xl font-bold">Movie Not Found</h2></div>;

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar
                onPartnerRequest={() => setIsPartnerFormOpen(true)}
                onAuthRequest={(mode) => setAuthModal({ isOpen: true, mode })}
            />

            <div className="pt-32 pb-12 px-6 max-w-7xl mx-auto">
                <div className="flex flex-col md:flex-row gap-8 mb-12 bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
                    <img
                        src={getImageUrl(movie.poster, 'movie')}
                        alt={movie.title}
                        className="w-full md:w-64 h-96 object-cover rounded-3xl shadow-2xl"
                        onError={(e) => { e.target.src = 'https://via.placeholder.com/300x450?text=No+Poster'; }}
                    />
                    <div>
                        <h1 className="text-4xl font-black text-gray-900 mb-4">{movie.title}</h1>
                        <div className="flex gap-3 mb-6">
                            <span className="px-3 py-1 bg-gray-100 rounded-lg text-sm font-bold text-gray-600">{movie.language}</span>
                            <span className="px-3 py-1 bg-gray-100 rounded-lg text-sm font-bold text-gray-600">{movie.genre}</span>
                            <span className="px-3 py-1 bg-primary/10 rounded-lg text-sm font-bold text-primary">{movie.certificate}</span>
                        </div>
                        <p className="text-gray-500 leading-relaxed max-w-2xl">{movie.description}</p>
                    </div>
                </div>

                <h2 className="text-2xl font-black text-gray-900 mb-8">Select Theatre & Time</h2>

                <div className="space-y-6">
                    {theatres.length > 0 ? (
                        theatres.map(theatre => (
                            <div key={theatre.id} className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
                                <div className="flex justify-between items-start mb-6">
                                    <div>
                                        <h3 className="text-xl font-bold text-gray-900">{theatre.name}</h3>
                                        <p className="text-gray-500 text-sm mt-1">📍 {theatre.location}</p>
                                    </div>
                                </div>
                                <div className="flex flex-wrap gap-3">
                                    {theatre.Screens.map(screen => (
                                        screen.showTimes.filter(show =>
                                            (typeof show === 'string' ? show.includes(movie.title) : show.movie === movie.title)
                                        ).map((show, idx) => (
                                            <button
                                                key={`${screen.id}-${idx}`}
                                                onClick={() => {
                                                    const timeStr = typeof show === 'string' ? show : show.time;
                                                    const dateStr = new Date().toISOString().split('T')[0];
                                                    const showId = typeof show === 'object' ? show.id : '';
                                                    setSelectedTheatre(theatre.id);
                                                    setSelectedMovie(movie.title);
                                                    setSelectedDate(dateStr);
                                                    setSelectedTime(timeStr);
                                                    navigate(`/booking/${screen.id}?time=${timeStr}&movie=${encodeURIComponent(movie.title)}&date=${dateStr}&showId=${showId}`);
                                                }}
                                                className="px-6 py-3 bg-gray-50 border border-gray-200 text-gray-700 font-bold rounded-xl hover:bg-primary hover:text-white hover:border-primary transition-all text-sm"
                                            >
                                                {typeof show === 'string' ? show : show.time}
                                            </button>
                                        ))
                                    ))}
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="bg-white p-10 md:p-20 rounded-3xl text-center border border-dashed border-gray-300">
                            <span className="text-6xl block mb-6">🏜️</span>
                            <p className="text-gray-500 font-bold">No shows available for this movie at the moment.</p>
                        </div>
                    )}
                </div>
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

export default MovieShowPage;
