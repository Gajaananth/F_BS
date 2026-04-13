import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { format, addDays } from 'date-fns';
import api from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import { useBooking } from '../context/BookingContext';

const QuickSearchBar = ({ className = "", onComplete }) => {
    const navigate = useNavigate();
    const {
        selectedCity, setSelectedCity,
        selectedTheatre, setSelectedTheatre,
        selectedMovie, setSelectedMovie,
        selectedDate, setSelectedDate,
        selectedTime, setSelectedTime
    } = useBooking();

    // Data States
    const [districts] = useState([
        'Ampara', 'Anuradhapura', 'Badulla', 'Batticaloa', 'Colombo',
        'Galle', 'Gampaha', 'Hambantota', 'Jaffna', 'Kalutara',
        'Kandy', 'Kegalle', 'Kilinochchi', 'Kurunegala', 'Mannar',
        'Matale', 'Matara', 'Moneragala', 'Mullaitivu', 'Nuwara Eliya',
        'Polonnaruwa', 'Puttalam', 'Ratnapura', 'Trincomalee', 'Vavuniya'
    ]);
    const [theatres, setTheatres] = useState([]);
    const [movies, setMovies] = useState([]);
    const [showTimes, setShowTimes] = useState([]);

    // UI States
    const [loading, setLoading] = useState(false);
    const [activeDropdown, setActiveDropdown] = useState(null);
    const [citySearch, setCitySearch] = useState('');
    const [movieSearch, setMovieSearch] = useState('');

    // Fetch Theatres when City changes
    useEffect(() => {
        if (!selectedCity) {
            setTheatres([]);
            return;
        }

        const fetchTheatres = async () => {
            setLoading(true);
            try {
                const res = await api.get(`/theatres/public?city=${selectedCity}`);
                setTheatres(res.data.theatres || []);
            } catch (err) {
                console.error("Failed to fetch theatres:", err);
                setTheatres([]);
            } finally {
                setLoading(false);
            }
        };

        fetchTheatres();
    }, [selectedCity]);

    // Extract Movies when Theatre changes or fallback to all screening movies
    useEffect(() => {
        if (selectedTheatre) {
            const theatre = theatres?.find(t => t.id === selectedTheatre);
            if (theatre && Array.isArray(theatre.Screens)) {
                const allMovies = new Set();
                const movieObjects = [];

                theatre.Screens.forEach(screen => {
                    if (Array.isArray(screen.showTimes)) {
                        screen.showTimes.forEach(show => {
                            const movieTitle = typeof show === 'object' ? show.movie : show;
                            if (movieTitle && !allMovies.has(movieTitle)) {
                                allMovies.add(movieTitle);
                                movieObjects.push(movieTitle);
                            }
                        });
                    }
                });
                setMovies(movieObjects);
            }
        } else if (selectedCity) {
            // Fetch all active movies if no theatre selected
            const fetchAllMovies = async () => {
                try {
                    const res = await api.get('/movies');
                    const activeMovies = res.data.movies?.map(m => m.title) || [];
                    setMovies(activeMovies);
                } catch (err) {
                    console.error("Failed to fetch all movies:", err);
                }
            };
            fetchAllMovies();
        } else {
            setMovies([]);
        }
    }, [selectedTheatre, selectedCity, theatres]);

    // Date Selection (Static Next 7 Days)
    const dates = Array.from({ length: 7 }, (_, i) => {
        const d = addDays(new Date(), i);
        return {
            label: i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : format(d, 'EEE, MMM d'),
            value: format(d, 'yyyy-MM-dd')
        };
    });

    // Extract Times when Movie/Date changes
    useEffect(() => {
        if (!selectedMovie || !selectedTheatre) {
            setShowTimes([]);
            return;
        }

        const theatre = theatres?.find(t => t.id === selectedTheatre);
        const times = [];

        if (theatre && Array.isArray(theatre.Screens)) {
            theatre.Screens.forEach(screen => {
                if (Array.isArray(screen.showTimes)) {
                    screen.showTimes.forEach(show => {
                        const showMovie = typeof show === 'object' ? show.movie : null;
                        if (showMovie === selectedMovie) {
                            times.push({
                                time: show.time,
                                screenId: screen.id,
                                screenName: screen.name
                            });
                        }
                    });
                }
            });
        }
        // Unique times
        const uniqueTimes = [];
        const timeSet = new Set();
        times.forEach(t => {
            if (t.time && !timeSet.has(t.time)) {
                timeSet.add(t.time);
                uniqueTimes.push(t);
            }
        });

        setShowTimes(uniqueTimes);
    }, [selectedMovie, selectedDate, selectedTheatre, theatres]);


    const handleBook = () => {
        if (!selectedTime) return;

        const timeObj = showTimes.find(t => t.time === selectedTime);
        if (timeObj) {
            if (onComplete) {
                onComplete(timeObj.screenId, selectedTime, selectedMovie, selectedDate);
            } else {
                navigate(`/booking/${timeObj.screenId}?time=${selectedTime}&movie=${encodeURIComponent(selectedMovie)}&date=${selectedDate}`);
            }
        }
    };

    const Dropdown = ({ label, icon, value, options, onChange, placeholder, disabled, id, isSearchable, searchValue, onSearchChange }) => (
        <div className="relative group w-full">
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5 ml-1">{label}</label>
            <div className={`relative w-full px-4 py-3.5 bg-gray-50 border border-gray-200/75 rounded-xl flex items-center justify-between transition-all ${disabled ? 'opacity-50 cursor-not-allowed bg-gray-100' : 'hover:border-primary/50 hover:bg-white hover:shadow-lg hover:shadow-primary/5'}`}>
                <div className="flex items-center gap-3 flex-1 overflow-hidden">
                    <span className="text-lg opacity-70 group-hover:scale-110 transition-transform duration-300">{icon}</span>
                    {isSearchable && activeDropdown === id ? (
                        <input
                            autoFocus
                            type="text"
                            className="bg-transparent border-none outline-none font-semibold text-gray-800 w-full p-0 placeholder:text-gray-400"
                            placeholder="Type to search..."
                            value={searchValue}
                            onChange={(e) => onSearchChange(e.target.value)}
                        />
                    ) : (
                        <button
                            type="button"
                            onClick={() => !disabled && setActiveDropdown(activeDropdown === id ? null : id)}
                            disabled={disabled}
                            className="w-full text-left bg-transparent border-none outline-none font-semibold truncate p-0"
                        >
                            <span className={`${!value ? 'text-gray-400' : 'text-gray-800'}`}>
                                {value ? options.find(o => o.value === value)?.label || value : placeholder}
                            </span>
                        </button>
                    )}
                </div>
                {!disabled && (
                    <button
                        type="button"
                        onClick={() => setActiveDropdown(activeDropdown === id ? null : id)}
                        className="text-gray-400 text-xs transform group-focus-within:rotate-180 transition-transform ml-2"
                    >
                        ▼
                    </button>
                )}
            </div>

            <AnimatePresence>
                {activeDropdown === id && !disabled && (
                    <>
                        <div className="fixed inset-0 z-10" onClick={() => setActiveDropdown(null)} />
                        <motion.div
                            initial={{ opacity: 0, y: 10, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="absolute top-full left-0 w-full mt-2 bg-white border border-gray-100 rounded-xl shadow-2xl z-20 max-h-60 overflow-y-auto custom-scrollbar"
                        >
                            {Array.isArray(options) && options.length > 0 ? (
                                options.map((opt) => (
                                    <button
                                        key={opt.value}
                                        onClick={() => {
                                            onChange(opt.value);
                                            if (isSearchable && onSearchChange) onSearchChange('');
                                            setActiveDropdown(null);
                                        }}
                                        className={`w-full text-left px-4 py-3 text-sm font-medium hover:bg-primary/5 hover:text-primary transition-colors border-b border-gray-50 last:border-0 ${value === opt.value ? 'bg-primary/10 text-primary' : 'text-gray-600'}`}
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <span>{opt.label}</span>
                                            {opt.isNowShowing && (
                                                <span className="text-[8px] font-black bg-emerald-500 text-white px-1.5 py-0.5 rounded uppercase tracking-tighter">Now Showing</span>
                                            )}
                                        </div>
                                    </button>
                                ))
                            ) : (
                                <div className="p-4 text-center text-gray-400 text-sm">No options available</div>
                            )}
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );

    return (
        <div className={`bg-white/95 backdrop-blur-2xl border border-white shadow-[0_20px_50px_rgba(0,0,0,0.1)] p-4 sm:p-6 md:p-8 rounded-[2rem] mx-auto max-w-xl ${className}`}>
            <div className="flex flex-col items-stretch gap-6">
                <Dropdown
                    id="city"
                    label="City"
                    icon="📍"
                    placeholder="Search Location"
                    value={selectedCity}
                    options={districts
                        .filter(d => d.toLowerCase().includes(citySearch.toLowerCase()))
                        .map(d => ({ label: d, value: d }))}
                    onChange={setSelectedCity}
                    isSearchable={true}
                    searchValue={citySearch}
                    onSearchChange={setCitySearch}
                />

                <Dropdown
                    id="theatre"
                    label="Theatre"
                    icon="🏛️"
                    placeholder={selectedMovie ? "Select Cinema showing this film" : "Select Cinema"}
                    value={selectedTheatre}
                    options={theatres
                        .filter(t => {
                            if (!selectedMovie) return true;
                            return t.Screens?.some(screen =>
                                screen.showTimes?.some(show => (typeof show === 'object' ? show.movie : show) === selectedMovie)
                            );
                        })
                        .map(t => {
                            const screenName = t.Screens?.length === 1 ? ` (${t.Screens[0].name})` : '';
                            return { label: `${t.name}${screenName}`, value: t.id };
                        })}
                    onChange={setSelectedTheatre}
                    disabled={!selectedCity}
                />

                <Dropdown
                    id="movie"
                    label="Movie"
                    icon="🎬"
                    placeholder="Search screenings..."
                    value={selectedMovie}
                    options={movies
                        .filter(m => m.toLowerCase().includes(movieSearch.toLowerCase()))
                        .map(m => ({ label: m, value: m, isNowShowing: true }))}
                    onChange={setSelectedMovie}
                    disabled={!selectedCity}
                    isSearchable={true}
                    searchValue={movieSearch}
                    onSearchChange={setMovieSearch}
                />

                <div className="grid grid-cols-2 gap-4">
                    <Dropdown
                        id="date"
                        label="Date"
                        icon="📅"
                        placeholder="Date"
                        value={selectedDate}
                        options={dates.map(d => ({ label: d.label, value: d.value }))}
                        onChange={setSelectedDate}
                        disabled={!selectedMovie}
                    />

                    <Dropdown
                        id="time"
                        label="Time"
                        icon="⏰"
                        placeholder="Time"
                        value={selectedTime}
                        options={showTimes.map(t => ({ label: t.time, value: t.time }))}
                        onChange={setSelectedTime}
                        disabled={!selectedDate}
                    />
                </div>

                <motion.button
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleBook}
                    disabled={!selectedTime}
                    className="w-full bg-gradient-to-r from-primary to-teal-600 text-white h-16 rounded-2xl font-black text-xl shadow-xl shadow-primary/20 hover:shadow-2xl transition-all flex items-center justify-center gap-3 disabled:opacity-50 disabled:grayscale"
                >
                    <span>Book Now</span>
                    <span className="text-2xl">→</span>
                </motion.button>
            </div>
        </div>
    );
};

export default QuickSearchBar;
