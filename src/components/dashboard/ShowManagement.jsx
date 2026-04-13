import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import DestructiveActionModal from '../DestructiveActionModal';

const ShowManagement = ({ screens, initialScreenId }) => {
    const [searchParams, setSearchParams] = useSearchParams();

    // URL Persistence for Screen and Date
    const selectedScreen = searchParams.get('screenId') || '';
    const setSelectedScreen = (id) => {
        setSearchParams(prev => {
            if (id) prev.set('screenId', id);
            else prev.delete('screenId');
            return prev;
        }, { replace: true });
    };

    const selectedDate = searchParams.get('date') || new Date().toISOString().split('T')[0];
    const setSelectedDate = (date) => {
        setSearchParams(prev => {
            if (date) prev.set('date', date);
            else prev.delete('date');
            return prev;
        }, { replace: true });
    };

    const [movies, setMovies] = useState([]);
    const [loadingMovies, setLoadingMovies] = useState(true);

    const [selectedMovie, setSelectedMovie] = useState('');
    const [showTime, setShowTime] = useState('');
    const [showFormat, setShowFormat] = useState('2D');
    const [additionalCharge, setAdditionalCharge] = useState('0');

    const [shows, setShows] = useState([]);

    // Sync selectedScreen when screens load if not already in URL
    useEffect(() => {
        if (!selectedScreen && screens.length > 0) {
            const targetId = initialScreenId || screens[0].id;
            setSelectedScreen(targetId);
        }
    }, [screens, initialScreenId, selectedScreen]);

    // Fetch shows when Screen or Date changes
    useEffect(() => {
        if (!selectedScreen) return;
        const fetchShows = async () => {
            try {
                const res = await api.get(`/shows/screen/${selectedScreen}?date=${selectedDate}`);
                setShows(res.data.shows || []);
            } catch (err) {
                console.error("Failed to fetch shows", err);
            }
        };
        fetchShows();
    }, [selectedScreen, selectedDate]);

    // Fetch Movies (Keep as is, but maybe outside)
    useEffect(() => {
        const fetchMovies = async () => {
            try {
                const res = await api.get('/movies');
                setMovies(res.data.movies || []);
            } catch (err) {
                console.error("Failed to fetch movies", err);
            } finally {
                setLoadingMovies(false);
            }
        };
        fetchMovies();
    }, []);

    const handleAddShow = async (e) => {
        e.preventDefault();
        if (!selectedMovie || !showTime || !selectedDate) return alert("Please select movie, date, and time");

        try {
            // Find movie ID
            const movieObj = movies.find(m => m.title === selectedMovie);
            if (!movieObj) return alert("Invalid movie");

            await api.post('/shows', {
                screenId: selectedScreen,
                movieId: movieObj.id,
                showDate: selectedDate,
                startTime: showTime,
                additionalCharge: parseFloat(additionalCharge) || 0,
                format: showFormat || '2D',
                priceMultiplier: 1.0 // Default
            });

            alert(`Show scheduled successfully!`);
            // Refresh shows
            const res = await api.get(`/shows/screen/${selectedScreen}?date=${selectedDate}`);
            setShows(res.data.shows || []);

        } catch (error) {
            console.error(error);
            alert(error.response?.data?.message || "Failed to schedule show");
        }
    };

    // Deletion Logic
    const [deleteAction, setDeleteAction] = useState({ isOpen: false, showIndex: null, screenId: null, title: '', onConfirm: null });

    const handleDeleteShow = async (password) => {
        try {
            await api.delete(`/shows/${deleteAction.showId}`, {
                data: { password }
            });
            alert("Show cancelled successfully");
            setDeleteAction({ ...deleteAction, isOpen: false });

            // Refresh
            const res = await api.get(`/shows/screen/${selectedScreen}?date=${selectedDate}`);
            setShows(res.data.shows || []);
        } catch (err) {
            console.error(err);
            alert(err.response?.data?.message || "Failed to cancel show");
        }
    };

    if (!screens || screens.length === 0) return <div className="text-center p-10 text-gray-500">No screens available to manage shows.</div>;

    return (
        <div className="space-y-8">
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
                <h2 className="text-xl font-bold text-gray-800 mb-6">Schedule New Show</h2>

                <form onSubmit={handleAddShow} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-gray-700">Select Screen</label>
                            <select
                                value={selectedScreen}
                                onChange={(e) => setSelectedScreen(e.target.value)}
                                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-primary/50"
                            >
                                {screens.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                            </select>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-bold text-gray-700">Select Movie</label>
                            <select
                                value={selectedMovie}
                                onChange={(e) => setSelectedMovie(e.target.value)}
                                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-primary/50"
                            >
                                <option value="">-- Choose Movie --</option>
                                {movies.map(m => <option key={m.id} value={m.title}>{m.title} ({m.duration})</option>)}
                            </select>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-bold text-gray-700">Show Date</label>
                            <input
                                type="date"
                                value={selectedDate}
                                onChange={(e) => setSelectedDate(e.target.value)}
                                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-primary/50"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-bold text-gray-700">Show Time</label>
                            <input
                                type="time"
                                value={showTime}
                                onChange={(e) => setShowTime(e.target.value)}
                                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-primary/50"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-bold text-gray-700">Additional Charge (Optional)</label>
                            <div className="relative">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-bold text-[10px]">LKR</span>
                                <input
                                    type="number"
                                    min="0"
                                    value={additionalCharge}
                                    onChange={(e) => setAdditionalCharge(e.target.value)}
                                    className="w-full p-3 pl-8 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-primary/50"
                                    placeholder="0"
                                />
                            </div>
                            <p className="text-xs text-gray-400">Extra fee per ticket (e.g. 3D Glasses)</p>
                        </div>
                    </div>

                    <div className="pt-2 pb-2">
                        <label className="text-sm font-bold text-gray-700 mb-3 block">Show Format</label>
                        <div className="flex gap-4">
                            {['2D', '3D'].map(fmt => (
                                <label key={fmt} className={`flex-1 cursor-pointer border rounded-xl p-4 flex items-center justify-center gap-2 transition-all ${showFormat === fmt ? 'border-primary bg-primary/5 text-primary font-bold shadow-sm' : 'border-gray-200 text-gray-500 hover:bg-gray-50'}`}>
                                    <input
                                        type="radio"
                                        name="format"
                                        value={fmt}
                                        checked={showFormat === fmt}
                                        onChange={(e) => setShowFormat(e.target.value)}
                                        className="hidden"
                                    />
                                    <span className="text-lg">{fmt === '2D' ? '🎞️' : '👓'}</span>
                                    {fmt}
                                </label>
                            ))}
                        </div>
                    </div>

                    <button className="w-full btn-primary py-4 rounded-xl font-bold shadow-lg shadow-primary/20 hover:-translate-y-1 transition-transform">
                        + Add to Schedule
                    </button>
                </form>
            </div>

            {/* Current Schedule View (Mock) */}
            <div>
                <h3 className="text-gray-500 font-bold text-xs uppercase tracking-wider mb-4">
                    Scheduled Shows for {screens.find(s => s.id === selectedScreen)?.name} ({selectedDate})
                </h3>
                <div className="grid gap-4">
                    {shows.length === 0 ? (
                        <p className="text-gray-400 italic">No shows scheduled for this date.</p>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {shows.map(show => (
                                <div key={show.id} className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex justify-between items-center group">
                                    <div>
                                        <h4 className="font-bold text-gray-900">{show.Movie?.title || 'Unknown Movie'}</h4>
                                        <div className="flex gap-2 text-sm text-gray-500 mt-1">
                                            <span className="bg-gray-100 px-2 py-0.5 rounded text-xs font-bold">{show.startTime}</span>
                                            <span>{show.Movie?.language}</span>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => setDeleteAction({
                                            isOpen: true,
                                            title: 'Cancel Show?',
                                            message: `Are you sure you want to cancel this show?`,
                                            screenId: selectedScreen, // Used for refresh context
                                            showId: show.id, // New API uses show ID
                                            onConfirm: handleDeleteShow
                                        })}
                                        className="w-8 h-8 flex items-center justify-center rounded-full bg-red-50 text-red-500 hover:bg-red-500 hover:text-white transition-colors"
                                    >
                                        <span className="text-lg">×</span>
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <DestructiveActionModal
                isOpen={deleteAction.isOpen}
                title={deleteAction.title}
                message={deleteAction.message}
                confirmText="Yes, Cancel Show"
                onClose={() => setDeleteAction({ ...deleteAction, isOpen: false })}
                onConfirm={deleteAction.onConfirm}
            />
        </div>
    );
};

export default ShowManagement;
