import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import { getImageUrl } from '../utils/imageUtils';

const AddShowWizard = ({ onClose, onSuccess, screens = [] }) => { // screens passed from parent
    const [step, setStep] = useState(1);
    const [searchTerm, setSearchTerm] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [selectedMovie, setSelectedMovie] = useState(null);
    const [isSearching, setIsSearching] = useState(false);

    // Form States
    const [newMovieData, setNewMovieData] = useState({
        title: '', poster: '', duration: '', language: '', genre: '', certificate: '', releaseDate: ''
    });

    const [showData, setShowData] = useState({
        screenId: '', showDate: '', startTime: '', priceMultiplier: 1.0, additionalCharge: 0, format: '2D'
    });

    // Step 1: Search
    const handleSearch = async (term) => {
        setSearchTerm(term);
        setNewMovieData({ ...newMovieData, title: term }); // Pre-fill title
        if (term.length > 2) {
            setIsSearching(true);
            try {
                const res = await api.get(`/movies/search?query=${term}`);
                setSearchResults(res.data.movies || []);
            } catch (e) {
                console.error(e);
            } finally {
                setIsSearching(false);
            }
        } else {
            setSearchResults([]);
        }
    };

    const selectMovie = (movie) => {
        setSelectedMovie(movie);
        setStep(3); // Skip "New Movie" step, go to Show Details
    };

    const createNewMovie = () => {
        setSelectedMovie(null); // Clear selection
        setStep(2); // Go to "Create Movie" step
    };

    // Final Submission
    const handleSubmit = async () => {
        try {
            const payload = {
                ...showData,
                // If selectedMovie exists, send movieId. Else send movieDetails.
                ...(selectedMovie ? { movieId: selectedMovie.id } : { movieDetails: newMovieData })
            };

            await api.post('/shows', payload);
            alert('Show published successfully!');
            onSuccess();
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to create show');
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
            >
                {/* Header */}
                <div className="p-6 bg-gray-50 border-b border-gray-100 flex justify-between items-center">
                    <div>
                        <h2 className="text-xl font-black text-gray-800">Add New Show</h2>
                        <p className="text-sm text-gray-500">Step {step} of {selectedMovie ? 2 : 3}</p>
                    </div>
                    <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-200">✕</button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6">

                    {/* STEP 1: Search / Deduplication */}
                    {step === 1 && (
                        <div className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-gray-700">What movie are you screening?</label>
                                <input
                                    autoFocus
                                    type="text"
                                    className="w-full text-lg p-4 border rounded-xl focus:ring-2 focus:ring-primary/20 outline-none"
                                    placeholder="Start typing movie title..."
                                    value={searchTerm}
                                    onChange={(e) => handleSearch(e.target.value)}
                                />
                            </div>

                            {/* Search Results */}
                            <div className="space-y-2">
                                {isSearching ? (
                                    <p className="text-gray-400 text-sm">Searching global database...</p>
                                ) : searchResults.length > 0 ? (
                                    <div className="space-y-3">
                                        <p className="text-sm font-medium text-gray-500">Found matches in our database:</p>
                                        {searchResults.map(movie => (
                                            <div key={movie.id} className="flex gap-4 p-3 border rounded-xl hover:bg-blue-50 cursor-pointer group transition-colors" onClick={() => selectMovie(movie)}>
                                                <img
                                                    src={getImageUrl(movie.poster, 'movie')}
                                                    className="w-12 h-16 object-cover rounded bg-gray-200"
                                                    alt=""
                                                    onError={(e) => { e.target.src = 'https://via.placeholder.com/150?text=No+Img'; }}
                                                />
                                                <div className="flex-1">
                                                    <h4 className="font-bold text-gray-800 group-hover:text-blue-700">{movie.title}</h4>
                                                    <p className="text-xs text-gray-500">{movie.year || new Date(movie.releaseDate).getFullYear()} • {movie.language}</p>
                                                </div>
                                                <button className="px-4 py-2 bg-white text-blue-600 text-sm font-bold rounded-lg border border-blue-100 group-hover:bg-blue-600 group-hover:text-white transition-all">
                                                    Select
                                                </button>
                                            </div>
                                        ))}
                                        <div className="relative flex py-2 items-center">
                                            <div className="flex-grow border-t border-gray-200"></div>
                                            <span className="flex-shrink-0 mx-4 text-gray-400 text-xs uppercase">Or</span>
                                            <div className="flex-grow border-t border-gray-200"></div>
                                        </div>
                                    </div>
                                ) : searchTerm.length > 2 && (
                                    <div className="text-center py-8 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                                        <p className="text-gray-500 mb-4">No matching movies found.</p>
                                        <button
                                            onClick={createNewMovie}
                                            className="px-6 py-2 bg-gray-900 text-white rounded-lg font-bold hover:bg-black"
                                        >
                                            Create "{searchTerm}" as New Movie
                                        </button>
                                    </div>
                                )}
                                {searchTerm.length > 2 && searchResults.length > 0 && (
                                    <button
                                        onClick={createNewMovie}
                                        className="w-full py-3 text-gray-500 font-medium hover:text-gray-800 text-sm"
                                    >
                                        None of these? Create New Movie
                                    </button>
                                )}
                            </div>
                        </div>
                    )}

                    {/* STEP 2: Create New Movie Details (If skipped) */}
                    {step === 2 && (
                        <div className="space-y-4">
                            <h3 className="font-bold text-lg">Enter Movie Details</h3>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-gray-500">Title</label>
                                    <input value={newMovieData.title} onChange={e => setNewMovieData({ ...newMovieData, title: e.target.value })} className="w-full p-3 border rounded-lg" />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-gray-500">Language</label>
                                    <input value={newMovieData.language} onChange={e => setNewMovieData({ ...newMovieData, language: e.target.value })} className="w-full p-3 border rounded-lg" placeholder="English, Hindi..." />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-gray-500">Poster URL</label>
                                    <input value={newMovieData.poster} onChange={e => setNewMovieData({ ...newMovieData, poster: e.target.value })} className="w-full p-3 border rounded-lg" />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-gray-500">Genre</label>
                                    <input value={newMovieData.genre} onChange={e => setNewMovieData({ ...newMovieData, genre: e.target.value })} className="w-full p-3 border rounded-lg" />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-gray-500">Duration (mins)</label>
                                    <input type="number" value={newMovieData.duration} onChange={e => setNewMovieData({ ...newMovieData, duration: e.target.value })} className="w-full p-3 border rounded-lg" />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-gray-500">Release Date</label>
                                    <input type="date" value={newMovieData.releaseDate} onChange={e => setNewMovieData({ ...newMovieData, releaseDate: e.target.value })} className="w-full p-3 border rounded-lg" />
                                </div>
                            </div>
                            <div className="flex justify-between pt-4">
                                <button onClick={() => setStep(1)} className="text-gray-500">Back</button>
                                <button onClick={() => setStep(3)} className="bg-primary text-white px-6 py-2 rounded-lg font-bold">Next: Show Timing</button>
                            </div>
                        </div>
                    )}

                    {/* STEP 3: Show Configuration */}
                    {step === 3 && (
                        <div className="space-y-6">
                            <div className="bg-blue-50 p-4 rounded-xl flex gap-4 items-center mb-6">
                                <img
                                    src={getImageUrl(selectedMovie?.poster || newMovieData.poster, 'movie')}
                                    className="w-16 h-24 object-cover rounded bg-white"
                                    alt="Poster"
                                    onError={(e) => { e.target.src = 'https://via.placeholder.com/150?text=No+Img'; }}
                                />
                                <div>
                                    <h4 className="font-bold text-gray-900">{selectedMovie?.title || newMovieData.title}</h4>
                                    <p className="text-sm text-gray-600">{selectedMovie ? 'Existing Global Movie' : 'New Movie Entry'}</p>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div className="space-y-1">
                                    <label className="text-sm font-bold text-gray-700">Select Screen</label>
                                    <select
                                        className="w-full p-3 border rounded-xl"
                                        value={showData.screenId}
                                        onChange={e => setShowData({ ...showData, screenId: e.target.value })}
                                    >
                                        <option value="">Choose a Screen...</option>
                                        {screens.map(s => <option key={s.id} value={s.id}>{s.name} (Screen {s.number})</option>)}
                                    </select>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                        <label className="text-sm font-bold text-gray-700">Date</label>
                                        <input type="date" className="w-full p-3 border rounded-xl" value={showData.showDate} onChange={e => setShowData({ ...showData, showDate: e.target.value })} />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-sm font-bold text-gray-700">Time</label>
                                        <input type="time" className="w-full p-3 border rounded-xl" value={showData.startTime} onChange={e => setShowData({ ...showData, startTime: e.target.value })} />
                                    </div>
                                </div>

                                <div className="space-y-1">
                                    <label className="text-sm font-bold text-gray-700">Price Multiplier (Peak Hours)</label>
                                    <input type="number" step="0.1" className="w-full p-3 border rounded-xl" value={showData.priceMultiplier} onChange={e => setShowData({ ...showData, priceMultiplier: parseFloat(e.target.value) })} />
                                    <p className="text-xs text-gray-400">Default is 1.0 (Standard Price)</p>
                                </div>

                                <div className="space-y-1">
                                    <label className="text-sm font-bold text-gray-700">Additional Charge (Optional)</label>
                                    <div className="relative">
                                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-bold text-[10px]">Rs</span>
                                        <input
                                            type="number"
                                            min="0"
                                            className="w-full p-3 pl-10 border rounded-xl outline-none focus:ring-2 focus:ring-primary/20"
                                            value={showData.additionalCharge}
                                            onChange={e => setShowData({ ...showData, additionalCharge: parseFloat(e.target.value) || 0 })}
                                            placeholder="0"
                                        />
                                    </div>
                                    <p className="text-xs text-gray-400">Extra fee per ticket (e.g. 200 for 3D Glasses)</p>
                                </div>

                                <div className="space-y-3">
                                    <label className="text-sm font-bold text-gray-700">Show Format</label>
                                    <div className="flex gap-4">
                                        {['2D', '3D'].map(fmt => (
                                            <label key={fmt} className={`flex-1 cursor-pointer border rounded-xl p-3 flex items-center justify-center gap-2 transition-all ${showData.format === fmt ? 'border-blue-600 bg-blue-50 text-blue-700 font-bold' : 'border-gray-200 text-gray-500'}`}>
                                                <input
                                                    type="radio"
                                                    name="wizard-format"
                                                    value={fmt}
                                                    checked={showData.format === fmt}
                                                    onChange={(e) => setShowData({ ...showData, format: e.target.value })}
                                                    className="hidden"
                                                />
                                                {fmt}
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <div className="flex justify-between pt-6">
                                <button onClick={() => setStep(selectedMovie ? 1 : 2)} className="text-gray-500 font-medium">Back</button>
                                <button
                                    onClick={handleSubmit}
                                    disabled={!showData.screenId || !showData.showDate}
                                    className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-green-200 transition-all disabled:opacity-50 disabled:shadow-none"
                                >
                                    Publish Show
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </motion.div>
        </div>
    );
};

export default AddShowWizard;
